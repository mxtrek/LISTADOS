import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FilePlus2,
  Flame,
  FlipHorizontal2,
  MoveVertical,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AssemblySpec,
  BoardLayer,
  FreeLayer,
  FreeLayerHatch,
  ThermOverlayMode,
  ThermReportData,
} from '../types/assembly';
import {
  BOARD_MAP,
  CORE_MAP,
  FREE_LAYER_HATCH_MAP,
  INSULATION_MAP,
  checkCavityDrop,
  computeTotalThicknessMm,
  findFreeLayerByRef,
  isCavityHatch,
  isHorizontalCategory,
  removeFreeLayerByRef,
  type CavityDropCheck,
  type FreeLayerRef,
} from '../data/catalogOptions';
import { resolveFreeModeOptions } from '../data/hygrothermal';
import {
  HorizontalElevationContent,
  computeHorizontalElevationMetrics,
} from './HorizontalSectionSvg';

interface SectionDiagramProps {
  spec: AssemblySpec;
  onFreeLayersChange?: (next: FreeLayer[]) => void;
  onRequestPrint?: () => void;
  onRequestExternalReport?: () => void;
  hasExternalReport?: boolean;
  thermOverlay?: ThermReportData | null;
  onThermOverlayChange?: (patch: Partial<ThermReportData>) => void;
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

export function SectionDiagram({
  spec,
  onFreeLayersChange,
  onRequestPrint,
  onRequestExternalReport,
  hasExternalReport = false,
  thermOverlay = null,
  onThermOverlayChange,
}: SectionDiagramProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [showHatchOptions, setShowHatchOptions] = useState(false);
  const [showVerticalOptions, setShowVerticalOptions] = useState(false);
  const [showThermOptions, setShowThermOptions] = useState(true);
  const [insulationHatchScale, setInsulationHatchScale] = useState(1);
  const [coreHatchScale, setCoreHatchScale] = useState(1);
  const [boardHatchScale, setBoardHatchScale] = useState(1);
  const [verticalScale, setVerticalScale] = useState(1);
  const [hoveredRef, setHoveredRef] = useState<FreeLayerRef | null>(null);
  const [svgDrag, setSvgDrag] = useState<{
    ref: FreeLayerRef;
    startClientX: number;
    startClientY: number;
    pointerX: number;
    pointerY: number;
    active: boolean;
  } | null>(null);
  const hasCustomHatchScale =
    insulationHatchScale !== 1 || coreHatchScale !== 1 || boardHatchScale !== 1;

  const totalMm = computeTotalThicknessMm(spec);
  const coreOpt = CORE_MAP[spec.coreType];
  const insOpt = INSULATION_MAP[spec.insulationType];
  const eifsMm = spec.eifsThicknessMm ?? 0;

  const isFreeMode = spec.mode === 'libres';
  const isHorizontal = isHorizontalCategory(spec.category);
  const horizMetrics = isHorizontal
    ? computeHorizontalElevationMetrics(spec, verticalScale)
    : null;
  const isHygrothermalActive = isFreeMode && resolveFreeModeOptions(spec).hygrothermalCalc;
  const freeLayers: FreeLayer[] = isFreeMode ? spec.freeLayers ?? [] : [];
  const getEffectiveFreeHatch = (layer: FreeLayer): FreeLayerHatch =>
    layer.materialId === 'iso3-adhesivo-pu' ? 'adhesive' : layer.hatch;
  const freeLayerVisualWidth = (mm: number, hatch: FreeLayerHatch): number => {
    const safeMm = Math.max(0, Number(mm) || 0);
    if (safeMm === 0) return 0;
    if (hatch === 'adhesive') return Math.max(2.5, Math.min(48, safeMm * 1.15));
    if (hatch === 'metal') return Math.max(6, Math.min(48, safeMm * 2.2));
    if (hatch === 'quadro_40x25') return Math.max(18, Math.min(44, safeMm * 1.15));
    return Math.max(12, Math.min(180, safeMm * 1.15));
  };
  const freeWidths = freeLayers.map((l) =>
    freeLayerVisualWidth(l.thicknessMm, getEffectiveFreeHatch(l))
  );
  const freeTotalPx = freeWidths.reduce((s, w) => s + w, 0);

  const faceAWidths = spec.faceABoards.map((b) => boardVisualWidth(b.thicknessMm));
  const faceBWidths = spec.faceBBoards.map((b) => boardVisualWidth(b.thicknessMm));
  const faceATotalPx = faceAWidths.reduce((s, w) => s + w, 0);
  const faceBTotalPx = faceBWidths.reduce((s, w) => s + w, 0);
  const corePx = coreVisualWidth(spec.coreType, spec.coreDepthMm, spec.studConfig);
  const eifsPx = eifsMm > 0 ? Math.max(24, Math.min(72, eifsMm * 0.72)) : 0;
  const eifsFinishPx = eifsMm > 0 ? 7 : 0;

  const totalWallPx = isFreeMode
    ? Math.max(40, freeTotalPx)
    : faceATotalPx + corePx + faceBTotalPx + eifsPx + eifsFinishPx;
  const wallHeight = Math.round(176 * verticalScale);
  const freeCalloutLabels: string[] = [];
  freeLayers.forEach((layer) => {
    const layerName = (
      layer.name.trim() ||
      FREE_LAYER_HATCH_MAP[layer.hatch]?.defaultName ||
      'Material'
    ).slice(0, 34);
    freeCalloutLabels.push(`${layerName} · ${layer.thicknessMm} mm`);
    if (isCavityHatch(layer.hatch)) {
      (layer.children ?? []).forEach((kid) => {
        const kidName = (
          kid.name.trim() ||
          FREE_LAYER_HATCH_MAP[kid.hatch]?.defaultName ||
          'Aislación'
        ).slice(0, 34);
        freeCalloutLabels.push(`${kidName} · ${kid.thicknessMm} mm`);
      });
    }
  });
  const freeCalloutCount = freeCalloutLabels.length;
  const maxFreeLabelLen = freeCalloutLabels.reduce((m, s) => Math.max(m, s.length), 0);
  const freeSideMargin = Math.max(220, Math.ceil(maxFreeLabelLen * 5.4 + 40));
  const vbWidth = isFreeMode ? Math.max(760, totalWallPx + freeSideMargin * 2) : 720;
  const startX = (vbWidth - totalWallPx) / 2;

  const freeLeftCount = Math.ceil(freeCalloutCount / 2);
  const freeRightCount = Math.floor(freeCalloutCount / 2);
  const freeTopRows = Math.max(freeLeftCount, freeRightCount);
  const freeRowStep = 16;
  const wallTopY = isFreeMode ? Math.max(82, 46 + freeTopRows * freeRowStep) : 76;
  const wallBottomY = wallTopY + wallHeight;
  const vbHeight = wallBottomY + 82;

  const coreStartX = startX + faceATotalPx;
  const faceBStartX = coreStartX + corePx;
  const eifsStartX = faceBStartX + faceBTotalPx;
  const endX = isFreeMode ? startX + totalWallPx : eifsStartX + eifsPx + eifsFinishPx;

  // Architectural zig-zag break line geometry (top & bottom)
  const breakOverhang = 18;
  const breakPeakH = 11;
  const breakHalfW = Math.min(13, Math.max(8, (isFreeMode ? totalWallPx : corePx) * 0.2));
  const breakMidX = isFreeMode ? startX + totalWallPx / 2 : coreStartX + corePx / 2;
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

  const canDragInDiagram =
    !isHorizontal && isFreeMode && freeLayers.length > 0 && Boolean(onFreeLayersChange);

  const freeLayerRects = (() => {
    let cursorX = startX;
    return freeLayers.map((layer, idx) => {
      const w = freeWidths[idx];
      const x = cursorX;
      cursorX += w;
      return { layer, idx, x, x2: x + w, mid: x + w / 2, w };
    });
  })();

  const getCavityKidRects = (cavLayer: FreeLayer, cx: number, cw: number) => {
    const kids = cavLayer.children ?? [];
    if (kids.length === 0) return [];
    const innerPad = 1.5;
    const availW = Math.max(0, cw - innerPad * 2);
    const cavMm = Math.max(cavLayer.thicknessMm, 1);
    let kidCursor = cx + innerPad;
    const result: { kid: FreeLayer; x: number; w: number }[] = [];
    for (const kid of kids) {
      const rawKidW = (Math.max(0, kid.thicknessMm) / cavMm) * availW;
      const remainingPx = Math.max(0, cx + cw - innerPad - kidCursor);
      const kidW = Math.min(rawKidW, remainingPx);
      if (kidW <= 0.5) continue;
      result.push({ kid, x: kidCursor, w: kidW });
      kidCursor += kidW;
    }
    return result;
  };

  type SvgDropTarget =
    | { kind: 'slot'; layerId: string; position: 'before' | 'after'; lineX: number }
    | { kind: 'cavity'; cavityId: string; x: number; w: number; check: CavityDropCheck }
    | null;

  const resolveSvgDropTarget = (ref: FreeLayerRef, pointerX: number): SvgDropTarget => {
    const visibleRects = freeLayerRects.filter((r) => r.w > 0);
    if (visibleRects.length === 0) return null;

    const first = visibleRects[0];
    const last = visibleRects[visibleRects.length - 1];
    if (pointerX <= first.x) {
      return ref.id === first.layer.id
        ? null
        : { kind: 'slot', layerId: first.layer.id, position: 'before', lineX: first.x };
    }
    if (pointerX >= last.x2) {
      return ref.id === last.layer.id
        ? null
        : { kind: 'slot', layerId: last.layer.id, position: 'after', lineX: last.x2 };
    }

    for (const rect of visibleRects) {
      if (pointerX >= rect.x && pointerX <= rect.x2) {
        if (rect.layer.id === ref.id) return null;

        if (isCavityHatch(rect.layer.hatch)) {
          const edgeW = Math.min(12, rect.w * 0.2);
          if (pointerX < rect.x + edgeW) {
            return { kind: 'slot', layerId: rect.layer.id, position: 'before', lineX: rect.x };
          }
          if (pointerX > rect.x2 - edgeW) {
            return { kind: 'slot', layerId: rect.layer.id, position: 'after', lineX: rect.x2 };
          }
          if (ref.parentCavityId === rect.layer.id) {
            return null;
          }
          return {
            kind: 'cavity',
            cavityId: rect.layer.id,
            x: rect.x,
            w: rect.w,
            check: checkCavityDrop(freeLayers, rect.layer, ref),
          };
        }

        const pos = pointerX < rect.mid ? 'before' : 'after';
        return {
          kind: 'slot',
          layerId: rect.layer.id,
          position: pos,
          lineX: pos === 'before' ? rect.x : rect.x2,
        };
      }
    }

    return null;
  };

  const getSvgPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handleLayerPointerDown = (e: ReactPointerEvent, ref: FreeLayerRef) => {
    if (!canDragInDiagram) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = getSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      svgRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }
    setSvgDrag({
      ref,
      startClientX: e.clientX,
      startClientY: e.clientY,
      pointerX: pt.x,
      pointerY: pt.y,
      active: false,
    });
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!svgDrag) return;
    const pt = getSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    const moved = Math.hypot(e.clientX - svgDrag.startClientX, e.clientY - svgDrag.startClientY);
    setSvgDrag((prev) =>
      prev
        ? {
            ...prev,
            pointerX: pt.x,
            pointerY: pt.y,
            active: prev.active || moved > 4,
          }
        : null
    );
  };

  const handleSvgPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!svgDrag) return;
    try {
      svgRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
    if (svgDrag.active && onFreeLayersChange) {
      const target = resolveSvgDropTarget(svgDrag.ref, svgDrag.pointerX);
      if (target?.kind === 'slot') {
        const { next: withoutDragged, removed } = removeFreeLayerByRef(freeLayers, svgDrag.ref);
        if (removed) {
          const targetIdx = withoutDragged.findIndex((l) => l.id === target.layerId);
          if (targetIdx !== -1) {
            const insertIdx = target.position === 'before' ? targetIdx : targetIdx + 1;
            const finalLayers = [...withoutDragged];
            finalLayers.splice(insertIdx, 0, removed);
            onFreeLayersChange(finalLayers);
          }
        }
      } else if (target?.kind === 'cavity' && target.check.status === 'valid') {
        if (svgDrag.ref.parentCavityId !== target.cavityId) {
          const { next: withoutDragged, removed } = removeFreeLayerByRef(freeLayers, svgDrag.ref);
          if (removed) {
            const finalLayers = withoutDragged.map((l) =>
              l.id === target.cavityId
                ? { ...l, allowCavity: true, children: [...(l.children ?? []), removed] }
                : l
            );
            onFreeLayersChange(finalLayers);
          }
        }
      }
    }
    setSvgDrag(null);
  };

  const handleSvgPointerCancel = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!svgDrag) return;
    try {
      svgRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
    setSvgDrag(null);
  };

  const activeSvgDropTarget: SvgDropTarget =
    svgDrag && svgDrag.active ? resolveSvgDropTarget(svgDrag.ref, svgDrag.pointerX) : null;
  const activeDraggedLayer =
    svgDrag && svgDrag.active ? findFreeLayerByRef(freeLayers, svgDrag.ref) : null;

  const cloneCleanSvg = () => {
    if (!svgRef.current) return null;
    const cloned = svgRef.current.cloneNode(true) as SVGSVGElement;
    cloned.querySelectorAll('[data-ui-only="true"]').forEach((node) => node.remove());
    return cloned;
  };

  const handleDownloadSvg = () => {
    const cloned = cloneCleanSvg();
    if (!cloned) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(cloned);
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

  const handleCopyImage = async () => {
    const cloned = cloneCleanSvg();
    if (!cloned) return;
    const outW = horizMetrics ? horizMetrics.vbWidth : vbWidth;
    const outH = horizMetrics ? horizMetrics.vbHeight : vbHeight;
    const serializer = new XMLSerializer();
    cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    cloned.setAttribute('width', String(outW * 2));
    cloned.setAttribute('height', String(outH * 2));
    const source = serializer.serializeToString(cloned);

    try {
      const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);

      const pngBlob = await new Promise<Blob | null>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = outW * 2;
          canvas.height = outH * 2;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(svgUrl);
            reject(new Error('No canvas context'));
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(svgUrl);
          canvas.toBlob((blob) => resolve(blob), 'image/png');
        };
        img.onerror = (err) => {
          URL.revokeObjectURL(svgUrl);
          reject(err);
        };
        img.src = svgUrl;
      });

      if (pngBlob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
        setCopyStatus('copied');
        window.setTimeout(() => setCopyStatus('idle'), 2000);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(source);
        setCopyStatus('copied');
        window.setTimeout(() => setCopyStatus('idle'), 2000);
        return;
      }

      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    } catch {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(source);
          setCopyStatus('copied');
          window.setTimeout(() => setCopyStatus('idle'), 2000);
          return;
        }
      } catch {
        // Ignore fallback failure
      }
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    }
  };

  const renderFaceLayers = (boards: BoardLayer[], originX: number, widths: number[], side: 'A' | 'B') => {
    let cursorX = originX;
    return boards.map((board, idx) => {
      const w = widths[idx];
      const meta = BOARD_MAP[board.type];
      const { fill, stroke } = getHatchUrl(meta?.hatchKey ?? 'gypsum');
      const x = cursorX;
      cursorX += w;

      const row = side === 'A' ? boards.length - 1 - idx : idx;
      const labelY = 22 + row * 14;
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

  const renderBattingInsulation = (
    x: number,
    y: number,
    w: number,
    h: number,
    strokeColor = '#b45309',
    bgFill = '#fffbeb'
  ) => {
    const pad = Math.min(1, w * 0.04);
    const left = x + pad;
    const right = x + w - pad;
    const span = Math.max(6, right - left);

    // Exact AutoCAD BATTING geometry: tangent teardrop loops spanning full cavity width
    const rawR = span * 0.175 * insulationHatchScale;
    const maxR = Math.max(2.6, Math.min(span * 0.25, 32));
    const r = Math.max(1.8, Math.min(maxR, rawR));
    const stretch = rawR > maxR ? rawR / maxR : 1;
    const step = r * 1.04 * stretch; // half-cycle y distance; scales cleanly even at 2.4×
    const cxL = left + r;
    const cxR = right - r;
    const dx = Math.max(0.5, cxR - cxL);
    const dy = step;
    const d = Math.hypot(dx, dy);
    const cosA = Math.min(0.995, (2 * r) / d);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const ux = dx / d;
    const uy = dy / d;

    // Outward unit normal at bottom-right tangent point of left circle
    const nx = cosA * ux - sinA * uy;
    const ny = cosA * uy + sinA * ux;

    const parts: string[] = [];
    let yCur = y - step * 2;
    let isLeft = true;
    const yEnd = y + h + step * 3;

    while (yCur <= yEnd) {
      if (isLeft) {
        const txIn = cxL + r * nx;
        const tyIn = yCur - r * ny;
        const txOut = cxL + r * nx;
        const tyOut = yCur + r * ny;
        if (parts.length === 0) {
          parts.push(`M ${txIn.toFixed(2)} ${tyIn.toFixed(2)}`);
        } else {
          parts.push(`L ${txIn.toFixed(2)} ${tyIn.toFixed(2)}`);
        }
        parts.push(`A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${txOut.toFixed(2)} ${tyOut.toFixed(2)}`);
      } else {
        const txIn = cxR - r * nx;
        const tyIn = yCur - r * ny;
        const txOut = cxR - r * nx;
        const tyOut = yCur + r * ny;
        parts.push(`L ${txIn.toFixed(2)} ${tyIn.toFixed(2)}`);
        parts.push(`A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${txOut.toFixed(2)} ${tyOut.toFixed(2)}`);
      }
      yCur += step;
      isLeft = !isLeft;
    }

    const strokeW = Math.max(0.7, Math.min(1.05, span * 0.011));
    const clipId = `batt-clip-${Math.round(x * 10)}-${Math.round(w * 10)}`;

    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <rect x={x} y={y} width={w} height={h} />
          </clipPath>
        </defs>
        <rect x={x} y={y} width={w} height={h} fill={bgFill} />
        <g clipPath={`url(#${clipId})`}>
          <path
            d={parts.join(' ')}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeW}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.85}
          />
        </g>
      </g>
    );
  };

  const renderCore = () => {
    const hasInsulation = spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0;
    const isFoamIns = spec.insulationType === 'eps' || spec.insulationType === 'pir';
    const insFill = 'url(#hatch-eps)';
    const insStroke = '#0284c7';

    if (spec.coreType === 'hormigon') {
      const rebarStart = 32;
      const rebarEnd = wallHeight - 46;
      const rebarCount = Math.max(3, Math.round((rebarEnd - rebarStart) / 49) + 1);
      const rebarYs = Array.from({ length: rebarCount }, (_, idx) =>
        rebarStart + ((rebarEnd - rebarStart) * idx) / Math.max(1, rebarCount - 1)
      );
      const rxLeft = coreStartX + 12;
      const rxRight = coreStartX + corePx - 12;
      return (
        <g>
          <rect x={coreStartX} y={coreY} width={corePx} height={coreH} fill="url(#hatch-concrete)" stroke="#334155" strokeWidth={1.2} />
          {/* Subtle horizontal tie bars connecting both reinforcement mats */}
          {rebarYs.map((ry, j) => (
            <g key={`tie-${j}`}>
              <line
                x1={rxLeft - 2}
                y1={wallTopY + ry}
                x2={rxRight + 2}
                y2={wallTopY + ry}
                stroke="#ffffff"
                strokeWidth={2.6}
                strokeOpacity={0.75}
                strokeLinecap="round"
              />
              <line
                x1={rxLeft - 2}
                y1={wallTopY + ry}
                x2={rxRight + 2}
                y2={wallTopY + ry}
                stroke="#334155"
                strokeWidth={1.25}
                strokeLinecap="round"
              />
            </g>
          ))}
          {/* Longitudinal reinforcement mats & cut vertical rebars */}
          {[rxLeft, rxRight].map((rx, i) => (
            <g key={i}>
              <line
                x1={rx}
                y1={coreY}
                x2={rx}
                y2={coreY + coreH}
                stroke="#ffffff"
                strokeWidth={4.2}
                strokeOpacity={0.78}
              />
              <line
                x1={rx}
                y1={coreY}
                x2={rx}
                y2={coreY + coreH}
                stroke="#0f172a"
                strokeWidth={1.85}
              />
              {rebarYs.map((ry, j) => (
                <circle
                  key={j}
                  cx={rx}
                  cy={wallTopY + ry}
                  r={3.5}
                  fill="#0f172a"
                  stroke="#ffffff"
                  strokeWidth={1.15}
                />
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
      const cellH = 32;
      const cellStart = 18;
      const cellEnd = wallHeight - 22 - cellH;
      const cellCount = Math.max(3, Math.round((cellEnd - cellStart) / 52) + 1);
      const cellYs = Array.from({ length: cellCount }, (_, idx) =>
        cellStart + ((cellEnd - cellStart) * idx) / Math.max(1, cellCount - 1)
      );
      return (
        <g>
          <rect x={coreStartX} y={coreY} width={corePx} height={coreH} fill="url(#hatch-concrete)" stroke="#334155" strokeWidth={1.2} />
          {cellYs.map((cy, idx) => (
            <rect
              key={idx}
              x={coreStartX + 14}
              y={wallTopY + cy}
              width={Math.max(16, corePx - 28)}
              height={cellH}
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
      const isWoolPanel = spec.insulationType === 'lana_roca' || spec.insulationType === 'lana_mineral';
      return (
        <g>
          {isWoolPanel ? (
            <>
              {renderBattingInsulation(coreStartX, coreY, corePx, coreH, '#b45309', '#fffbeb')}
              <rect
                x={coreStartX}
                y={coreY}
                width={corePx}
                height={coreH}
                fill="none"
                stroke={spec.coreType === 'panel_eps' ? '#0284c7' : '#475569'}
                strokeWidth={1.2}
              />
            </>
          ) : (
            <rect
              x={coreStartX}
              y={coreY}
              width={corePx}
              height={coreH}
              fill="url(#hatch-eps)"
              stroke={spec.coreType === 'panel_eps' ? '#0284c7' : '#475569'}
              strokeWidth={1.2}
            />
          )}
          {spec.coreType === 'panel_eps' && (() => {
            const studH = 22;
            const firstY = 52;
            const lastY = Math.max(firstY + 60, wallHeight - 64);
            const count = Math.max(2, Math.round((lastY - firstY) / 60) + 1);
            return Array.from({ length: count }, (_, idx) => {
              const yPos = wallTopY + firstY + ((lastY - firstY) * idx) / Math.max(1, count - 1);
              const flip = idx % 2 === 1;
              const xPos = flip ? coreStartX + corePx - 6 - 24 : coreStartX + 6;
              return <g key={idx}>{renderStudC(xPos, yPos, 24, studH, flip)}</g>;
            });
          })()}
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
          fill="url(#hatch-silicate-core)"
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

        {hasInsulation && !isDouble && (() => {
          const insW = Math.max(
            12,
            Math.min(corePx - 3, (spec.insulationThicknessMm / Math.max(spec.coreDepthMm, 1)) * corePx - 3)
          );
          if (isFoamIns) {
            return (
              <rect
                x={coreStartX + 1.5}
                y={coreY + 1}
                width={insW}
                height={coreH - 2}
                fill={insFill}
                stroke={insStroke}
                strokeWidth={0.6}
                strokeOpacity={0.7}
              />
            );
          }
          return (
            <g>
              {renderBattingInsulation(coreStartX + 1.5, coreY + 1, insW, coreH - 2, '#b45309', '#fffbeb')}
              <rect
                x={coreStartX + 1.5}
                y={coreY + 1}
                width={insW}
                height={coreH - 2}
                fill="none"
                stroke="#d97706"
                strokeWidth={0.6}
                strokeOpacity={0.55}
              />
            </g>
          );
        })()}
        {hasInsulation && isDouble && (
          <>
            {isFoamIns ? (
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
            ) : (
              <g>
                {renderBattingInsulation(coreStartX + 1.5, coreY + 1, frameW - 3, coreH - 2, '#b45309', '#fffbeb')}
                <rect
                  x={coreStartX + 1.5}
                  y={coreY + 1}
                  width={frameW - 3}
                  height={coreH - 2}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={0.6}
                  strokeOpacity={0.55}
                />
              </g>
            )}
            {spec.doubleInsulation && (
              isFoamIns ? (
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
              ) : (
                <g>
                  {renderBattingInsulation(coreStartX + frameW + gap + 1.5, coreY + 1, frameW - 3, coreH - 2, '#b45309', '#fffbeb')}
                  <rect
                    x={coreStartX + frameW + gap + 1.5}
                    y={coreY + 1}
                    width={frameW - 3}
                    height={coreH - 2}
                    fill="none"
                    stroke="#d97706"
                    strokeWidth={0.6}
                    strokeOpacity={0.55}
                  />
                </g>
              )
            )}
          </>
        )}

        {(() => {
          const studYsFor = (startOffset: number, studH: number, targetPitch: number, minCount: number) => {
            const endOffset = wallHeight - 18 - studH;
            const count = Math.max(minCount, Math.round((endOffset - startOffset) / targetPitch) + 1);
            return Array.from({ length: count }, (_, idx) =>
              wallTopY + startOffset + ((endOffset - startOffset) * idx) / Math.max(1, count - 1)
            );
          };

          if (spec.coreType === 'acero') {
            if (isDouble) {
              return studYsFor(18, 24, 116, 2).map((yPos, idx) => (
                <g key={idx}>
                  {renderStudC(coreStartX + 1, yPos, frameW - 2, 24, false)}
                  {renderStudC(coreStartX + frameW + gap + 1, yPos, frameW - 2, 24, true)}
                </g>
              ));
            }
            if (isAlt) {
              return studYsFor(18, 22, 59, 3).map((yPos, idx) => {
                const flip = idx % 2 === 1;
                const xPos = flip ? coreStartX + corePx - corePx * 0.62 - 1 : coreStartX + 1;
                return <g key={idx}>{renderStudC(xPos, yPos, corePx * 0.62, 22, flip)}</g>;
              });
            }
            return studYsFor(18, 24, 116, 2).map((yPos, idx) => (
              <g key={idx}>{renderStudC(coreStartX + 1, yPos, corePx - 2, 24, false)}</g>
            ));
          }

          if (isDouble) {
            return studYsFor(18, 24, 116, 2).map((yPos, idx) => (
              <g key={idx}>
                {renderWoodStud(coreStartX + 1, yPos, frameW - 2, 24)}
                {renderWoodStud(coreStartX + frameW + gap + 1, yPos, frameW - 2, 24)}
              </g>
            ));
          }
          if (isAlt) {
            return studYsFor(17, 24, 59, 3).map((yPos, idx) => {
              const isOffset = idx % 2 === 1;
              const xPos = isOffset ? coreStartX + corePx * 0.38 - 1 : coreStartX + 1;
              return <g key={idx}>{renderWoodStud(xPos, yPos, corePx * 0.62, 24)}</g>;
            });
          }
          return studYsFor(18, 26, 114, 2).map((yPos, idx) => (
            <g key={idx}>{renderWoodStud(coreStartX + 1, yPos, corePx - 2, 26)}</g>
          ));
        })()}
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

  // Composite HATCH + THERM overlay geometry
  const isExemptFreeLayer = (layer: FreeLayer) =>
    Boolean(layer.hygroExempt || layer.hatch === 'quadro_40x25');
  const visibleFreeRects = isFreeMode ? freeLayerRects.filter((r) => r.w > 0) : [];
  const calcFreeRects = visibleFreeRects.filter((r) => !isExemptFreeLayer(r.layer));
  const exemptFreeRects = visibleFreeRects.filter((r) => isExemptFreeLayer(r.layer));
  const hasExemptLayers = isFreeMode && exemptFreeRects.length > 0 && calcFreeRects.length > 0;

  const calcStartX = hasExemptLayers ? Math.min(...calcFreeRects.map((r) => r.x)) : startX;
  const calcEndX = hasExemptLayers ? Math.max(...calcFreeRects.map((r) => r.x2)) : endX;
  const calcWidthPx = Math.max(12, calcEndX - calcStartX);
  const calcMm = isFreeMode
    ? Math.round(calcFreeRects.reduce((s, r) => s + Math.max(0, r.layer.thicknessMm), 0) * 10) / 10
    : totalMm;
  const exemptMm = isFreeMode
    ? Math.round(exemptFreeRects.reduce((s, r) => s + Math.max(0, r.layer.thicknessMm), 0) * 10) / 10
    : 0;

  const thermFitCalcOnly = hasExemptLayers && thermOverlay?.fitCalculatedOnly !== false;
  const thermBaseX = thermFitCalcOnly ? calcStartX : startX;
  const thermBaseEndX = thermFitCalcOnly ? calcEndX : endX;
  const thermBaseW = Math.max(12, thermBaseEndX - thermBaseX);

  const hasThermImage = Boolean(thermOverlay?.enabled && thermOverlay.imageDataUrl);
  const thermMode: ThermOverlayMode = thermOverlay?.overlayMode ?? 'split_v';
  const thermSplitPct = Math.max(5, Math.min(95, thermOverlay?.splitPct ?? 50));
  const thermOpacity = Math.max(0.05, Math.min(1, (thermOverlay?.opacityPct ?? 72) / 100));
  const thermSplitY = wallTopY + (wallHeight * thermSplitPct) / 100;
  const thermSplitX = thermBaseX + (thermBaseW * thermSplitPct) / 100;
  const thermCenterX = thermBaseX + thermBaseW / 2;
  const thermCenterY = wallTopY + wallHeight / 2;
  const thermSx =
    (thermOverlay?.scale ?? 1) *
    (thermOverlay?.scaleX ?? 1) *
    (thermOverlay?.flipX ? -1 : 1);
  const thermSy = (thermOverlay?.scale ?? 1) * (thermOverlay?.scaleY ?? 1);
  const thermOx = thermOverlay?.offsetX ?? 0;
  const thermOy = thermOverlay?.offsetY ?? 0;
  const thermTransform = `translate(${(thermCenterX + thermOx).toFixed(2)} ${(
    thermCenterY + thermOy
  ).toFixed(2)}) scale(${thermSx.toFixed(3)} ${thermSy.toFixed(3)}) translate(${(
    -thermCenterX
  ).toFixed(2)} ${(-thermCenterY).toFixed(2)})`;

  const renderThermOverlayInWall = () => {
    if (!hasThermImage || !thermOverlay?.imageDataUrl) return null;
    return (
      <g clipPath="url(#therm-region-clip)">
        <rect
          x={thermBaseX}
          y={coreY - 2}
          width={thermBaseW}
          height={coreH + 4}
          fill="#0f172a"
          fillOpacity={thermMode === 'blend' ? 0 : 0.08}
        />
        <image
          href={thermOverlay.imageDataUrl}
          x={thermBaseX}
          y={wallTopY}
          width={thermBaseW}
          height={wallHeight}
          preserveAspectRatio="none"
          opacity={thermMode === 'blend' ? thermOpacity : 1}
          transform={thermTransform}
        />
      </g>
    );
  };

  const renderThermAnnotations = () => {
    if (!hasThermImage || !thermOverlay) return null;
    const hasTemps =
      (thermOverlay.tempMinC !== null && thermOverlay.tempMinC !== undefined) ||
      (thermOverlay.tempMaxC !== null && thermOverlay.tempMaxC !== undefined);
    const barW = 92;
    const barX = vbWidth - barW - 18;
    const barY = wallBottomY + 54;

    return (
      <g pointerEvents="none">
        {thermMode === 'split_v' && (
          <>
            <line
              x1={thermBaseX - 8}
              y1={thermSplitY}
              x2={thermBaseEndX + (thermFitCalcOnly ? 2 : 8)}
              y2={thermSplitY}
              stroke="#ffffff"
              strokeWidth={2.4}
              strokeOpacity={0.9}
            />
            <line
              x1={thermBaseX - 8}
              y1={thermSplitY}
              x2={thermBaseEndX + (thermFitCalcOnly ? 2 : 8)}
              y2={thermSplitY}
              stroke="#0f172a"
              strokeWidth={1.15}
              strokeDasharray="4 2.5"
            />
            <rect
              x={endX + 11}
              y={thermSplitY - 13}
              width={36}
              height={10.5}
              rx={2}
              fill="#f1f5f9"
              stroke="#94a3b8"
              strokeWidth={0.6}
            />
            <text
              x={endX + 29}
              y={thermSplitY - 5.2}
              textAnchor="middle"
              fontSize={6.5}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={700}
              fill="#334155"
            >
              HATCH
            </text>
            <rect
              x={endX + 11}
              y={thermSplitY + 2.5}
              width={36}
              height={10.5}
              rx={2}
              fill="#eff6ff"
              stroke="#2563eb"
              strokeWidth={0.6}
            />
            <text
              x={endX + 29}
              y={thermSplitY + 10.3}
              textAnchor="middle"
              fontSize={6.5}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={700}
              fill="#1d4ed8"
            >
              THERM
            </text>
          </>
        )}
        {thermMode === 'split_h' && (
          <>
            <line
              x1={thermSplitX}
              y1={wallTopY - 8}
              x2={thermSplitX}
              y2={wallBottomY + 8}
              stroke="#ffffff"
              strokeWidth={2.4}
              strokeOpacity={0.9}
            />
            <line
              x1={thermSplitX}
              y1={wallTopY - 8}
              x2={thermSplitX}
              y2={wallBottomY + 8}
              stroke="#0f172a"
              strokeWidth={1.15}
              strokeDasharray="4 2.5"
            />
            <text
              x={thermSplitX - 4}
              y={wallBottomY + 15}
              textAnchor="end"
              fontSize={6.5}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={700}
              fill="#334155"
            >
              HATCH
            </text>
            <text
              x={thermSplitX + 4}
              y={wallBottomY + 15}
              textAnchor="start"
              fontSize={6.5}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={700}
              fill="#1d4ed8"
            >
              THERM
            </text>
          </>
        )}
        {thermFitCalcOnly && (
          <>
            {calcStartX > startX + 0.5 && (
              <line
                x1={calcStartX}
                y1={thermMode === 'split_v' ? thermSplitY : wallTopY - 3}
                x2={calcStartX}
                y2={wallBottomY + 3}
                stroke="#1d4ed8"
                strokeWidth={1}
                strokeDasharray="3 2"
                strokeOpacity={0.85}
              />
            )}
            {calcEndX < endX - 0.5 && (
              <line
                x1={calcEndX}
                y1={thermMode === 'split_v' ? thermSplitY : wallTopY - 3}
                x2={calcEndX}
                y2={wallBottomY + 3}
                stroke="#1d4ed8"
                strokeWidth={1}
                strokeDasharray="3 2"
                strokeOpacity={0.85}
              />
            )}
            {exemptFreeRects.map((ex) => (
              <text
                key={`ex-tag-${ex.layer.id}`}
                x={ex.mid}
                y={wallBottomY + 11}
                textAnchor="middle"
                fontSize={5.8}
                fontFamily="IBM Plex Mono, monospace"
                fill="#64748b"
              >
                exento
              </text>
            ))}
          </>
        )}
        {hasTemps && (
          <g>
            <rect
              x={barX}
              y={barY}
              width={barW}
              height={7}
              rx={1.5}
              fill="url(#therm-legend-grad)"
              stroke="#64748b"
              strokeWidth={0.5}
            />
            <text
              x={barX}
              y={barY - 3}
              textAnchor="start"
              fontSize={6.8}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={600}
              fill="#334155"
            >
              {thermOverlay.tempMinC !== null && thermOverlay.tempMinC !== undefined
                ? `${thermOverlay.tempMinC.toFixed(1)}°C`
                : 'T mín.'}
            </text>
            <text
              x={barX + barW}
              y={barY - 3}
              textAnchor="end"
              fontSize={6.8}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={600}
              fill="#b91c1c"
            >
              {thermOverlay.tempMaxC !== null && thermOverlay.tempMaxC !== undefined
                ? `${thermOverlay.tempMaxC.toFixed(1)}°C`
                : 'T máx.'}
            </text>
            <text
              x={barX + barW / 2}
              y={barY + 16}
              textAnchor="middle"
              fontSize={6.5}
              fontFamily="IBM Plex Mono, monospace"
              fill="#64748b"
            >
              Escala térmica THERM
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-card print:border-slate-300">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 print:px-3 print:py-1 print:border-slate-300">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate print:text-xs">
            {isHorizontal ? 'Corte en elevación' : 'Corte en planta'}
          </h2>
          {canDragInDiagram && (
            <span className="no-print text-[11px] font-medium text-slate-500 hidden sm:inline whitespace-nowrap">
              · Arrastra capas en el corte
            </span>
          )}
          {isHorizontal && (
            <span className="no-print text-[11px] font-medium text-slate-500 hidden sm:inline whitespace-nowrap">
              · {spec.category === 'techumbre' ? 'Exterior arriba · Interior abajo' : 'Superior arriba · Cielo abajo'}
            </span>
          )}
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
            onClick={handleCopyImage}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              copyStatus === 'copied'
                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                : copyStatus === 'error'
                ? 'text-red-700 bg-red-50 border-red-200'
                : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copiada
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {copyStatus === 'error' ? 'No disponible' : 'Copiar imagen'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => (onRequestPrint ? onRequestPrint() : window.print())}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir
          </button>
          {onRequestExternalReport && (
            <button
              type="button"
              onClick={onRequestExternalReport}
              title="Crear ficha imprimible agregando reporte THERM (U e imagen térmica) y PDF de planilla DITEC de condensaciones"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                hasExternalReport
                  ? 'text-blue-800 bg-blue-50 border-blue-300 hover:bg-blue-100'
                  : 'text-white bg-blue-700 border-blue-700 hover:bg-blue-800'
              }`}
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Ficha con externos</span>
              {hasExternalReport && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible drawing options: option first, control directly beneath */}
      <div className="no-print divide-y divide-slate-200/80 border-b border-slate-200 bg-slate-50/40 text-xs">
        <div>
          <button
            type="button"
            onClick={() => setShowHatchOptions((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-4 py-2 text-left text-slate-700 hover:bg-slate-100/70 transition-colors cursor-pointer"
            aria-expanded={showHatchOptions}
          >
            <span className="inline-flex items-center gap-2">
              {showHatchOptions ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              )}
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-medium">Cambiar escala hatch</span>
            </span>
            {hasCustomHatchScale && (
              <span className="font-mono text-[11px] tabular-nums text-blue-700">
                A {insulationHatchScale.toFixed(1)}× · N {coreHatchScale.toFixed(1)}× · P {boardHatchScale.toFixed(1)}×
              </span>
            )}
          </button>

          {showHatchOptions && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-2.5 pt-1 pl-9 bg-white/60 border-t border-slate-100">
              <label className="flex items-center gap-2 text-slate-700 whitespace-nowrap">
                <span className="font-medium">Aislante</span>
                <input
                  type="range"
                  min={0.4}
                  max={2.4}
                  step={0.1}
                  value={insulationHatchScale}
                  onChange={(e) => setInsulationHatchScale(parseFloat(e.target.value))}
                  className="w-20 h-1.5 accent-blue-700 cursor-pointer"
                  aria-label="Escala hatch aislante"
                />
                <span className="font-mono text-[11px] tabular-nums text-slate-600 w-8 text-right">
                  {insulationHatchScale.toFixed(1)}×
                </span>
              </label>

              <label className="flex items-center gap-2 text-slate-700 whitespace-nowrap">
                <span className="font-medium">Núcleo</span>
                <input
                  type="range"
                  min={0.4}
                  max={2.4}
                  step={0.1}
                  value={coreHatchScale}
                  onChange={(e) => setCoreHatchScale(parseFloat(e.target.value))}
                  className="w-20 h-1.5 accent-blue-700 cursor-pointer"
                  aria-label="Escala hatch núcleo"
                />
                <span className="font-mono text-[11px] tabular-nums text-slate-600 w-8 text-right">
                  {coreHatchScale.toFixed(1)}×
                </span>
              </label>

              <label className="flex items-center gap-2 text-slate-700 whitespace-nowrap">
                <span className="font-medium">Placas</span>
                <input
                  type="range"
                  min={0.4}
                  max={2.4}
                  step={0.1}
                  value={boardHatchScale}
                  onChange={(e) => setBoardHatchScale(parseFloat(e.target.value))}
                  className="w-20 h-1.5 accent-blue-700 cursor-pointer"
                  aria-label="Escala hatch placas"
                />
                <span className="font-mono text-[11px] tabular-nums text-slate-600 w-8 text-right">
                  {boardHatchScale.toFixed(1)}×
                </span>
              </label>

              {hasCustomHatchScale && (
                <button
                  type="button"
                  onClick={() => {
                    setInsulationHatchScale(1);
                    setCoreHatchScale(1);
                    setBoardHatchScale(1);
                  }}
                  className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restablecer
                </button>
              )}
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowVerticalOptions((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-4 py-2 text-left text-slate-700 hover:bg-slate-100/70 transition-colors cursor-pointer"
            aria-expanded={showVerticalOptions}
          >
            <span className="inline-flex items-center gap-2">
              {showVerticalOptions ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              )}
              <MoveVertical className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-medium">
                {isHorizontal ? 'Aumentar desarrollo horizontal' : 'Aumentar desarrollo vertical'}
              </span>
            </span>
            {verticalScale !== 1 && (
              <span className="font-mono text-[11px] tabular-nums text-blue-700">
                {verticalScale.toFixed(1)}×
              </span>
            )}
          </button>

          {showVerticalOptions && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-2.5 pt-1 pl-9 bg-white/60 border-t border-slate-100">
              <label className="flex items-center gap-2 text-slate-700 whitespace-nowrap">
                <span className="font-medium">
                  {isHorizontal ? 'Desarrollo horizontal' : 'Desarrollo vertical'}
                </span>
                <input
                  type="range"
                  min={1}
                  max={isHorizontal ? 1.6 : 2.2}
                  step={0.1}
                  value={verticalScale}
                  onChange={(e) => setVerticalScale(parseFloat(e.target.value))}
                  className="w-32 h-1.5 accent-blue-700 cursor-pointer"
                  aria-label={
                    isHorizontal
                      ? 'Desarrollo horizontal del corte en elevación'
                      : 'Desarrollo vertical del corte en planta'
                  }
                />
                <span className="font-mono text-[11px] tabular-nums text-slate-600 w-8 text-right">
                  {verticalScale.toFixed(1)}×
                </span>
              </label>

              {verticalScale !== 1 && (
                <button
                  type="button"
                  onClick={() => setVerticalScale(1)}
                  className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restablecer
                </button>
              )}
            </div>
          )}
        </div>

        {hasThermImage && thermOverlay && onThermOverlayChange && (
          <div>
            <button
              type="button"
              onClick={() => setShowThermOptions((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 px-4 py-2 text-left text-blue-900 bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer"
              aria-expanded={showThermOptions}
            >
              <span className="inline-flex items-center gap-2">
                {showThermOptions ? (
                  <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-blue-600" />
                )}
                <Flame className="w-3.5 h-3.5 text-blue-700" />
                <span className="font-semibold">Ajustar imagen térmica THERM en el detalle</span>
              </span>
              <span className="font-mono text-[10.5px] text-blue-700">
                {thermMode === 'split_v'
                  ? `Arriba/Abajo · ${thermSplitPct}%`
                  : thermMode === 'split_h'
                  ? `Izq./Der. · ${thermSplitPct}%`
                  : `Superpuesto · ${thermOverlay.opacityPct}%`}
              </span>
            </button>

            {showThermOptions && (
              <div className="px-4 pb-3 pt-2 pl-9 bg-blue-50/20 border-t border-blue-100 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded border border-slate-300 overflow-hidden bg-white">
                    {(
                      [
                        { id: 'split_v', label: 'Arriba / Abajo' },
                        { id: 'split_h', label: 'Izq. / Der.' },
                        { id: 'blend', label: 'Superpuesto' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onThermOverlayChange({ overlayMode: m.id })}
                        className={`px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                          thermMode === m.id
                            ? 'bg-blue-700 text-white'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onThermOverlayChange({ flipX: !thermOverlay.flipX })}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                      thermOverlay.flipX
                        ? 'bg-blue-50 text-blue-800 border-blue-300'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <FlipHorizontal2 className="w-3 h-3" />
                    Espejo H
                  </button>

                  {hasExemptLayers && (
                    <div className="inline-flex rounded border border-slate-300 overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          onThermOverlayChange({
                            fitCalculatedOnly: true,
                            scale: 1,
                            scaleX: 1,
                            scaleY: 1,
                            offsetX: 0,
                            offsetY: 0,
                          })
                        }
                        className={`px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                          thermFitCalcOnly
                            ? 'bg-emerald-700 text-white'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                        title={`Ajustar la imagen solo al ancho calculado (${calcMm} mm), excluyendo ${exemptMm} mm de capas exentas`}
                      >
                        Sin exentos ({calcMm} mm)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onThermOverlayChange({
                            fitCalculatedOnly: false,
                            scale: 1,
                            scaleX: 1,
                            scaleY: 1,
                            offsetX: 0,
                            offsetY: 0,
                          })
                        }
                        className={`px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                          !thermFitCalcOnly
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Todo ({totalMm} mm)
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onThermOverlayChange({
                        fitCalculatedOnly: hasExemptLayers ? true : thermOverlay.fitCalculatedOnly,
                        scale: 1,
                        scaleX: 1,
                        scaleY: 1,
                        offsetX: 0,
                        offsetY: 0,
                        splitPct: 50,
                        opacityPct: 72,
                        flipX: false,
                      })
                    }
                    className="ml-auto inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-800 bg-white border border-blue-300 rounded hover:bg-blue-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Auto-calzar
                  </button>
                </div>

                {hasExemptLayers && (
                  <div className="text-[10.5px] text-slate-600">
                    {thermFitCalcOnly ? (
                      <>
                        Calzado automáticamente en <strong className="text-emerald-800">{calcMm} mm</strong> de capas calculadas (se excluyen <strong>{exemptMm} mm</strong> de revestimiento/cámara exenta que no aparecen en THERM).
                      </>
                    ) : (
                      <>
                        Ajustado sobre el espesor total del muro (<strong>{totalMm} mm</strong>), incluyendo capas exentas.
                      </>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-2 text-[11px]">
                  {thermMode === 'blend' ? (
                    <label className="space-y-0.5 text-slate-700">
                      <div className="flex justify-between">
                        <span>Opacidad</span>
                        <span className="font-mono text-slate-500">{thermOverlay.opacityPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={2}
                        value={thermOverlay.opacityPct}
                        onChange={(e) =>
                          onThermOverlayChange({ opacityPct: Number(e.target.value) })
                        }
                        className="w-full h-1.5 accent-blue-700 cursor-pointer"
                      />
                    </label>
                  ) : (
                    <label className="space-y-0.5 text-slate-700">
                      <div className="flex justify-between">
                        <span>Corte hatch</span>
                        <span className="font-mono text-slate-500">{thermSplitPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={95}
                        step={1}
                        value={thermSplitPct}
                        onChange={(e) =>
                          onThermOverlayChange({ splitPct: Number(e.target.value) })
                        }
                        className="w-full h-1.5 accent-blue-700 cursor-pointer"
                      />
                    </label>
                  )}

                  <label className="space-y-0.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Escala</span>
                      <span className="font-mono text-slate-500">{(thermOverlay.scale ?? 1).toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.4}
                      step={0.02}
                      value={thermOverlay.scale ?? 1}
                      onChange={(e) => onThermOverlayChange({ scale: Number(e.target.value) })}
                      className="w-full h-1.5 accent-blue-700 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-0.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Ancho (X)</span>
                      <span className="font-mono text-slate-500">{(thermOverlay.scaleX ?? 1).toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.02}
                      value={thermOverlay.scaleX ?? 1}
                      onChange={(e) => onThermOverlayChange({ scaleX: Number(e.target.value) })}
                      className="w-full h-1.5 accent-blue-700 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-0.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Alto (Y)</span>
                      <span className="font-mono text-slate-500">{(thermOverlay.scaleY ?? 1).toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.02}
                      value={thermOverlay.scaleY ?? 1}
                      onChange={(e) => onThermOverlayChange({ scaleY: Number(e.target.value) })}
                      className="w-full h-1.5 accent-blue-700 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-0.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Despl. X</span>
                      <span className="font-mono text-slate-500">{thermOx}px</span>
                    </div>
                    <input
                      type="range"
                      min={-200}
                      max={200}
                      step={1}
                      value={thermOx}
                      onChange={(e) => onThermOverlayChange({ offsetX: Number(e.target.value) })}
                      className="w-full h-1.5 accent-blue-700 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-0.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Despl. Y</span>
                      <span className="font-mono text-slate-500">{thermOy}px</span>
                    </div>
                    <input
                      type="range"
                      min={-150}
                      max={150}
                      step={1}
                      value={thermOy}
                      onChange={(e) => onThermOverlayChange({ offsetY: Number(e.target.value) })}
                      className="w-full h-1.5 accent-blue-700 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="drafting-grid p-3 overflow-x-auto print:p-1.5 print:overflow-visible">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${horizMetrics ? horizMetrics.vbWidth : vbWidth} ${horizMetrics ? horizMetrics.vbHeight : vbHeight}`}
          className={`w-full h-auto block print:max-h-[232px] print:mx-auto ${
            svgDrag?.active ? 'cursor-grabbing select-none' : ''
          }`}
          style={canDragInDiagram ? { touchAction: 'none' } : undefined}
          onPointerMove={canDragInDiagram ? handleSvgPointerMove : undefined}
          onPointerUp={canDragInDiagram ? handleSvgPointerUp : undefined}
          onPointerCancel={canDragInDiagram ? handleSvgPointerCancel : undefined}
          role="img"
          aria-label={`Corte constructivo en ${isHorizontal ? 'elevación' : 'planta'} de ${spec.name}`}
        >
          <defs>
            <pattern id="hatch-gypsum" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(45) scale(${boardHatchScale})`}>
              <rect width="6" height="6" fill="#f1f5f9" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#94a3b8" strokeWidth="1" />
            </pattern>
            <pattern id="hatch-gypsum-rf" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(45) scale(${boardHatchScale})`}>
              <rect width="6" height="6" fill="#fef3c7" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#d97706" strokeWidth="1" />
            </pattern>
            <pattern id="hatch-gypsum-rh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(45) scale(${boardHatchScale})`}>
              <rect width="6" height="6" fill="#ccfbf1" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#0d9488" strokeWidth="1" />
            </pattern>
            <pattern id="hatch-cement" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform={`scale(${boardHatchScale})`}>
              <rect width="8" height="8" fill="#e2e8f0" />
              <circle cx="2" cy="2" r="0.8" fill="#64748b" />
              <circle cx="6" cy="5.5" r="0.7" fill="#475569" />
            </pattern>
            <pattern id="hatch-silicate" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(-45) scale(${boardHatchScale})`}>
              <rect width="6" height="6" fill="#e2e8f0" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#475569" strokeWidth="0.9" />
            </pattern>
            <pattern id="hatch-silicate-core" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(-45) scale(${coreHatchScale})`}>
              <rect width="6" height="6" fill="#e2e8f0" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#475569" strokeWidth="0.9" />
            </pattern>
            <pattern id="hatch-wood" width="8" height="6" patternUnits="userSpaceOnUse" patternTransform={`scale(${boardHatchScale})`}>
              <rect width="8" height="6" fill="#f5e6cc" />
              <path d="M0 3 Q2 1 4 3 T8 3" fill="none" stroke="#b45309" strokeWidth="0.6" strokeOpacity="0.65" />
            </pattern>
            <pattern id="hatch-ceramic" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform={`scale(${boardHatchScale})`}>
              <rect width="8" height="8" fill="#f1f5f9" />
              <line x1="0" y1="4" x2="8" y2="4" stroke="#64748b" strokeWidth="0.8" />
              <line x1="4" y1="0" x2="4" y2="4" stroke="#64748b" strokeWidth="0.8" />
            </pattern>
            <pattern id="hatch-concrete" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform={`scale(${coreHatchScale})`}>
              <rect width="48" height="48" fill="#e6e9ee" />
              {/* Outlined angular aggregate triangles (AutoCAD AR-CONC style) */}
              <polygon points="5,4 13,6 8,12" fill="none" stroke="#334155" strokeWidth="0.72" strokeLinejoin="miter" />
              <polygon points="27,3 33,8 25,11" fill="none" stroke="#334155" strokeWidth="0.7" strokeLinejoin="miter" />
              <polygon points="40,12 45,7 44,15" fill="none" stroke="#475569" strokeWidth="0.68" strokeLinejoin="miter" />
              <polygon points="15,17 22,15 19,23" fill="none" stroke="#334155" strokeWidth="0.72" strokeLinejoin="miter" />
              <polygon points="31,20 39,23 33,29" fill="none" stroke="#334155" strokeWidth="0.75" strokeLinejoin="miter" />
              <polygon points="3,25 10,30 3,33" fill="none" stroke="#475569" strokeWidth="0.7" strokeLinejoin="miter" />
              <polygon points="21,31 26,28 25,35" fill="none" stroke="#475569" strokeWidth="0.65" strokeLinejoin="miter" />
              <polygon points="40,34 46,38 39,41" fill="none" stroke="#334155" strokeWidth="0.7" strokeLinejoin="miter" />
              <polygon points="10,38 18,41 12,46" fill="none" stroke="#334155" strokeWidth="0.72" strokeLinejoin="miter" />
              <polygon points="28,39 34,38 31,44" fill="none" stroke="#475569" strokeWidth="0.65" strokeLinejoin="miter" />
              {/* Small secondary stone chips */}
              <polygon points="19,6 22,5 21,9" fill="none" stroke="#475569" strokeWidth="0.58" strokeLinejoin="miter" />
              <polygon points="11,25 14,24 13,27" fill="none" stroke="#475569" strokeWidth="0.58" strokeLinejoin="miter" />
              <polygon points="42,23 45,22 44,26" fill="none" stroke="#475569" strokeWidth="0.58" strokeLinejoin="miter" />
              <polygon points="3,43 6,42 5,45" fill="none" stroke="#475569" strokeWidth="0.58" strokeLinejoin="miter" />
              {/* Fine sand speckles */}
              <circle cx="2" cy="2" r="0.6" fill="#334155" />
              <circle cx="16" cy="2.5" r="0.55" fill="#475569" />
              <circle cx="24" cy="6" r="0.55" fill="#334155" />
              <circle cx="37" cy="4" r="0.65" fill="#334155" />
              <circle cx="46" cy="3" r="0.55" fill="#475569" />
              <circle cx="2" cy="14" r="0.55" fill="#475569" />
              <circle cx="13" cy="13" r="0.6" fill="#334155" />
              <circle cx="24" cy="15" r="0.5" fill="#475569" />
              <circle cx="30" cy="14.5" r="0.6" fill="#334155" />
              <circle cx="38" cy="16.5" r="0.55" fill="#475569" />
              <circle cx="46.5" cy="18" r="0.6" fill="#334155" />
              <circle cx="7" cy="19.5" r="0.65" fill="#334155" />
              <circle cx="26" cy="22" r="0.55" fill="#475569" />
              <circle cx="17" cy="27" r="0.55" fill="#334155" />
              <circle cx="29" cy="32" r="0.6" fill="#334155" />
              <circle cx="37" cy="31.5" r="0.55" fill="#475569" />
              <circle cx="46" cy="30" r="0.55" fill="#334155" />
              <circle cx="13" cy="33.5" r="0.6" fill="#475569" />
              <circle cx="5" cy="37" r="0.55" fill="#334155" />
              <circle cx="22" cy="39" r="0.6" fill="#334155" />
              <circle cx="36" cy="44" r="0.55" fill="#475569" />
              <circle cx="24" cy="45.5" r="0.6" fill="#334155" />
              <circle cx="45" cy="45" r="0.6" fill="#334155" />
              <circle cx="8" cy="46.5" r="0.5" fill="#475569" />
              <circle cx="18" cy="11" r="0.5" fill="#475569" />
              <circle cx="35" cy="10" r="0.5" fill="#334155" />
            </pattern>
            <pattern id="hatch-brick" width="16" height="10" patternUnits="userSpaceOnUse" patternTransform={`scale(${coreHatchScale})`}>
              <rect width="16" height="10" fill="#fed7aa" />
              <line x1="0" y1="5" x2="16" y2="5" stroke="#9a3412" strokeWidth="0.8" />
              <line x1="8" y1="0" x2="8" y2="5" stroke="#9a3412" strokeWidth="0.8" />
              <line x1="0" y1="5" x2="0" y2="10" stroke="#9a3412" strokeWidth="0.8" />
              <line x1="16" y1="5" x2="16" y2="10" stroke="#9a3412" strokeWidth="0.8" />
            </pattern>
            <pattern id="hatch-wool" width="14" height="10" patternUnits="userSpaceOnUse" patternTransform={`scale(${insulationHatchScale})`}>
              <rect width="14" height="10" fill="#fffbeb" />
              <path d="M0 5 Q3.5 0 7 5 T14 5" fill="none" stroke="#d97706" strokeWidth="0.9" strokeOpacity="0.7" />
            </pattern>
            <pattern id="hatch-eps" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform={`scale(${insulationHatchScale})`}>
              <rect width="20" height="20" fill="#f0f9ff" />
              <circle cx="5.5" cy="5.5" r="3.1" fill="none" stroke="#0284c7" strokeWidth="0.8" strokeOpacity="0.8" />
              <circle cx="15.5" cy="15.5" r="3.1" fill="none" stroke="#0284c7" strokeWidth="0.8" strokeOpacity="0.8" />
            </pattern>
            <pattern id="hatch-adhesive" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform={`scale(${boardHatchScale})`}>
              <rect width="5" height="5" fill="#fde68a" />
              <line x1="0" y1="0" x2="5" y2="5" stroke="#92400e" strokeWidth="0.7" strokeOpacity="0.7" />
              <line x1="5" y1="0" x2="0" y2="5" stroke="#92400e" strokeWidth="0.7" strokeOpacity="0.7" />
            </pattern>
            <clipPath id="wall-break-clip">
              <polygon points={formatPts(clipPolygonPts)} />
            </clipPath>
            <clipPath id="therm-region-clip">
              {thermMode === 'split_v' ? (
                <rect
                  x={thermBaseX}
                  y={thermSplitY}
                  width={thermBaseW}
                  height={Math.max(0, coreY + coreH + 4 - thermSplitY)}
                />
              ) : thermMode === 'split_h' ? (
                <rect
                  x={thermSplitX}
                  y={coreY - 4}
                  width={Math.max(0, thermBaseEndX - thermSplitX)}
                  height={coreH + 8}
                />
              ) : (
                <rect
                  x={thermBaseX}
                  y={coreY - 2}
                  width={thermBaseW}
                  height={coreH + 4}
                />
              )}
            </clipPath>
            <linearGradient id="therm-legend-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="25%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="75%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>

          {isHorizontal && horizMetrics ? (
            <HorizontalElevationContent spec={spec} metrics={horizMetrics} />
          ) : (
          <>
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
            x={startX - 18}
            y={wallTopY + 34}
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
            x={startX - 18}
            y={wallTopY + 47}
            textAnchor="end"
            fontSize={8.5}
            fontFamily="Public Sans, sans-serif"
            fill="#64748b"
          >
            {isHygrothermalActive ? 'Interior' : 'Interior / Expuesta'}
          </text>

          {/* Interior relaxed person drinking coffee (Cara A) */}
          <g transform={`translate(${startX - 74}, ${Math.max(wallTopY + 72, wallTopY + wallHeight / 2 - 16)})`} aria-hidden="true">
            {/* Soft contact shadow & floor line */}
            <ellipse cx={-2} cy={84} rx={36} ry={2.4} fill="#e2e8f0" />
            <line x1={-46} y1={84} x2={44} y2={84} stroke="#cbd5e1" strokeWidth={1} strokeLinecap="round" />

            {/* Small interior potted plant for cozy scale */}
            <g>
              <path
                d="M -37 64 C -42 54 -47 50 -44 42 C -39 46 -36 54 -37 64 Z"
                fill="#bbf7d0"
                stroke="#166534"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <path
                d="M -36 64 C -38 51 -36 41 -33 34 C -29 41 -31 53 -36 64 Z"
                fill="#86efac"
                stroke="#166534"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <path
                d="M -35 64 C -30 56 -26 53 -25 46 C -29 49 -33 55 -35 64 Z"
                fill="#bbf7d0"
                stroke="#166534"
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {/* Terracotta pot */}
              <path
                d="M -41.5 67 L -30.5 67 L -32.2 83.5 C -32.3 83.8 -32.6 84 -33 84 L -39 84 C -39.4 84 -39.7 83.8 -39.8 83.5 Z"
                fill="#fed7aa"
                stroke="#9a3412"
                strokeWidth={0.95}
                strokeLinejoin="round"
              />
              <rect
                x={-42.5}
                y={63.5}
                width={13}
                height={3.6}
                rx={1}
                fill="#fdba74"
                stroke="#9a3412"
                strokeWidth={0.95}
              />
            </g>

            {/* Mid-century wooden lounge armchair (back layer) */}
            {/* Wooden legs */}
            <path d="M -21 61 L -26 83.5" fill="none" stroke="#92400e" strokeWidth={2.8} strokeLinecap="round" />
            <path d="M 7 62 L 10.5 83.5" fill="none" stroke="#92400e" strokeWidth={2.8} strokeLinecap="round" />
            {/* Far back wooden leg hint */}
            <path d="M -16 62 L -20 83.5" fill="none" stroke="#78350f" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.55} />
            <path d="M 11 62 L 14 83.5" fill="none" stroke="#78350f" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.55} />
            {/* Reclined wooden rail */}
            <path d="M -26 30 L -19 61 L 11 61" fill="none" stroke="#92400e" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />

            {/* Plush back cushion */}
            <path
              d="M -25 32 C -26 29 -21 27 -18 30 L -10 53 L -19 56 Z"
              fill="#e2e8f0"
              stroke="#475569"
              strokeWidth={1.1}
              strokeLinejoin="round"
            />
            <path
              d="M -22 36 L -16 51"
              fill="none"
              stroke="#94a3b8"
              strokeWidth={0.8}
              strokeLinecap="round"
              strokeOpacity={0.65}
            />

            {/* Soft sky lumbar pillow */}
            <path
              d="M -17 44 C -14 41 -10 42 -9 46 L -7 53 C -7 55 -10 56 -13 55 Z"
              fill="#bae6fd"
              stroke="#0369a1"
              strokeWidth={0.9}
              strokeLinejoin="round"
            />

            {/* Plush seat cushion */}
            <path
              d="M -20 53 L 11 53 C 14 53 15 55.5 14.5 58 C 14 60 12 61 9 61 L -17 61 C -20 61 -22 58.5 -21.5 56 C -21 54.2 -20.8 53 -20 53 Z"
              fill="#cbd5e1"
              stroke="#475569"
              strokeWidth={1.1}
              strokeLinejoin="round"
            />

            {/* Person seated relaxed facing right */}
            {/* Far leg (for depth) */}
            <path
              d="M -4 53 C 4 52 10 51 15 53 C 18 54 20 60 22 69 L 25 79 L 20 79.5 L 15.5 64 C 14.5 60 12 58 6 58 L -6 58 Z"
              fill="#1e293b"
            />
            {/* Far sneaker */}
            <path
              d="M 19.5 79 L 25.5 78.5 C 28 79.5 31 80.5 31.8 82.5 C 32 83.2 31.5 83.8 30.5 83.8 L 19 83.8 C 18.5 83.8 18.3 83.2 18.5 82.2 Z"
              fill="#e2e8f0"
              stroke="#334155"
              strokeWidth={0.95}
              strokeLinejoin="round"
            />
            <line x1={18.8} y1={82.4} x2={31.5} y2={82.4} stroke="#475569" strokeWidth={0.9} />

            {/* Near leg (relaxed forward) */}
            <path
              d="M -11 50 C -3 50 7 49.5 16 51.5 C 20 52.5 22 56 24 63 L 29.5 78.5 L 23.8 79.5 L 17.5 62 C 16.5 59 14.5 58.2 10 58.2 L -11 58.2 C -14 58 -15.5 55 -14 52 Z"
              fill="#334155"
              stroke="#0f172a"
              strokeWidth={1.05}
              strokeLinejoin="round"
            />
            {/* Subtle trouser crease highlight */}
            <path
              d="M 2 52.5 C 9 52.2 15 53 18 55"
              fill="none"
              stroke="#64748b"
              strokeWidth={0.85}
              strokeLinecap="round"
            />
            {/* Rolled cuff & ankle sock */}
            <rect x={23.6} y={76.8} width={6.2} height={2.4} rx={0.8} fill="#475569" stroke="#0f172a" strokeWidth={0.75} transform="rotate(-10 26.7 78)" />
            <path d="M 24.4 79 L 29 78.2 L 29.4 80.3 L 24.8 81 Z" fill="#fef3c7" />
            {/* Near casual sneaker */}
            <path
              d="M 24 80 L 29.8 79 C 33 80 36.2 80.8 37.5 82.4 C 37.9 83.2 37.4 83.8 36.4 83.8 L 23.8 83.8 C 23 83.8 22.8 83.1 23 82.1 Z"
              fill="#ffffff"
              stroke="#334155"
              strokeWidth={1}
              strokeLinejoin="round"
            />
            <path d="M 23.3 82.5 L 37.2 82.5" stroke="#0f172a" strokeWidth={1} strokeLinecap="round" />
            <path d="M 30 80 L 31.8 81.2" stroke="#94a3b8" strokeWidth={0.8} strokeLinecap="round" />

            {/* Cozy knit sweater torso (leaning back relaxed) */}
            <path
              d="M -14 27 C -10 26.5 -6 29 -4 34 L -1 47 C 0 51 -1.5 54 -5 55.5 L -14 55.5 C -17 53 -19 46 -18.5 38 C -18 32 -16.5 28 -14 27 Z"
              fill="#fed7aa"
              stroke="#7c2d12"
              strokeWidth={1.1}
              strokeLinejoin="round"
            />
            {/* Sweater collar & ribbed hem */}
            <path d="M -14.2 27.6 C -11.8 29.5 -9 29.6 -7.2 28.1" fill="none" stroke="#9a3412" strokeWidth={1} strokeLinecap="round" />
            <path d="M -14.5 52.8 C -10 53.6 -5 53.4 -1.5 51.8" fill="none" stroke="#c2410c" strokeWidth={0.9} strokeLinecap="round" strokeOpacity={0.75} />

            {/* Neck */}
            <path
              d="M -13.2 27.5 L -12.6 22.5 L -8.6 23.2 L -8.2 28.3 Z"
              fill="#fde8d7"
              stroke="#7c2d12"
              strokeWidth={0.85}
              strokeLinejoin="round"
            />

            {/* Back hair volume (behind head) */}
            <path
              d="M -16.5 22 C -21 20 -22.5 14 -19 10 C -17 7.5 -12.5 6.8 -8.5 8.5 C -5.5 9.8 -4.5 12.2 -5.5 14.5 L -16.5 22 Z"
              fill="#3f2e21"
            />

            {/* Head in soft 3/4 profile facing right */}
            <path
              d="M -15.5 16.5 C -15.5 12 -12 9 -8 9.6 C -4.6 10.2 -3.2 13 -3.5 15.6 C -3.5 16.6 -2.4 17.5 -2.6 18.4 C -2.8 19 -3.9 19.1 -4.1 19.6 C -4.4 21.8 -6 24 -9 24 C -12.5 24 -15.5 21 -15.5 16.5 Z"
              fill="#fde8d7"
              stroke="#7c2d12"
              strokeWidth={1}
              strokeLinejoin="round"
            />
            {/* Hair front wave & crown */}
            <path
              d="M -16.2 17 C -16.5 11.5 -12.5 7.5 -7.5 8.3 C -4.2 8.8 -2.8 11.2 -3.2 13.4 C -5.2 12.3 -7.8 12.2 -10.4 13.4 C -11.5 14 -12 15.8 -12.2 17.5 C -13.2 17 -14.2 16.8 -15.1 17.6 Z"
              fill="#3f2e21"
              stroke="#291d14"
              strokeWidth={0.7}
              strokeLinejoin="round"
            />
            {/* Hair highlight */}
            <path d="M -13.2 10.8 C -10.5 9.3 -7.5 9.4 -5.8 10.4" fill="none" stroke="#78583e" strokeWidth={0.9} strokeLinecap="round" strokeOpacity={0.75} />
            {/* Small ear */}
            <path d="M -12.5 16.8 C -14 16.8 -14.1 19.5 -12.3 19.7" fill="#fde8d7" stroke="#7c2d12" strokeWidth={0.8} />
            {/* Rosy blush */}
            <ellipse cx={-6.8} cy={19.4} rx={1.9} ry={1.1} fill="#fb7185" fillOpacity={0.32} />
            {/* Peaceful closed eye & eyebrow */}
            <path d="M -9.2 14.3 Q -7.2 13.6 -5.4 14.3" fill="none" stroke="#3f2e21" strokeWidth={0.75} strokeLinecap="round" />
            <path d="M -8.8 16.6 Q -7.2 15.6 -5.6 16.6" fill="none" stroke="#291d14" strokeWidth={1} strokeLinecap="round" />
            {/* Serene smile */}
            <path d="M -6.6 21.1 Q -5 22.1 -4 21" fill="none" stroke="#7c2d12" strokeWidth={0.85} strokeLinecap="round" />

            {/* Curved wooden chair armrest (in front of lap) */}
            <path
              d="M -21 48 L 8.5 46.8 C 11 46.8 12.2 48.2 11.8 50 L 10.5 52.5"
              fill="none"
              stroke="#b45309"
              strokeWidth={2.7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -21 48 L 8.5 46.8"
              fill="none"
              stroke="#d97706"
              strokeWidth={0.9}
              strokeLinecap="round"
              strokeOpacity={0.7}
            />

            {/* Sweater sleeve & arm holding mug */}
            <path
              d="M -11.5 32 C -9 38 -5 42 -1.5 42 C 2 42 5.5 38 7.5 34.5 L 10.5 36.2 C 7.5 41.5 3 46.5 -2.2 46.5 C -8 46.5 -12.8 41.8 -14.8 34.5 Z"
              fill="#fed7aa"
              stroke="#7c2d12"
              strokeWidth={1.05}
              strokeLinejoin="round"
            />
            {/* Sleeve cuff */}
            <line x1={6.6} y1={35.2} x2={9.8} y2={37} stroke="#c2410c" strokeWidth={0.9} strokeLinecap="round" />

            {/* Hand gripping the ceramic mug */}
            <path
              d="M 7.5 34.2 C 8.5 31.8 10.6 31.4 11.6 32.8 C 12.4 33.8 11.6 35.8 9.8 36.6 Z"
              fill="#fde8d7"
              stroke="#7c2d12"
              strokeWidth={0.85}
              strokeLinejoin="round"
            />

            {/* Stoneware coffee mug */}
            <g>
              {/* Mug handle */}
              <path
                d="M 15.8 29.2 C 18.8 29.2 18.8 34.2 15.8 34.2"
                fill="none"
                stroke="#7c2d12"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
              {/* Mug body */}
              <rect
                x={8.6}
                y={27.4}
                width={7.4}
                height={8.2}
                rx={1.5}
                fill="#fffbeb"
                stroke="#7c2d12"
                strokeWidth={1}
              />
              {/* Terracotta stripe accent */}
              <rect x={8.9} y={30.4} width={6.8} height={2.3} fill="#ea580c" fillOpacity={0.8} />
              {/* Coffee rim */}
              <ellipse cx={12.3} cy={27.6} rx={3.4} ry={0.9} fill="#451a03" />
              {/* Fingers curled gently on front */}
              <path d="M 8.6 31.3 Q 10.8 31.1 11.2 32.3 Q 10.8 33.5 8.6 33.4" fill="#fde8d7" stroke="#7c2d12" strokeWidth={0.75} />
            </g>

            {/* Delicate rising steam curls */}
            <path
              d="M 10.3 24.4 C 8.8 21.6 11.6 19.6 10.2 16.5"
              fill="none"
              stroke="#94a3b8"
              strokeWidth={1.05}
              strokeLinecap="round"
              strokeOpacity={0.85}
            />
            <path
              d="M 13.4 24 C 15.2 21 12.2 18.5 13.8 14.8"
              fill="none"
              stroke="#94a3b8"
              strokeWidth={1.05}
              strokeLinecap="round"
              strokeOpacity={0.75}
            />
            <path
              d="M 16.2 23.2 C 17.4 21.2 15.4 19.6 16.5 17.5"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={0.9}
              strokeLinecap="round"
            />
          </g>

          <text
            x={endX + 18}
            y={wallTopY + 34}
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
            x={endX + 18}
            y={wallTopY + 47}
            textAnchor="start"
            fontSize={8.5}
            fontFamily="Public Sans, sans-serif"
            fill="#64748b"
          >
            {isHygrothermalActive ? 'Exterior' : 'Exterior / No expuesta'}
          </text>

          {/* Exterior sun & cloud (Cara B) */}
          <g transform={`translate(${endX + 66}, ${Math.max(wallTopY + 114, wallTopY + wallHeight / 2 + 26)})`} aria-hidden="true">
            {/* Sun rays */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const sx = 14 + Math.cos(rad) * 14.5;
              const sy = -10 + Math.sin(rad) * 14.5;
              const ex = 14 + Math.cos(rad) * 20;
              const ey = -10 + Math.sin(rad) * 20;
              return (
                <line
                  key={deg}
                  x1={sx.toFixed(1)}
                  y1={sy.toFixed(1)}
                  x2={ex.toFixed(1)}
                  y2={ey.toFixed(1)}
                  stroke="#d97706"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Sun body */}
            <circle cx={14} cy={-10} r={11} fill="#fde68a" stroke="#d97706" strokeWidth={1.5} />
            {/* Cloud in foreground */}
            <path
              d="M -26 16 L 16 16 C 23 16 26 11 25 5 C 24 -1 18 -3 13 -1 C 12 -9 4 -14 -4 -11 C -10 -16 -21 -12 -22 -3 C -28 -2 -32 3 -31 9 C -30 13 -28 16 -26 16 Z"
              fill="#f8fafc"
              stroke="#475569"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <path
              d="M -22 12 L 14 12"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          </g>

          {/* Core & layers clipped cleanly to top & bottom zig-zag break lines */}
          {isFreeMode ? (
            <>
              <g clipPath="url(#wall-break-clip)">
                {freeLayers.length === 0 ? (
                  <rect
                    x={startX}
                    y={coreY}
                    width={totalWallPx}
                    height={coreH}
                    fill="#f8fafc"
                    stroke="#94a3b8"
                    strokeDasharray="4 3"
                    strokeWidth={1}
                  />
                ) : (
                  (() => {
                    let cursorX = startX;
                    return freeLayers.map((layer, idx) => {
                      const w = freeWidths[idx];
                      const x = cursorX;
                      cursorX += w;
                      if (w <= 0) return null;

                      if (layer.hatch === 'batting') {
                        return (
                          <g key={layer.id}>
                            {renderBattingInsulation(x, coreY, w, coreH, '#b45309', '#fffbeb')}
                            <rect
                              x={x}
                              y={coreY}
                              width={w}
                              height={coreH}
                              fill="none"
                              stroke="#d97706"
                              strokeWidth={0.85}
                            />
                          </g>
                        );
                      }

                      if (layer.hatch === 'concrete') {
                        const showRebar = w >= 36;
                        const rebarStart = 32;
                        const rebarEnd = wallHeight - 46;
                        const rebarCount = Math.max(3, Math.round((rebarEnd - rebarStart) / 49) + 1);
                        const rebarYs = Array.from({ length: rebarCount }, (_, i) =>
                          rebarStart + ((rebarEnd - rebarStart) * i) / Math.max(1, rebarCount - 1)
                        );
                        const inset = Math.min(12, Math.max(6, w * 0.16));
                        const rxLeft = x + inset;
                        const rxRight = x + w - inset;
                        return (
                          <g key={layer.id}>
                            <rect
                              x={x}
                              y={coreY}
                              width={w}
                              height={coreH}
                              fill="url(#hatch-concrete)"
                              stroke="#334155"
                              strokeWidth={1.1}
                            />
                            {showRebar && (
                              <>
                                {rebarYs.map((ry, j) => (
                                  <g key={`ftie-${j}`}>
                                    <line
                                      x1={rxLeft - 2}
                                      y1={wallTopY + ry}
                                      x2={rxRight + 2}
                                      y2={wallTopY + ry}
                                      stroke="#ffffff"
                                      strokeWidth={2.4}
                                      strokeOpacity={0.75}
                                      strokeLinecap="round"
                                    />
                                    <line
                                      x1={rxLeft - 2}
                                      y1={wallTopY + ry}
                                      x2={rxRight + 2}
                                      y2={wallTopY + ry}
                                      stroke="#334155"
                                      strokeWidth={1.15}
                                      strokeLinecap="round"
                                    />
                                  </g>
                                ))}
                                {[rxLeft, rxRight].map((rx, ri) => (
                                  <g key={ri}>
                                    <line
                                      x1={rx}
                                      y1={coreY}
                                      x2={rx}
                                      y2={coreY + coreH}
                                      stroke="#ffffff"
                                      strokeWidth={4}
                                      strokeOpacity={0.78}
                                    />
                                    <line
                                      x1={rx}
                                      y1={coreY}
                                      x2={rx}
                                      y2={coreY + coreH}
                                      stroke="#0f172a"
                                      strokeWidth={1.75}
                                    />
                                    {rebarYs.map((ry, j) => (
                                      <circle
                                        key={j}
                                        cx={rx}
                                        cy={wallTopY + ry}
                                        r={3.2}
                                        fill="#0f172a"
                                        stroke="#ffffff"
                                        strokeWidth={1.1}
                                      />
                                    ))}
                                  </g>
                                ))}
                              </>
                            )}
                          </g>
                        );
                      }

                      const renderCavityChildren = (cavLayer: FreeLayer, cx: number, cw: number) => {
                        const kids = cavLayer.children ?? [];
                        if (kids.length === 0) return null;
                        const innerPad = 1.5;
                        const availW = Math.max(0, cw - innerPad * 2);
                        const cavMm = Math.max(cavLayer.thicknessMm, 1);
                        let kidCursor = cx + innerPad;
                        return kids.map((kid) => {
                          const rawKidW = (Math.max(0, kid.thicknessMm) / cavMm) * availW;
                          const remainingPx = Math.max(0, cx + cw - innerPad - kidCursor);
                          const kidW = Math.min(rawKidW, remainingPx);
                          if (kidW <= 0.5) return null;
                          const kidX = kidCursor;
                          kidCursor += kidW;
                          if (kid.hatch === 'eps') {
                            return (
                              <rect
                                key={kid.id}
                                x={kidX}
                                y={coreY + 1}
                                width={kidW}
                                height={coreH - 2}
                                fill="url(#hatch-eps)"
                                stroke="#0284c7"
                                strokeWidth={0.65}
                                strokeOpacity={0.8}
                              />
                            );
                          }
                          return (
                            <g key={kid.id}>
                              {renderBattingInsulation(
                                kidX,
                                coreY + 1,
                                kidW,
                                coreH - 2,
                                '#b45309',
                                '#fffbeb'
                              )}
                              <rect
                                x={kidX}
                                y={coreY + 1}
                                width={kidW}
                                height={coreH - 2}
                                fill="none"
                                stroke="#d97706"
                                strokeWidth={0.6}
                                strokeOpacity={0.65}
                              />
                            </g>
                          );
                        });
                      };

                      if (layer.hatch === 'steel_stud' || layer.hatch === 'wood_stud') {
                        const studH = layer.hatch === 'steel_stud' ? 24 : 26;
                        const endOffset = wallHeight - 18 - studH;
                        const count = Math.max(2, Math.round((endOffset - 18) / 116) + 1);
                        const studYs = Array.from({ length: count }, (_, i) =>
                          wallTopY + 18 + ((endOffset - 18) * i) / Math.max(1, count - 1)
                        );
                        return (
                          <g key={layer.id}>
                            <rect
                              x={x}
                              y={coreY}
                              width={w}
                              height={coreH}
                              fill="#f8fafc"
                              stroke="#475569"
                              strokeWidth={1}
                            />
                            {renderCavityChildren(layer, x, w)}
                            {studYs.map((yPos, i) => (
                              <g key={i}>
                                {layer.hatch === 'steel_stud'
                                  ? renderStudC(x + 1, yPos, Math.max(8, w - 2), studH, false)
                                  : renderWoodStud(x + 1, yPos, Math.max(8, w - 2), studH)}
                              </g>
                            ))}
                          </g>
                        );
                      }

                      if (layer.hatch === 'air') {
                        const hasKids = (layer.children ?? []).length > 0;
                        return (
                          <g key={layer.id}>
                            <rect
                              x={x}
                              y={coreY}
                              width={w}
                              height={coreH}
                              fill="#f8fafc"
                              stroke="#94a3b8"
                              strokeWidth={0.9}
                            />
                            {hasKids ? (
                              renderCavityChildren(layer, x, w)
                            ) : (
                              <>
                                <line
                                  x1={x}
                                  y1={wallTopY}
                                  x2={x + w}
                                  y2={wallBottomY}
                                  stroke="#cbd5e1"
                                  strokeWidth={0.75}
                                  strokeDasharray="4 4"
                                />
                                <line
                                  x1={x + w}
                                  y1={wallTopY}
                                  x2={x}
                                  y2={wallBottomY}
                                  stroke="#cbd5e1"
                                  strokeWidth={0.75}
                                  strokeDasharray="4 4"
                                />
                              </>
                            )}
                          </g>
                        );
                      }

                      if (layer.hatch === 'quadro_40x25') {
                        const protrudeLeft = idx === 0 && freeLayers.length > 1;
                        const inset = 1.6;
                        const baseX = protrudeLeft ? x + w - inset : x + inset;
                        const tipX = protrudeLeft ? x + inset : x + w - inset;
                        const dir = protrudeLeft ? -1 : 1;
                        const ribW = Math.max(18, Math.min(40, w * (40 / 25) * 0.72));
                        const valleyW = ribW;
                        const pitch = ribW + valleyW;
                        const r = Math.min(2, w * 0.08, ribW * 0.12);

                        // Center vertically around wall midpoint so break lines cut cleanly
                        const midY = wallTopY + wallHeight / 2;
                        const firstStart = midY - Math.ceil((midY - (coreY - pitch)) / pitch) * pitch - ribW / 2;

                        const segs: string[] = [`M ${baseX.toFixed(1)} ${(firstStart - pitch).toFixed(1)}`];
                        const cavityRects: { rx: number; ry: number; rw: number; rh: number }[] = [];

                        for (let y0 = firstStart; y0 < coreY + coreH + pitch; y0 += pitch) {
                          const yRise = y0;
                          const yFall = y0 + ribW;
                          if (yFall < coreY - 6 || yRise > coreY + coreH + 6) continue;

                          // Straight valley leading to rib rise
                          segs.push(`L ${baseX.toFixed(1)} ${(yRise - r).toFixed(1)}`);
                          // Smooth bend outward
                          segs.push(
                            `Q ${baseX.toFixed(1)} ${yRise.toFixed(1)} ${(baseX + dir * r).toFixed(1)} ${yRise.toFixed(1)}`
                          );
                          // Horizontal rise to crest
                          segs.push(`L ${(tipX - dir * r).toFixed(1)} ${yRise.toFixed(1)}`);
                          // Smooth bend onto crest
                          segs.push(
                            `Q ${tipX.toFixed(1)} ${yRise.toFixed(1)} ${tipX.toFixed(1)} ${(yRise + r).toFixed(1)}`
                          );
                          // Vertical crest face
                          segs.push(`L ${tipX.toFixed(1)} ${(yFall - r).toFixed(1)}`);
                          // Smooth bend inward
                          segs.push(
                            `Q ${tipX.toFixed(1)} ${yFall.toFixed(1)} ${(tipX - dir * r).toFixed(1)} ${yFall.toFixed(1)}`
                          );
                          // Horizontal return to base
                          segs.push(`L ${(baseX + dir * r).toFixed(1)} ${yFall.toFixed(1)}`);
                          // Smooth bend back to valley
                          segs.push(
                            `Q ${baseX.toFixed(1)} ${yFall.toFixed(1)} ${baseX.toFixed(1)} ${(yFall + r).toFixed(1)}`
                          );

                          cavityRects.push({
                            rx: Math.min(baseX, tipX),
                            ry: yRise,
                            rw: Math.abs(tipX - baseX),
                            rh: ribW,
                          });
                        }
                        segs.push(`L ${baseX.toFixed(1)} ${(coreY + coreH + 4).toFixed(1)}`);
                        const pathD = segs.join(' ');

                        return (
                          <g key={layer.id}>
                            {/* Subtle air-chamber backdrop inside each rectangular rib */}
                            {cavityRects.map((c, ci) => (
                              <rect
                                key={ci}
                                x={c.rx}
                                y={c.ry}
                                width={c.rw}
                                height={c.rh}
                                fill="#f1f5f9"
                                fillOpacity={0.75}
                              />
                            ))}
                            {/* Clean white backing to keep steel sheet sharp over adjacent layers */}
                            <path
                              d={pathD}
                              fill="none"
                              stroke="#ffffff"
                              strokeWidth={3.4}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                            {/* Prepainted steel profile contour (QUADRO 40x25) */}
                            <path
                              d={pathD}
                              fill="none"
                              stroke="#1e293b"
                              strokeWidth={2.0}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                            {/* Fine metallic sheen highlight */}
                            <path
                              d={pathD}
                              fill="none"
                              stroke="#94a3b8"
                              strokeWidth={0.65}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      }

                      const hatchFillMap: Record<string, string> = {
                        gypsum: 'url(#hatch-gypsum)',
                        gypsum_rf: 'url(#hatch-gypsum-rf)',
                        gypsum_rh: 'url(#hatch-gypsum-rh)',
                        cement: 'url(#hatch-cement)',
                        silicate: 'url(#hatch-silicate)',
                        wood: 'url(#hatch-wood)',
                        ceramic: 'url(#hatch-ceramic)',
                        brick: 'url(#hatch-brick)',
                        eps: 'url(#hatch-eps)',
                        adhesive: 'url(#hatch-adhesive)',
                        metal: '#cbd5e1',
                      };
                      const effectiveHatch = getEffectiveFreeHatch(layer);
                      const fill = hatchFillMap[effectiveHatch] ?? '#e2e8f0';
                      const stroke = FREE_LAYER_HATCH_MAP[effectiveHatch]?.stroke ?? '#475569';
                      return (
                        <rect
                          key={layer.id}
                          x={x}
                          y={coreY}
                          width={w}
                          height={coreH}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={effectiveHatch === 'adhesive' ? 0.8 : 1}
                        />
                      );
                    });
                  })()
                )}
                {renderThermOverlayInWall()}
              </g>
              {renderThermAnnotations()}

              {/* Top callout leader lines for free layers (non-crossing orthogonal staircases, accurate material anchors, no C1/C2 prefix) */}
              {(() => {
                interface FreeCallout {
                  key: string;
                  anchorX: number;
                  anchorY: number;
                  label: string;
                  isChild: boolean;
                }
                const callouts: FreeCallout[] = [];
                let cursorX = startX;
                freeLayers.forEach((layer, idx) => {
                  const w = freeWidths[idx];
                  const lx = cursorX;
                  const centerLayerX = lx + w / 2;
                  cursorX += w;
                  const isCav = isCavityHatch(layer.hatch);
                  const kids = isCav ? layer.children ?? [] : [];
                  const kidRects = kids.length > 0 ? getCavityKidRects(layer, lx, w) : [];
                  const layerName = (
                    layer.name.trim() ||
                    FREE_LAYER_HATCH_MAP[layer.hatch]?.defaultName ||
                    'Material'
                  ).slice(0, 34);

                  // Place structure/layer anchor dot directly on the actual drawn material
                  let mainAnchorX = centerLayerX;
                  let mainAnchorY = wallTopY + 14;
                  if (layer.hatch === 'steel_stud') {
                    mainAnchorX = kids.length > 0 ? lx + Math.max(w - 2.3, w * 0.5) : centerLayerX;
                    mainAnchorY = kids.length > 0 ? wallTopY + 30 : wallTopY + 19.3;
                  } else if (layer.hatch === 'wood_stud') {
                    mainAnchorX = kids.length > 0 ? lx + Math.max(w - 3, w * 0.5) : centerLayerX;
                    mainAnchorY = wallTopY + 31;
                  } else if (layer.hatch === 'air') {
                    mainAnchorX = kids.length > 0 ? lx + Math.max(w - 1, w * 0.5) : centerLayerX;
                    mainAnchorY = kids.length > 0 ? wallTopY + 30 : wallTopY + 18;
                  } else if (layer.hatch === 'quadro_40x25') {
                    const protrudeLeft = idx === 0 && freeLayers.length > 1;
                    const inset = 1.6;
                    mainAnchorX = protrudeLeft ? lx + inset : lx + w - inset;
                    const ribW = Math.max(18, Math.min(40, w * (40 / 25) * 0.72));
                    const pitch = ribW * 2;
                    const midY = wallTopY + wallHeight / 2;
                    const firstStart = midY - Math.ceil((midY - (coreY - pitch)) / pitch) * pitch - ribW / 2;
                    let crestY = wallTopY + 24;
                    for (let y0 = firstStart; y0 < wallBottomY; y0 += pitch) {
                      const yc = y0 + ribW / 2;
                      if (yc >= wallTopY + 12 && yc <= wallBottomY - 12) {
                        crestY = yc;
                        break;
                      }
                    }
                    mainAnchorY = crestY;
                  }

                  callouts.push({
                    key: `fl-lbl-${layer.id}`,
                    anchorX: mainAnchorX,
                    anchorY: mainAnchorY,
                    label: `${layerName} · ${layer.thicknessMm} mm`,
                    isChild: false,
                  });

                  // Place each nested insulation dot inside the batting/EPS band above the first stud (wallTopY + 13)
                  kids.forEach((kid) => {
                    const matched = kidRects.find((r) => r.kid.id === kid.id);
                    const rawKidX = matched ? matched.x + matched.w / 2 : centerLayerX;
                    const kidAnchorX = Math.min(rawKidX, mainAnchorX - 5);
                    const kidName = (
                      kid.name.trim() ||
                      FREE_LAYER_HATCH_MAP[kid.hatch]?.defaultName ||
                      'Aislación'
                    ).slice(0, 34);
                    callouts.push({
                      key: `fl-lbl-${layer.id}-${kid.id}`,
                      anchorX: Math.max(lx + 2, kidAnchorX),
                      anchorY: wallTopY + 13,
                      label: `${kidName} · ${kid.thicknessMm} mm`,
                      isChild: true,
                    });
                  });
                });

                // Strict left-to-right sorting guarantees zero crossings when combined with staircase rows
                callouts.sort((a, b) => a.anchorX - b.anchorX || a.anchorY - b.anchorY);

                const leftCount = Math.ceil(callouts.length / 2);
                const rightCount = callouts.length - leftCount;
                const rowStep = 16;

                return callouts.map((c, ci) => {
                  const onLeft = ci < leftCount;
                  // Left side: innermost (highest ci) at top (row 0), outermost (ci = 0) at bottom
                  // Right side: innermost (ci = leftCount) at top (row 0), outermost (highest ci) at bottom
                  const row = onLeft ? leftCount - 1 - ci : ci - leftCount;
                  const maxRows = Math.max(leftCount, rightCount);
                  const topPad = maxRows <= 1 ? 26 : 18;
                  const labelY = topPad + row * rowStep;
                  const leaderEndX = onLeft ? startX - 20 : endX + 20;
                  const lineStroke = c.isChild ? '#d97706' : '#64748b';
                  const dotFill = c.isChild ? '#b45309' : '#0f172a';
                  const textFill = c.isChild ? '#b45309' : '#0f172a';
                  const polyPts = `${c.anchorX.toFixed(1)},${c.anchorY.toFixed(1)} ${c.anchorX.toFixed(1)},${(labelY - 3).toFixed(1)} ${leaderEndX.toFixed(1)},${(labelY - 3).toFixed(1)}`;
                  return (
                    <g key={c.key}>
                      {/* Subtle white halo keeps leader lines crisp over dark hatches */}
                      <polyline
                        points={polyPts}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={2.4}
                        strokeOpacity={0.85}
                        strokeLinejoin="round"
                      />
                      <polyline
                        points={polyPts}
                        fill="none"
                        stroke={lineStroke}
                        strokeWidth={0.85}
                        strokeLinejoin="round"
                      />
                      <circle
                        cx={c.anchorX}
                        cy={c.anchorY}
                        r={2.3}
                        fill={dotFill}
                        stroke="#ffffff"
                        strokeWidth={0.9}
                      />
                      <text
                        x={onLeft ? leaderEndX - 6 : leaderEndX + 6}
                        y={labelY}
                        textAnchor={onLeft ? 'end' : 'start'}
                        fontSize={9}
                        fontFamily="Public Sans, sans-serif"
                        fill={textFill}
                        fontWeight={500}
                      >
                        {c.label}
                      </text>
                    </g>
                  );
                });
              })()}

              {/* Empty state caption inside wall */}
              {freeLayers.length === 0 && (
                <text
                  x={startX + totalWallPx / 2}
                  y={wallTopY + wallHeight / 2}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontFamily="Public Sans, sans-serif"
                  fill="#64748b"
                >
                  Sin capas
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

              {/* Interactive drag-and-drop hit targets & visual overlays (excluded from SVG/PNG exports) */}
              {canDragInDiagram && (
                <g data-ui-only="true">
                  {/* Top-level layer drag zones */}
                  {freeLayerRects.map(({ layer, x, w }) => {
                    if (w <= 0) return null;
                    const isSource = svgDrag?.active && svgDrag.ref.id === layer.id;
                    const isHovered =
                      !svgDrag?.active &&
                      hoveredRef?.id === layer.id &&
                      hoveredRef.parentCavityId === null;
                    return (
                      <g key={`hit-${layer.id}`}>
                        <rect
                          x={x}
                          y={wallTopY}
                          width={w}
                          height={wallHeight}
                          fill={isSource ? '#ffffff' : 'transparent'}
                          fillOpacity={isSource ? 0.52 : 0}
                          stroke={isHovered ? '#2563eb' : 'none'}
                          strokeWidth={isHovered ? 1.5 : 0}
                          strokeDasharray={isHovered ? '4 3' : undefined}
                          className={svgDrag?.active ? 'cursor-grabbing' : 'cursor-grab'}
                          onPointerEnter={() =>
                            setHoveredRef({ id: layer.id, parentCavityId: null })
                          }
                          onPointerLeave={() =>
                            setHoveredRef((prev) =>
                              prev?.id === layer.id && prev.parentCavityId === null ? null : prev
                            )
                          }
                          onPointerDown={(e) =>
                            handleLayerPointerDown(e, { id: layer.id, parentCavityId: null })
                          }
                        />
                        {/* Nested insulation drag zones (middle band leaves top/bottom to grab cavity frame) */}
                        {isCavityHatch(layer.hatch) &&
                          getCavityKidRects(layer, x, w).map(({ kid, x: kidX, w: kidW }) => {
                            const kidTop = wallTopY + Math.min(26, wallHeight * 0.16);
                            const kidH = Math.max(20, wallHeight - Math.min(52, wallHeight * 0.32));
                            const isKidSource = svgDrag?.active && svgDrag.ref.id === kid.id;
                            const isKidHover =
                              !svgDrag?.active &&
                              hoveredRef?.id === kid.id &&
                              hoveredRef.parentCavityId === layer.id;
                            return (
                              <rect
                                key={`hit-kid-${kid.id}`}
                                x={kidX}
                                y={kidTop}
                                width={kidW}
                                height={kidH}
                                fill={isKidSource ? '#ffffff' : 'transparent'}
                                fillOpacity={isKidSource ? 0.58 : 0}
                                stroke={isKidHover ? '#d97706' : 'none'}
                                strokeWidth={isKidHover ? 1.6 : 0}
                                strokeDasharray={isKidHover ? '3 2' : undefined}
                                className={svgDrag?.active ? 'cursor-grabbing' : 'cursor-grab'}
                                onPointerEnter={() =>
                                  setHoveredRef({ id: kid.id, parentCavityId: layer.id })
                                }
                                onPointerLeave={() =>
                                  setHoveredRef((prev) =>
                                    prev?.id === kid.id && prev.parentCavityId === layer.id
                                      ? null
                                      : prev
                                  )
                                }
                                onPointerDown={(e) =>
                                  handleLayerPointerDown(e, {
                                    id: kid.id,
                                    parentCavityId: layer.id,
                                  })
                                }
                              />
                            );
                          })}
                      </g>
                    );
                  })}

                  {/* Active drop target feedback */}
                  {activeSvgDropTarget?.kind === 'slot' && (
                    <g pointerEvents="none">
                      <line
                        x1={activeSvgDropTarget.lineX}
                        y1={wallTopY - 10}
                        x2={activeSvgDropTarget.lineX}
                        y2={wallBottomY + 10}
                        stroke="#2563eb"
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={activeSvgDropTarget.lineX}
                        cy={wallTopY - 10}
                        r={3.5}
                        fill="#2563eb"
                      />
                      <circle
                        cx={activeSvgDropTarget.lineX}
                        cy={wallBottomY + 10}
                        r={3.5}
                        fill="#2563eb"
                      />
                    </g>
                  )}

                  {activeSvgDropTarget?.kind === 'cavity' && (() => {
                    const isValid = activeSvgDropTarget.check.status === 'valid';
                    const fillColor = isValid ? '#10b981' : '#ef4444';
                    const strokeColor = isValid ? '#059669' : '#dc2626';
                    const cx = activeSvgDropTarget.x + activeSvgDropTarget.w / 2;
                    const msg = activeSvgDropTarget.check.message;
                    const pillW = Math.min(260, Math.max(130, msg.length * 5.6 + 18));
                    const clampedCx = Math.max(pillW / 2 + 8, Math.min(vbWidth - pillW / 2 - 8, cx));
                    const pillY = wallTopY + wallHeight / 2 - 11;
                    return (
                      <g pointerEvents="none">
                        <rect
                          x={activeSvgDropTarget.x + 1}
                          y={wallTopY + 1}
                          width={Math.max(4, activeSvgDropTarget.w - 2)}
                          height={wallHeight - 2}
                          fill={fillColor}
                          fillOpacity={0.18}
                          stroke={strokeColor}
                          strokeWidth={2}
                          strokeDasharray="5 3"
                        />
                        <rect
                          x={clampedCx - pillW / 2}
                          y={pillY}
                          width={pillW}
                          height={22}
                          rx={4}
                          fill={isValid ? '#ecfdf5' : '#fef2f2'}
                          stroke={strokeColor}
                          strokeWidth={1.1}
                        />
                        <text
                          x={clampedCx}
                          y={pillY + 14}
                          textAnchor="middle"
                          fontSize={9.5}
                          fontFamily="Public Sans, sans-serif"
                          fontWeight={600}
                          fill={isValid ? '#065f46' : '#991b1b'}
                        >
                          {msg}
                        </text>
                      </g>
                    );
                  })()}

                  {/* Ghost strip following pointer while dragging */}
                  {svgDrag?.active && activeDraggedLayer && (() => {
                    const ghostW = Math.max(
                      16,
                      Math.min(120, freeLayerVisualWidth(activeDraggedLayer.thicknessMm, activeDraggedLayer.hatch))
                    );
                    const label = `${activeDraggedLayer.name.trim() || FREE_LAYER_HATCH_MAP[activeDraggedLayer.hatch]?.defaultName} · ${activeDraggedLayer.thicknessMm} mm`;
                    const badgeW = Math.min(200, Math.max(90, label.length * 5.6 + 16));
                    const gx = Math.max(4, Math.min(vbWidth - ghostW - 4, svgDrag.pointerX - ghostW / 2));
                    const bcx = Math.max(badgeW / 2 + 6, Math.min(vbWidth - badgeW / 2 - 6, svgDrag.pointerX));
                    return (
                      <g pointerEvents="none">
                        <rect
                          x={gx}
                          y={wallTopY}
                          width={ghostW}
                          height={wallHeight}
                          fill="#2563eb"
                          fillOpacity={0.14}
                          stroke="#2563eb"
                          strokeWidth={1.4}
                          strokeDasharray="4 3"
                        />
                        <rect
                          x={bcx - badgeW / 2}
                          y={Math.max(4, wallTopY - 26)}
                          width={badgeW}
                          height={18}
                          rx={3}
                          fill="#0f172a"
                          fillOpacity={0.92}
                        />
                        <text
                          x={bcx}
                          y={Math.max(16, wallTopY - 14)}
                          textAnchor="middle"
                          fontSize={9}
                          fontFamily="Public Sans, sans-serif"
                          fontWeight={600}
                          fill="#ffffff"
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })()}
                </g>
              )}

              {/* Per-layer partial cotas */}
              {(() => {
                let cursorX = startX;
                return freeLayers.map((layer, idx) => {
                  const w = freeWidths[idx];
                  const x1 = cursorX;
                  const x2 = cursorX + w;
                  cursorX = x2;
                  if (w <= 0) return null;
                  const mid = (x1 + x2) / 2;
                  const y = wallBottomY + 33;
                  const textOffset = w < 22 && idx % 2 === 1 ? 22 : 12.5;
                  return (
                    <g key={`fl-dim-${layer.id}`}>
                      <line x1={x1} y1={y - 4.5} x2={x1} y2={y + 4.5} stroke="#475569" strokeWidth={0.85} />
                      <line x1={x2} y1={y - 4.5} x2={x2} y2={y + 4.5} stroke="#475569" strokeWidth={0.85} />
                      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#475569" strokeWidth={0.85} />
                      <line x1={x1 - 2.5} y1={y + 2.5} x2={x1 + 2.5} y2={y - 2.5} stroke="#475569" strokeWidth={1} />
                      <line x1={x2 - 2.5} y1={y + 2.5} x2={x2 + 2.5} y2={y - 2.5} stroke="#475569" strokeWidth={1} />
                      <text
                        x={mid}
                        y={y + textOffset}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={500}
                        fill="#334155"
                      >
                        {layer.thicknessMm}
                      </text>
                    </g>
                  );
                });
              })()}

              {/* Overall total dimension (black) */}
              {renderDimSegment(
                startX,
                endX,
                wallBottomY + 64,
                `e total = ${totalMm} mm`,
                true
              )}
            </>
          ) : (
            <>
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

              {/* Composite THERM overlay for catalog mode */}
              {hasThermImage && (
                <g clipPath="url(#wall-break-clip)">
                  {renderThermOverlayInWall()}
                </g>
              )}
              {renderThermAnnotations()}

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
              {faceATotalPx > 0 && renderDimSegment(startX, coreStartX, wallBottomY + 37, `${faceAMm}`)}
              {renderDimSegment(coreStartX, faceBStartX, wallBottomY + 37, `${coreEffectiveMm}`)}
              {faceBTotalPx > 0 && renderDimSegment(faceBStartX, eifsStartX, wallBottomY + 37, `${faceBMm}`)}
              {eifsMm > 0 && renderDimSegment(eifsStartX, endX, wallBottomY + 37, `${eifsMm + 5}`)}

              {/* Overall total dimension (black) */}
              {renderDimSegment(
                startX,
                endX,
                wallBottomY + 60,
                `e total = ${totalMm} mm`,
                true
              )}
            </>
          )}
          </>
          )}
        </svg>
      </div>
    </div>
  );
}
