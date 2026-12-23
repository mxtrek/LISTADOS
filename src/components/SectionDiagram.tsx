import { useRef } from 'react';
import { Download, Printer } from 'lucide-react';
import type { AssemblySpec, BoardLayer } from '../types/assembly';
import {
  BOARD_MAP,
  CORE_MAP,
  INSULATION_MAP,
  computeTotalThicknessMm,
} from '../data/catalogOptions';

interface SectionDiagramProps {
  spec: AssemblySpec;
}

function getHatchUrl(hatchKey: string): { fill: string; stroke: string } {
  switch (hatchKey) {
    case 'gypsum':
      return { fill: 'url(#hatch-gypsum)', stroke: '#64748b' };
    case 'gypsum_rf':
      return { fill: 'url(#hatch-gypsum-rf)', stroke: '#b45309' };
    case 'gypsum_rh':
      return { fill: 'url(#hatch-gypsum-rh)', stroke: '#0f766e' };
    case 'cement':
      return { fill: 'url(#hatch-cement)', stroke: '#475569' };
    case 'wood':
      return { fill: 'url(#hatch-wood)', stroke: '#92400e' };
    case 'ceramic':
      return { fill: 'url(#hatch-ceramic)', stroke: '#475569' };
    case 'silicate':
      return { fill: 'url(#hatch-silicate)', stroke: '#334155' };
    case 'metal':
      return { fill: '#cbd5e1', stroke: '#334155' };
    default:
      return { fill: '#e2e8f0', stroke: '#64748b' };
  }
}

function boardVisualWidth(thicknessMm: number): number {
  return Math.max(11, Math.min(34, thicknessMm * 1.45));
}

function coreVisualWidth(
  coreType: AssemblySpec['coreType'],
  coreDepthMm: number,
  studConfig: AssemblySpec['studConfig']
): number {
  if (coreType === 'sin_nucleo') return 26;
  const effectiveMm =
    (coreType === 'acero' || coreType === 'madera') && studConfig === 'doble'
      ? coreDepthMm * 2 + 12
      : (coreType === 'acero' || coreType === 'madera') && studConfig === 'zigzag'
      ? coreDepthMm * 1.35
      : coreDepthMm;
  return Math.max(66, Math.min(210, effectiveMm * 1.25));
}

export function SectionDiagram({ spec }: SectionDiagramProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const totalMm = computeTotalThicknessMm(spec);
  const coreOpt = CORE_MAP[spec.coreType];
  const insOpt = INSULATION_MAP[spec.insulationType];
  const eifsMm = spec.eifsThicknessMm ?? 0;

  const faceAWidths = spec.faceABoards.map((b) => boardVisualWidth(b.thicknessMm));
  const faceBWidths = spec.faceBBoards.map((b) => boardVisualWidth(b.thicknessMm));
  const faceATotalPx = faceAWidths.reduce((s, w) => s + w, 0);
  const faceBTotalPx = faceBWidths.reduce((s, w) => s + w, 0);
  const corePx = coreVisualWidth(spec.coreType, spec.coreDepthMm, spec.studConfig);
  const eifsPx = eifsMm > 0 ? Math.max(24, Math.min(72, eifsMm * 0.72)) : 0;
  const eifsFinishPx = eifsMm > 0 ? 7 : 0;

  const totalWallPx = faceATotalPx + corePx + faceBTotalPx + eifsPx + eifsFinishPx;
  const wallHeight = 162;
  const vbWidth = 680;
  const vbHeight = 320;
  const startX = (vbWidth - totalWallPx) / 2;
  const wallTopY = 76;
  const wallBottomY = wallTopY + wallHeight;

  const coreStartX = startX + faceATotalPx;
  const faceBStartX = coreStartX + corePx;
  const eifsStartX = faceBStartX + faceBTotalPx;
  const endX = eifsStartX + eifsPx + eifsFinishPx;

  // Architectural zig-zag break line geometry (top & bottom)
  const breakOverhang = 18;
  const breakPeakH = 11;
  const breakHalfW = Math.min(13, Math.max(8, corePx * 0.2));
  const breakMidX = coreStartX + corePx / 2;
  const coreY = wallTopY - breakPeakH - 2;
  const coreH = wallHeight + (breakPeakH + 2) * 2;

  const topBreakPts = [
    [startX - breakOverhang, wallTopY],
    [breakMidX - breakHalfW, wallTopY],
    [breakMidX - breakHalfW * 0.42, wallTopY - breakPeakH],
    [breakMidX + breakHalfW * 0.42, wallTopY + breakPeakH],
    [breakMidX + breakHalfW, wallTopY],
    [endX + breakOverhang, wallTopY],
  ];
  const bottomBreakPts = [
    [startX - breakOverhang, wallBottomY],
    [breakMidX - breakHalfW, wallBottomY],
    [breakMidX - breakHalfW * 0.42, wallBottomY - breakPeakH],
    [breakMidX + breakHalfW * 0.42, wallBottomY + breakPeakH],
    [breakMidX + breakHalfW, wallBottomY],
    [endX + breakOverhang, wallBottomY],
  ];
  const formatPts = (pts: number[][]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const clipPolygonPts = [
    [startX - 2, wallTopY],
    ...topBreakPts.slice(1, -1),
    [endX + 2, wallTopY],
    [endX + 2, wallBottomY],
    ...bottomBreakPts.slice(1, -1).reverse(),
    [startX - 2, wallBottomY],
  ];

  const faceAMm = Math.round(spec.faceABoards.reduce((s, b) => s + b.thicknessMm, 0) * 10) / 10;
  const faceBMm = Math.round(spec.faceBBoards.reduce((s, b) => s + b.thicknessMm, 0) * 10) / 10;
  const coreEffectiveMm =
    spec.coreType === 'acero' || spec.coreType === 'madera'
      ? Math.round(
          (spec.studConfig === 'doble'
            ? spec.coreDepthMm * 2 + 10
            : spec.studConfig === 'zigzag'
            ? spec.coreDepthMm * 1.5
            : spec.coreDepthMm) * 10
        ) / 10
      : spec.coreDepthMm;

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${source}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(spec.code || 'escantillon').toLowerCase().replace(/[^a-z0-9-_]+/g, '_')}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderFaceLayers = (boards: BoardLayer[], originX: number, widths: number[], side: 'A' | 'B') => {
    let cursorX = originX;
    return boards.map((board, idx) => {
      const w = widths[idx];
      const meta = BOARD_MAP[board.type];
      const { fill, stroke } = getHatchUrl(meta?.hatchKey ?? 'gypsum');
      const x = cursorX;
      cursorX += w;

      const labelY = 22 + idx * 14;
      const centerLayerX = x + w / 2;
      const anchor = side === 'A' ? 'end' : 'start';
      const leaderEndX = side === 'A' ? startX - 18 : eifsStartX + eifsPx + eifsFinishPx + 18;

      return (
        <g key={`${side}-${idx}`}>
          <rect
            x={x}
            y={wallTopY}
            width={w}
            height={wallHeight}
            fill={fill}
            stroke={stroke}
            strokeWidth={1}
          />
          {idx === 0 && (
            <line
              x1={x}
              y1={wallTopY + wallHeight * 0.52}
              x2={x + w}
              y2={wallTopY + wallHeight * 0.52}
              stroke={stroke}
              strokeWidth={0.6}
              strokeOpacity={0.5}
            />
          )}
          <polyline
            points={`${centerLayerX},${wallTopY + 6} ${centerLayerX},${labelY - 3} ${leaderEndX},${labelY - 3}`}
            fill="none"
            stroke="#64748b"
            strokeWidth={0.75}
          />
          <circle cx={centerLayerX} cy={wallTopY + 6} r={1.8} fill="#0f172a" />
          <text
            x={side === 'A' ? leaderEndX - 5 : leaderEndX + 5}
            y={labelY}
            textAnchor={anchor}
            fontSize={9.5}
            fontFamily="Public Sans, sans-serif"
            fill="#0f172a"
            fontWeight={500}
          >
            {meta?.shortLabel ?? board.type} · {board.thicknessMm} mm
          </text>
        </g>
      );
    });
  };

  const renderStudC = (x: number, y: number, w: number, h: number, flip = false) => {
    const t = 2.6;
    const lip = Math.min(7.5, Math.max(4, w * 0.14));
    const webW = Math.max(w, t * 3);
    if (!flip) {
      // C-channel in plan section opening downward (⊓): web spans full depth w between Face A and Face B
      return (
        <path
          d={`M ${x} ${y + h} L ${x} ${y} L ${x + webW} ${y} L ${x + webW} ${y + h} L ${x + webW - lip} ${y + h} L ${x + webW - lip} ${y + h - t} L ${x + webW - t} ${y + h - t} L ${x + webW - t} ${y + t} L ${x + t} ${y + t} L ${x + t} ${y + h - t} L ${x + lip} ${y + h - t} L ${x + lip} ${y + h} Z`}
          fill="#64748b"
          stroke="#1e293b"
          strokeWidth={0.6}
        />
      );
    }
    // Mirrored C-channel opening upward (⊔): web spans full depth w between Face A and Face B
    return (
      <path
        d={`M ${x} ${y} L ${x} ${y + h} L ${x + webW} ${y + h} L ${x + webW} ${y} L ${x + webW - lip} ${y} L ${x + webW - lip} ${y + t} L ${x + webW - t} ${y + t} L ${x + webW - t} ${y + h - t} L ${x + t} ${y + h - t} L ${x + t} ${y + t} L ${x + lip} ${y + t} L ${x + lip} ${y} Z`}
        fill="#64748b"
        stroke="#1e293b"
        strokeWidth={0.6}
      />
    );
  };

  const renderWoodStud = (x: number, y: number, w: number, h: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#f5e6cc" stroke="#92400e" strokeWidth={1.1} />
      <line x1={x} y1={y} x2={x + w} y2={y + h} stroke="#b45309" strokeWidth={0.75} strokeOpacity={0.7} />
      <line x1={x + w} y1={y} x2={x} y2={y + h} stroke="#b45309" strokeWidth={0.75} strokeOpacity={0.7} />
    </g>
  );

  const renderCore = () => {
    const hasInsulation = spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0;
    const isFoamIns = spec.insulationType === 'eps' || spec.insulationType === 'pir';
    const insFill = isFoamIns ? 'url(#hatch-eps)' : 'url(#hatch-wool)';
    const insStroke = isFoamIns ? '#0284c7' : '#d97706';

    if (spec.coreType === 'hormigon') {
      return (
        <g>
          <rect x={coreStartX} y={coreY} width={corePx} height={coreH} fill="url(#hatch-concrete)" stroke="#334155" strokeWidth={1.2} />
          {[coreStartX + 12, coreStartX + corePx - 12].map((rx, i) => (
            <g key={i}>
              <line x1={rx} y1={coreY} x2={rx} y2={coreY + coreH} stroke="#475569" strokeWidth={1} strokeDasharray="4 3" />
              {[32, 81, 130].map((ry) => (
                <circle key={ry} cx={rx} cy={wallTopY + ry} r={2.2} fill="#1e293b" />
              ))}
            </g>
          ))}
        </g>
      );
    }

    if (spec.coreType === 'albanileria') {
      return (
        <rect x={coreStartX} y={coreY} width={corePx} height={coreH} fill="url(#hatch-brick)" stroke="#7c2d12" strokeWidth={1.2} />
      );
    }

    if (spec.coreType === 'bloque_hormigon') {
      return (
        <g>
          <rect x={coreStartX} y={coreY} width={corePx} height={coreH} fill="url(#hatch-concrete)" stroke="#334155" strokeWidth={1.2} />
          {[18, 70, 122].map((cy) => (
            <rect
              key={cy}
              x={coreStartX + 14}
              y={wallTopY + cy}
              width={Math.max(16, corePx - 28)}
              height={32}
              rx={3}
              fill="#ffffff"
              stroke="#475569"
              strokeWidth={1}
            />
          ))}
        </g>
      );
    }

    if (spec.coreType === 'icf') {
      const epsSide = Math.max(16, corePx * 0.25);
      return (
        <g>
          <rect x={coreStartX} y={coreY} width={epsSide} height={coreH} fill="url(#hatch-eps)" stroke="#0284c7" strokeWidth={1} />
          <rect x={coreStartX + epsSide} y={coreY} width={corePx - epsSide * 2} height={coreH} fill="url(#hatch-concrete)" stroke="#334155" strokeWidth={1.1} />
          <rect x={coreStartX + corePx - epsSide} y={coreY} width={epsSide} height={coreH} fill="url(#hatch-eps)" stroke="#0284c7" strokeWidth={1} />
        </g>
      );
    }

    if (spec.coreType === 'panel_eps' || spec.coreType === 'panel_sip') {
      return (
        <g>
          <rect
            x={coreStartX}
            y={coreY}
            width={corePx}
            height={coreH}
            fill={spec.insulationType === 'lana_roca' || spec.insulationType === 'lana_mineral' ? 'url(#hatch-wool)' : 'url(#hatch-eps)'}
            stroke={spec.coreType === 'panel_eps' ? '#0284c7' : '#475569'}
            strokeWidth={1.2}
          />
          {spec.coreType === 'panel_eps' && (
            <>
              {renderStudC(coreStartX + 6, wallTopY + 52, 24, 22, false)}
              {renderStudC(coreStartX + corePx - 6 - 24, wallTopY + 112, 24, 22, true)}
            </>
          )}
        </g>
      );
    }

    if (spec.coreType === 'sin_nucleo') {
      return (
        <rect
          x={coreStartX}
          y={coreY}
          width={corePx}
          height={coreH}
          fill="url(#hatch-silicate)"
          stroke="#64748b"
          strokeWidth={1}
        />
      );
    }

    const isDouble = spec.studConfig === 'doble';
    const isAlt = spec.studConfig === 'zigzag' || spec.studConfig === 'trebolillo';
    const gap = isDouble ? 10 : 0;
    const frameW = isDouble ? (corePx - gap) / 2 : corePx;

    return (
      <g>
        <rect
          x={coreStartX}
          y={coreY}
          width={corePx}
          height={coreH}
          fill="#f8fafc"
          stroke="#475569"
          strokeWidth={1}
        />

        {hasInsulation && !isDouble && (
          <rect
            x={coreStartX + 1.5}
            y={coreY + 1}
            width={Math.max(12, Math.min(corePx - 3, (spec.insulationThicknessMm / Math.max(spec.coreDepthMm, 1)) * corePx - 3))}
            height={coreH - 2}
            fill={insFill}
            stroke={insStroke}
            strokeWidth={0.6}
            strokeOpacity={0.7}
          />
        )}
        {hasInsulation && isDouble && (
          <>
            <rect
              x={coreStartX + 1.5}
              y={coreY + 1}
              width={frameW - 3}
              height={coreH - 2}
              fill={insFill}
              stroke={insStroke}
              strokeWidth={0.6}
              strokeOpacity={0.7}
            />
            {spec.doubleInsulation && (
              <rect
                x={coreStartX + frameW + gap + 1.5}
                y={coreY + 1}
                width={frameW - 3}
                height={coreH - 2}
                fill={insFill}
                stroke={insStroke}
                strokeWidth={0.6}
                strokeOpacity={0.7}
              />
            )}
          </>
        )}

        {spec.coreType === 'acero' ? (
          isDouble ? (
            <>
              {renderStudC(coreStartX + 1, wallTopY + 26, frameW - 2, 24, false)}
              {renderStudC(coreStartX + 1, wallTopY + 114, frameW - 2, 24, false)}
              {renderStudC(coreStartX + frameW + gap + 1, wallTopY + 26, frameW - 2, 24, true)}
              {renderStudC(coreStartX + frameW + gap + 1, wallTopY + 114, frameW - 2, 24, true)}
            </>
          ) : isAlt ? (
            <>
              {renderStudC(coreStartX + 1, wallTopY + 20, corePx * 0.62, 22, false)}
              {renderStudC(coreStartX + corePx - corePx * 0.62 - 1, wallTopY + 72, corePx * 0.62, 22, true)}
              {renderStudC(coreStartX + 1, wallTopY + 124, corePx * 0.62, 22, false)}
            </>
          ) : (
            <>
              {renderStudC(coreStartX + 1, wallTopY + 34, corePx - 2, 26, false)}
              {renderStudC(coreStartX + 1, wallTopY + 108, corePx - 2, 26, false)}
            </>
          )
        ) : isDouble ? (
          <>
            {renderWoodStud(coreStartX + 1, wallTopY + 26, frameW - 2, 26)}
            {renderWoodStud(coreStartX + 1, wallTopY + 114, frameW - 2, 26)}
            {renderWoodStud(coreStartX + frameW + gap + 1, wallTopY + 26, frameW - 2, 26)}
            {renderWoodStud(coreStartX + frameW + gap + 1, wallTopY + 114, frameW - 2, 26)}
          </>
        ) : isAlt ? (
          <>
            {renderWoodStud(coreStartX + 1, wallTopY + 20, corePx * 0.62, 24)}
            {renderWoodStud(coreStartX + corePx * 0.38 - 1, wallTopY + 72, corePx * 0.62, 24)}
            {renderWoodStud(coreStartX + 1, wallTopY + 124, corePx * 0.62, 24)}
          </>
        ) : (
          <>
            {renderWoodStud(coreStartX + 1, wallTopY + 34, corePx - 2, 28)}
            {renderWoodStud(coreStartX + 1, wallTopY + 106, corePx - 2, 28)}
          </>
        )}
      </g>
    );
  };

  const renderDimSegment = (x1: number, x2: number, y: number, label: string, highlight = false) => {
    const mid = (x1 + x2) / 2;
    const stroke = highlight ? '#0f172a' : '#475569';
    return (
      <g>
        <line x1={x1} y1={y - 5} x2={x1} y2={y + 5} stroke={stroke} strokeWidth={0.9} />
        <line x1={x2} y1={y - 5} x2={x2} y2={y + 5} stroke={stroke} strokeWidth={0.9} />
        <line x1={x1} y1={y} x2={x2} y2={y} stroke={stroke} strokeWidth={highlight ? 1.25 : 0.9} />
        <line x1={x1 - 3} y1={y + 3} x2={x1 + 3} y2={y - 3} stroke={stroke} strokeWidth={1.1} />
        <line x1={x2 - 3} y1={y + 3} x2={x2 + 3} y2={y - 3} stroke={stroke} strokeWidth={1.1} />
        <text
          x={mid}
          y={y + 13}
          textAnchor="middle"
          fontSize={highlight ? 10.5 : 9}
          fontFamily="IBM Plex Mono, monospace"
          fontWeight={highlight ? 600 : 500}
          fill={highlight ? '#0f172a' : '#334155'}
        >
          {label}
        </text>
      </g>
    );
  };

  const coreCalloutX = coreStartX + corePx / 2;

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-card">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate">
            Corte en planta
          </h2>
        </div>
        <div className="flex items-center gap-1.5 no-print shrink-0">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir
          </button>
        </div>
      </div>

      <div className="drafting-grid p-3 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${vbWidth} ${vbHeight}`}
          className="w-full h-auto max-h-[305px] block"
          role="img"
          aria-label={`Corte constructivo en planta de ${spec.name}`}
        >
          <defs>
            <pattern id="hatch-gypsum" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#f1f5f9" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#94a3b8" strokeWidth="1" />
            </pattern>
            <pattern id="hatch-gypsum-rf" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#fef3c7" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#d97706" strokeWidth="1" />
            </pattern>
            <pattern id="hatch-gypsum-rh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#ccfbf1" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#0d9488" strokeWidth="1" />
            </pattern>
            <pattern id="hatch-cement" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#e2e8f0" />
              <circle cx="2" cy="2" r="0.8" fill="#64748b" />
              <circle cx="6" cy="5.5" r="0.7" fill="#475569" />
            </pattern>
            <pattern id="hatch-silicate" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <rect width="6" height="6" fill="#e2e8f0" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#475569" strokeWidth="0.9" />
            </pattern>
            <pattern id="hatch-wood" width="8" height="6" patternUnits="userSpaceOnUse">
              <rect width="8" height="6" fill="#f5e6cc" />
              <path d="M0 3 Q2 1 4 3 T8 3" fill="none" stroke="#b45309" strokeWidth="0.6" strokeOpacity="0.65" />
            </pattern>
            <pattern id="hatch-ceramic" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#f1f5f9" />
              <line x1="0" y1="4" x2="8" y2="4" stroke="#64748b" strokeWidth="0.8" />
              <line x1="4" y1="0" x2="4" y2="4" stroke="#64748b" strokeWidth="0.8" />
            </pattern>
            <pattern id="hatch-concrete" width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill="#e2e8f0" />
              <polygon points="2,3 5,2 4,6" fill="#64748b" fillOpacity="0.6" />
              <polygon points="9,8 12,9 10,12" fill="#475569" fillOpacity="0.55" />
              <circle cx="10" cy="3" r="0.7" fill="#334155" />
              <circle cx="3" cy="11" r="0.8" fill="#334155" />
            </pattern>
            <pattern id="hatch-brick" width="16" height="10" patternUnits="userSpaceOnUse">
              <rect width="16" height="10" fill="#fed7aa" />
              <line x1="0" y1="5" x2="16" y2="5" stroke="#9a3412" strokeWidth="0.8" />
              <line x1="8" y1="0" x2="8" y2="5" stroke="#9a3412" strokeWidth="0.8" />
              <line x1="0" y1="5" x2="0" y2="10" stroke="#9a3412" strokeWidth="0.8" />
              <line x1="16" y1="5" x2="16" y2="10" stroke="#9a3412" strokeWidth="0.8" />
            </pattern>
            <pattern id="hatch-wool" width="14" height="10" patternUnits="userSpaceOnUse">
              <rect width="14" height="10" fill="#fffbeb" />
              <path d="M0 5 Q3.5 0 7 5 T14 5" fill="none" stroke="#d97706" strokeWidth="0.9" strokeOpacity="0.7" />
            </pattern>
            <pattern id="hatch-eps" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill="#f0f9ff" />
              <circle cx="3" cy="3" r="1.4" fill="none" stroke="#0284c7" strokeWidth="0.6" strokeOpacity="0.7" />
              <circle cx="7.5" cy="7.5" r="1.4" fill="none" stroke="#0284c7" strokeWidth="0.6" strokeOpacity="0.7" />
            </pattern>
            <clipPath id="wall-break-clip">
              <polygon points={formatPts(clipPolygonPts)} />
            </clipPath>
          </defs>

          {/* Subtle center axis */}
          <line
            x1={20}
            y1={wallTopY + wallHeight / 2}
            x2={vbWidth - 20}
            y2={wallTopY + wallHeight / 2}
            stroke="#94a3b8"
            strokeWidth={0.6}
            strokeDasharray="6 4"
            strokeOpacity={0.6}
          />

          {/* Face labels on sides */}
          <text
            x={startX - 16}
            y={wallTopY + wallHeight / 2 - 4}
            textAnchor="end"
            fontSize={10.5}
            fontWeight={700}
            fontFamily="Barlow Condensed, sans-serif"
            letterSpacing="0.06em"
            fill="#475569"
          >
            CARA A
          </text>
          <text
            x={startX - 16}
            y={wallTopY + wallHeight / 2 + 9}
            textAnchor="end"
            fontSize={8.5}
            fontFamily="Public Sans, sans-serif"
            fill="#64748b"
          >
            Interior / Expuesta
          </text>

          <text
            x={eifsStartX + eifsPx + eifsFinishPx + 16}
            y={wallTopY + wallHeight / 2 - 4}
            textAnchor="start"
            fontSize={10.5}
            fontWeight={700}
            fontFamily="Barlow Condensed, sans-serif"
            letterSpacing="0.06em"
            fill="#475569"
          >
            CARA B
          </text>
          <text
            x={eifsStartX + eifsPx + eifsFinishPx + 16}
            y={wallTopY + wallHeight / 2 + 9}
            textAnchor="start"
            fontSize={8.5}
            fontFamily="Public Sans, sans-serif"
            fill="#64748b"
          >
            Exterior / No expuesta
          </text>

          {/* Core & insulation clipped cleanly to top & bottom zig-zag break lines */}
          <g clipPath="url(#wall-break-clip)">
            {renderCore()}
          </g>

          {/* Face A & Face B layers */}
          {renderFaceLayers(spec.faceABoards, startX, faceAWidths, 'A')}
          {renderFaceLayers(spec.faceBBoards, faceBStartX, faceBWidths, 'B')}

          {/* Optional EIFS exterior */}
          {eifsMm > 0 && (
            <g>
              <rect
                x={eifsStartX}
                y={wallTopY}
                width={eifsPx}
                height={wallHeight}
                fill="url(#hatch-eps)"
                stroke="#0284c7"
                strokeWidth={1}
              />
              <rect
                x={eifsStartX + eifsPx}
                y={wallTopY}
                width={eifsFinishPx}
                height={wallHeight}
                fill="#cbd5e1"
                stroke="#475569"
                strokeWidth={0.8}
              />
              <text
                x={eifsStartX + eifsPx / 2}
                y={wallTopY - 17}
                textAnchor="middle"
                fontSize={8.5}
                fontFamily="IBM Plex Mono, monospace"
                fill="#0369a1"
                fontWeight={500}
              >
                EIFS {eifsMm}mm
              </text>
            </g>
          )}

          {/* Core top label */}
          <text
            x={coreCalloutX}
            y={wallTopY - 17}
            textAnchor="middle"
            fontSize={9}
            fontFamily="Public Sans, sans-serif"
            fontWeight={600}
            fill="#0f172a"
          >
            {coreOpt?.shortLabel}
            {spec.coreDepthMm > 0 ? ` ${spec.coreDepthMm} mm` : ''}
          </text>
          {spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0 && (
            <text
              x={coreCalloutX}
              y={wallBottomY + 21}
              textAnchor="middle"
              fontSize={8.5}
              fontFamily="Public Sans, sans-serif"
              fill="#b45309"
            >
              Aisl.: {insOpt?.shortLabel} {spec.insulationThicknessMm} mm
              {spec.doubleInsulation ? ' ×2' : ''}
              {spec.insulationDensityKgM3 ? ` · ${spec.insulationDensityKgM3} kg/m³` : ''}
            </text>
          )}

          {/* Top & bottom architectural zig-zag break lines */}
          <polyline
            points={formatPts(topBreakPts)}
            fill="none"
            stroke="#0f172a"
            strokeWidth={1.25}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points={formatPts(bottomBreakPts)}
            fill="none"
            stroke="#0f172a"
            strokeWidth={1.25}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Dimension lines (cotas) */}
          {faceATotalPx > 0 && renderDimSegment(startX, coreStartX, 274, `${faceAMm}`)}
          {renderDimSegment(coreStartX, faceBStartX, 274, `${coreEffectiveMm}`)}
          {faceBTotalPx > 0 && renderDimSegment(faceBStartX, eifsStartX, 274, `${faceBMm}`)}
          {eifsMm > 0 && renderDimSegment(eifsStartX, endX, 274, `${eifsMm + 5}`)}

          {/* Overall total dimension (black) */}
          {renderDimSegment(
            startX,
            endX,
            297,
            `e total = ${totalMm} mm`,
            true
          )}
        </svg>
      </div>
    </div>
  );
}
