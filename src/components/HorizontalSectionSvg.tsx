import type { ReactNode } from 'react';
import type {
  AssemblySpec,
  BoardLayer,
  FreeLayer,
  FreeLayerHatch,
} from '../types/assembly';
import {
  BOARD_MAP,
  CORE_MAP,
  FREE_LAYER_HATCH_MAP,
  INSULATION_MAP,
  computeTotalThicknessMm,
  getEffectiveSpacingCm,
  isCavityHatch,
} from '../data/catalogOptions';
import {
  ExteriorSunCloud,
  InteriorCoffeePerson,
  NoisyDrumSet,
} from './EnvironmentIllustrations';
import { resolveSurfaceResistances } from '../data/hygrothermal';
import {
  STEEL_HAT_PROFILES,
  buildHorizontalHatPath,
  isSteelHatHatch,
} from '../utils/steelHatProfiles';

function getBoardHatchStyle(hatchKey: string): { fill: string; stroke: string } {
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

function getFreeHatchStyle(hatch: FreeLayerHatch): { fill: string; stroke: string } {
  switch (hatch) {
    case 'gypsum':
      return { fill: 'url(#hatch-gypsum)', stroke: '#64748b' };
    case 'gypsum_rf':
      return { fill: 'url(#hatch-gypsum-rf)', stroke: '#b45309' };
    case 'gypsum_rh':
      return { fill: 'url(#hatch-gypsum-rh)', stroke: '#0f766e' };
    case 'cement':
      return { fill: 'url(#hatch-cement)', stroke: '#475569' };
    case 'silicate':
      return { fill: 'url(#hatch-silicate)', stroke: '#334155' };
    case 'wood':
      return { fill: 'url(#hatch-wood)', stroke: '#92400e' };
    case 'ceramic':
      return { fill: 'url(#hatch-ceramic)', stroke: '#475569' };
    case 'concrete':
      return { fill: 'url(#hatch-concrete)', stroke: '#334155' };
    case 'brick':
      return { fill: 'url(#hatch-brick)', stroke: '#9a3412' };
    case 'batting':
      return { fill: 'url(#hatch-wool)', stroke: '#d97706' };
    case 'eps':
      return { fill: 'url(#hatch-eps)', stroke: '#0284c7' };
    case 'steel_stud':
    case 'steel_r35':
    case 'steel_r40':
      return { fill: '#f8fafc', stroke: '#475569' };
    case 'wood_stud':
      return { fill: '#fefce8', stroke: '#92400e' };
    case 'air':
      return { fill: '#f8fafc', stroke: '#94a3b8' };
    case 'metal':
      return { fill: '#cbd5e1', stroke: '#334155' };
    case 'quadro_40x25':
      return { fill: '#e2e8f0', stroke: '#334155' };
    case 'adhesive':
      return { fill: 'url(#hatch-adhesive)', stroke: '#92400e' };
    default:
      return { fill: '#e2e8f0', stroke: '#64748b' };
  }
}

function boardVisualHeight(thicknessMm: number): number {
  return Math.max(10, Math.min(26, thicknessMm * 1.15));
}

function coreVisualHeight(
  coreType: AssemblySpec['coreType'],
  coreDepthMm: number,
  studConfig: AssemblySpec['studConfig']
): number {
  if (coreType === 'sin_nucleo') return 22;
  const effectiveMm =
    (coreType === 'acero' || coreType === 'madera') && studConfig === 'doble'
      ? coreDepthMm * 2 + 12
      : (coreType === 'acero' || coreType === 'madera') && studConfig === 'zigzag'
      ? coreDepthMm * 1.35
      : coreDepthMm;
  return Math.max(54, Math.min(138, effectiveMm * 0.78));
}

function freeLayerVisualHeight(layer: FreeLayer): number {
  const t = Math.max(0, Number(layer.thicknessMm) || 0);
  if (t <= 0) return 0;
  if (layer.hatch === 'steel_r35') {
    return Math.max(40, Math.min(130, t * 1.15));
  }
  if (layer.hatch === 'steel_r40') {
    return Math.max(24, Math.min(130, t * 1.28));
  }
  if (isCavityHatch(layer.hatch)) {
    return Math.max(38, Math.min(130, t * 0.85));
  }
  if (layer.hatch === 'concrete' || layer.hatch === 'brick') {
    return Math.max(50, Math.min(135, t * 0.78));
  }
  if (layer.hatch === 'batting' || layer.hatch === 'eps') {
    return Math.max(20, Math.min(115, t * 0.9));
  }
  if (layer.hatch === 'quadro_40x25') return 24;
  return Math.max(8, Math.min(34, t * 1.15));
}

/** Smooth horizontal batting loops filling a rectangle from x..x+w, y..y+h */
function renderHorizontalBatting(
  x: number,
  y: number,
  w: number,
  h: number,
  keyPrefix: string
): ReactNode {
  if (w < 6 || h < 8) return null;
  const pitch = Math.max(9, Math.min(18, h * 0.34));
  const ampY = Math.max(3, (h - 4) / 2);
  const midY = y + h / 2;
  const padX = Math.max(2, pitch * 0.25);
  const loops = Math.max(1, Math.floor(w / pitch));
  const step = w / loops;
  let d = `M ${x} ${midY}`;
  for (let i = 0; i < loops; i++) {
    const x0 = x + i * step;
    const xMid = x0 + step * 0.5;
    const x1 = x0 + step;
    const yTop = midY - ampY;
    const yBot = midY + ampY;
    d += ` C ${x0 + padX} ${yTop}, ${xMid - padX * 0.3} ${yTop}, ${xMid} ${midY}`;
    d += ` C ${xMid + padX * 0.3} ${yBot}, ${x1 - padX} ${yBot}, ${x1} ${midY}`;
  }
  return (
    <g key={keyPrefix}>
      <rect x={x} y={y} width={w} height={h} fill="#fffbeb" />
      <path
        d={d}
        fill="none"
        stroke="#b45309"
        strokeWidth={1.05}
        strokeOpacity={0.78}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Steel C-joist drawn vertically in cross-section inside a horizontal floor/roof cavity */
function renderVerticalSteelC(
  cx: number,
  y: number,
  h: number,
  w: number,
  key: string
): ReactNode {
  const flange = Math.max(5, Math.min(10, w * 0.45));
  const lip = Math.max(2.5, Math.min(4.5, h * 0.1));
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const d = [
    `M ${x0 + flange} ${y + lip}`,
    `L ${x0 + flange} ${y}`,
    `L ${x0} ${y}`,
    `L ${x0} ${y + h}`,
    `L ${x0 + flange} ${y + h}`,
    `L ${x0 + flange} ${y + h - lip}`,
  ].join(' ');
  const webX = x0 + 0.8;
  return (
    <g key={key}>
      <rect x={x0} y={y} width={Math.min(2.2, w * 0.16)} height={h} fill="#cbd5e1" />
      <path
        d={d}
        fill="none"
        stroke="#334155"
        strokeWidth={1.55}
        strokeLinejoin="miter"
        strokeLinecap="square"
      />
      <line
        x1={webX}
        y1={y + 1}
        x2={webX}
        y2={y + h - 1}
        stroke="#64748b"
        strokeWidth={0.5}
      />
      {/* subtle right edge for C-channel volume */}
      <line
        x1={x1 - (w - flange)}
        y1={y}
        x2={x1 - (w - flange)}
        y2={y + lip}
        stroke="#334155"
        strokeWidth={0.4}
        strokeOpacity={0.3}
      />
    </g>
  );
}

/** Timber joist in cross-section with classic diagonal X */
function renderWoodJoist(
  cx: number,
  y: number,
  h: number,
  w: number,
  key: string
): ReactNode {
  const x0 = cx - w / 2;
  return (
    <g key={key}>
      <rect
        x={x0}
        y={y}
        width={w}
        height={h}
        fill="url(#hatch-wood)"
        stroke="#78350f"
        strokeWidth={1.25}
      />
      <line x1={x0} y1={y} x2={x0 + w} y2={y + h} stroke="#92400e" strokeWidth={0.75} strokeOpacity={0.75} />
      <line x1={x0 + w} y1={y} x2={x0} y2={y + h} stroke="#92400e" strokeWidth={0.75} strokeOpacity={0.75} />
    </g>
  );
}

function buildVerticalBreakPath(x: number, yTop: number, yBot: number, dir: -1 | 1): string {
  const midY = (yTop + yBot) / 2;
  const jag = 10 * dir;
  const ext = 10;
  return [
    `${x},${yTop - ext}`,
    `${x},${midY - 11}`,
    `${x + jag},${midY - 4}`,
    `${x - jag * 0.7},${midY + 4}`,
    `${x},${midY + 11}`,
    `${x},${yBot + ext}`,
  ].join(' ');
}

function renderVerticalDim(
  y1: number,
  y2: number,
  x: number,
  label: string,
  isTotal = false,
  key?: string
): ReactNode {
  if (Math.abs(y2 - y1) < 2) return null;
  const midY = (y1 + y2) / 2;
  const stroke = isTotal ? '#0f172a' : '#475569';
  const sw = isTotal ? 1.25 : 0.85;
  const tick = 3.2;
  return (
    <g key={key}>
      <line x1={x - 5} y1={y1} x2={x + 5} y2={y1} stroke={stroke} strokeWidth={sw} />
      <line x1={x - 5} y1={y2} x2={x + 5} y2={y2} stroke={stroke} strokeWidth={sw} />
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={stroke} strokeWidth={sw} />
      <line x1={x - tick} y1={y1 + tick} x2={x + tick} y2={y1 - tick} stroke={stroke} strokeWidth={sw + 0.25} />
      <line x1={x - tick} y1={y2 + tick} x2={x + tick} y2={y2 - tick} stroke={stroke} strokeWidth={sw + 0.25} />
      <text
        x={x + 9}
        y={midY + 3.2}
        textAnchor="start"
        fontSize={isTotal ? 9.5 : 8.5}
        fontFamily="IBM Plex Mono, monospace"
        fontWeight={isTotal ? 700 : 500}
        fill={isTotal ? '#0f172a' : '#334155'}
      >
        {label}
      </text>
    </g>
  );
}

interface CalloutItem {
  id: string;
  anchorY: number;
  label: string;
  sub?: string;
  color: string;
}

function layoutCallouts(items: CalloutItem[], minY: number, maxY: number, minGap = 20): {
  item: CalloutItem;
  labelY: number;
}[] {
  const sorted = [...items].sort((a, b) => a.anchorY - b.anchorY);
  const placed: { item: CalloutItem; labelY: number }[] = sorted.map((item) => ({
    item,
    labelY: item.anchorY,
  }));
  // Forward pass
  for (let i = 0; i < placed.length; i++) {
    if (i === 0) {
      placed[i].labelY = Math.max(minY, placed[i].labelY);
    } else if (placed[i].labelY - placed[i - 1].labelY < minGap) {
      placed[i].labelY = placed[i - 1].labelY + minGap;
    }
  }
  // Backward pass to keep within maxY
  for (let i = placed.length - 1; i >= 0; i--) {
    if (i === placed.length - 1 && placed[i].labelY > maxY) {
      placed[i].labelY = maxY;
    } else if (i < placed.length - 1 && placed[i + 1].labelY - placed[i].labelY < minGap) {
      placed[i].labelY = placed[i + 1].labelY - minGap;
    }
  }
  // Clamp again if very dense
  if (placed.length > 0 && placed[0].labelY < minY) {
    const shift = minY - placed[0].labelY;
    placed.forEach((p) => {
      p.labelY += shift;
    });
  }
  return placed;
}

export interface HorizontalElevationMetrics {
  vbWidth: number;
  vbHeight: number;
  elemX: number;
  elemW: number;
  topY: number;
  totalH: number;
  eifsMm: number;
  eifsFinishH: number;
  eifsEpsH: number;
  faceAHeights: number[];
  coreH: number;
  faceBHeights: number[];
  freeHeights: number[];
  freeLayers: FreeLayer[];
}

export function isHorizontalFreeStackReversed(spec: AssemblySpec): boolean {
  if (spec.mode !== 'libres') return false;
  const { heatFlow } = resolveSurfaceResistances(spec);
  return heatFlow === 'ascendente';
}

export function computeHorizontalElevationMetrics(
  spec: AssemblySpec,
  spanScale = 1,
  isBetweenUnits = false
): HorizontalElevationMetrics {
  const isFree = spec.mode === 'libres';
  const surfaceRes = resolveSurfaceResistances(spec);
  const isBothRsi = isFree && surfaceRes.adjacentBoundary === 'interior';
  const showTopPerson = isFree && (isBothRsi || surfaceRes.heatFlow === 'descendente');
  const showBotCloud = isFree && !isBothRsi && surfaceRes.heatFlow === 'descendente';
  const rawFreeLayers = isFree ? spec.freeLayers ?? [] : [];
  const freeLayers = isHorizontalFreeStackReversed(spec)
    ? [...rawFreeLayers].reverse()
    : rawFreeLayers;
  const freeHeights = freeLayers.map((l) => freeLayerVisualHeight(l));

  const eifsMm = !isFree && spec.eifsThicknessMm ? spec.eifsThicknessMm : 0;
  const eifsFinishH = eifsMm > 0 ? 6 : 0;
  const eifsEpsH = eifsMm > 0 ? Math.max(18, Math.min(44, eifsMm * 0.85)) : 0;
  const faceAHeights = isFree ? [] : spec.faceABoards.map((b) => boardVisualHeight(b.thicknessMm));
  const faceBHeights = isFree ? [] : spec.faceBBoards.map((b) => boardVisualHeight(b.thicknessMm));
  const coreH = isFree ? 0 : coreVisualHeight(spec.coreType, spec.coreDepthMm, spec.studConfig);

  const stackH = isFree
    ? Math.max(44, freeHeights.reduce((s, h) => s + h, 0))
    : eifsFinishH +
      eifsEpsH +
      faceAHeights.reduce((s, h) => s + h, 0) +
      coreH +
      faceBHeights.reduce((s, h) => s + h, 0);

  const elemW = Math.round(300 * Math.max(1, Math.min(1.6, spanScale)));
  const leftMargin = 225;
  const rightMargin = 195;
  const vbWidth = leftMargin + elemW + rightMargin;
  const showDrumOnTop = !isBothRsi && !showTopPerson && isBetweenUnits && spec.category !== 'techumbre';
  const topPad = showDrumOnTop || showTopPerson ? 132 : 112;
  const bottomPad = showBotCloud ? 112 : 140;
  const elemX = leftMargin;
  const topY = topPad;

  // Estimate extra vertical room if many layers have callouts
  const calloutCount = isFree
    ? freeLayers.filter((l) => l.thicknessMm > 0).length
    : (eifsMm > 0 ? 1 : 0) + spec.faceABoards.length + 1 + spec.faceBBoards.length + (spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0 ? 1 : 0);
  const minForCallouts = Math.max(120, calloutCount * 22);
  const effectiveStackPad = Math.max(0, (minForCallouts - stackH) / 2);

  return {
    vbWidth,
    vbHeight: Math.round(topPad + stackH + bottomPad + effectiveStackPad * 1.4),
    elemX,
    elemW,
    topY: Math.round(topY + effectiveStackPad * 0.6),
    totalH: stackH,
    eifsMm,
    eifsFinishH,
    eifsEpsH,
    faceAHeights,
    coreH,
    faceBHeights,
    freeHeights,
    freeLayers,
  };
}

interface HorizontalElevationContentProps {
  spec: AssemblySpec;
  metrics: HorizontalElevationMetrics;
  isBetweenUnits?: boolean;
  isDivisorioUnits?: boolean;
  thermOverlaySlot?: ReactNode;
}

export function HorizontalElevationContent({
  spec,
  metrics,
  isBetweenUnits = false,
  isDivisorioUnits = false,
}: HorizontalElevationContentProps) {
  const {
    vbWidth,
    vbHeight,
    elemX,
    elemW,
    topY,
    totalH,
    eifsMm,
    eifsFinishH,
    eifsEpsH,
    faceAHeights,
    coreH,
    faceBHeights,
    freeHeights,
    freeLayers,
  } = metrics;

  const isFree = spec.mode === 'libres';
  const surfaceRes = resolveSurfaceResistances(spec);
  const isBothRsi = isFree && surfaceRes.adjacentBoundary === 'interior';
  const isDescendenteFree = isFree && !isBothRsi && surfaceRes.heatFlow === 'descendente';
  const showTopPerson = isFree && (isBothRsi || isDescendenteFree);
  const showBotCloud = isDescendenteFree;
  const rsiLabel = `Rsi ${surfaceRes.rsi.toFixed(2).replace('.', ',')}`;
  const rseLabel = `Rse ${surfaceRes.rse.toFixed(2).replace('.', ',')}`;
  const isTechumbre = spec.category === 'techumbre';
  const isCielo = spec.category === 'cielo';
  const isLosa = spec.category === 'losa';
  const showDrumOnTop = !isBothRsi && !showTopPerson && isBetweenUnits && !isTechumbre;
  const elemEndX = elemX + elemW;
  const bottomY = topY + totalH;
  const totalMm = computeTotalThicknessMm(spec);
  const coreOpt = CORE_MAP[spec.coreType];
  const insOpt = INSULATION_MAP[spec.insulationType];

  const topEnvLabel = isBothRsi
    ? `INTERIOR · ${rsiLabel}`
    : isDescendenteFree
    ? `INTERIOR · ${rsiLabel}`
    : showDrumOnTop
    ? 'INTERIOR / EXPUESTA · CARA A'
    : isFree
    ? `EXTERIOR · ${rseLabel}`
    : isTechumbre
    ? 'EXTERIOR'
    : isCielo
    ? 'ENTRETECHO / SUPERIOR'
    : isLosa
    ? 'PISO SUPERIOR / CARA A'
    : 'SUPERIOR · CARA A';
  const topEnvSub = isBothRsi
    ? 'Recinto interior superior (Cara B)'
    : isDescendenteFree
    ? 'Recinto interior superior (Cara A)'
    : showDrumOnTop
    ? isDivisorioUnits
      ? 'Entre unidades de vivienda (arriba)'
      : 'Recinto habitable superior'
    : isFree
    ? 'Intemperie / exterior (Cara B)'
    : isTechumbre
    ? 'Intemperie / cubierta (arriba)'
    : isCielo
    ? 'Lado superior / estructura'
    : 'Tránsito / losa superior';

  const botEnvLabel = isBothRsi
    ? `INTERIOR · ${rsiLabel}`
    : isDescendenteFree
    ? `EXTERIOR · ${rseLabel}`
    : showDrumOnTop
    ? 'INTERIOR / EXPUESTA · CARA B'
    : isFree
    ? `INTERIOR · ${rsiLabel}`
    : isTechumbre
    ? 'INTERIOR'
    : isCielo
    ? 'INTERIOR / CIELO'
    : 'INFERIOR · CIELO';
  const botEnvSub = isBothRsi
    ? 'Recinto interior inferior (Cara A)'
    : isDescendenteFree
    ? 'Exterior / espacio ventilado (Cara B)'
    : showDrumOnTop
    ? isDivisorioUnits
      ? 'Entre unidades de vivienda (abajo)'
      : 'Recinto habitable (abajo)'
    : isFree
    ? 'Recinto interior (Cara A)'
    : isTechumbre
    ? 'Recinto interior (abajo)'
    : isCielo
    ? 'Recinto habitable (abajo)'
    : 'Cara B / cielo inferior';

  const leftBreakPts = buildVerticalBreakPath(elemX, topY, bottomY, -1);
  const rightBreakPts = buildVerticalBreakPath(elemEndX, topY, bottomY, 1);

  const renderHorizontalCore = (coreY: number) => {
    const { coreType, studConfig, insulationType, insulationThicknessMm, doubleInsulation } = spec;
    const hasIns = insulationType !== 'ninguna' && insulationThicknessMm > 0;
    const isEps = insulationType === 'eps' || insulationType === 'pir';
    const joistW = coreType === 'madera' ? 16 : 14;
    const spacingCount =
      spec.spacingCm === 20
        ? 5
        : spec.spacingCm === 30
        ? 4
        : spec.spacingCm === 40
        ? 3
        : 2;

    const renderInsulationFill = (iy: number, ih: number, keyPrefix: string) => {
      if (!hasIns) {
        return <rect x={elemX} y={iy} width={elemW} height={ih} fill="#f8fafc" />;
      }
      if (isEps) {
        return (
          <rect
            x={elemX}
            y={iy}
            width={elemW}
            height={ih}
            fill="url(#hatch-eps)"
            stroke="#0284c7"
            strokeWidth={0.6}
          />
        );
      }
      return renderHorizontalBatting(elemX, iy, elemW, ih, keyPrefix);
    };

    const drawJoistRow = (rowY: number, rowH: number, rowKey: string, stagger = false) => {
      const nodes: ReactNode[] = [];
      const pad = 28;
      const usableW = Math.max(80, elemW - pad * 2);
      const count = Math.max(2, spacingCount);
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0.5 : i / (count - 1);
        const offset = stagger ? usableW * 0.14 : 0;
        const cx = elemX + pad + frac * usableW + offset;
        if (cx < elemX + 12 || cx > elemEndX - 12) continue;
        if (coreType === 'madera') {
          nodes.push(renderWoodJoist(cx, rowY, rowH, joistW, `${rowKey}-w-${i}`));
        } else {
          nodes.push(renderVerticalSteelC(cx, rowY, rowH, joistW, `${rowKey}-s-${i}`));
        }
      }
      return nodes;
    };

    if (coreType === 'hormigon') {
      const rebarYs = [coreY + 11, coreY + coreH - 11];
      const dotCount = Math.max(5, Math.floor(elemW / 44));
      return (
        <g>
          <rect
            x={elemX}
            y={coreY}
            width={elemW}
            height={coreH}
            fill="url(#hatch-concrete)"
            stroke="#334155"
            strokeWidth={1.1}
          />
          {rebarYs.map((ry, idx) => (
            <g key={`rb-${idx}`}>
              <line
                x1={elemX + 6}
                y1={ry}
                x2={elemEndX - 6}
                y2={ry}
                stroke="#1e293b"
                strokeWidth={1.4}
              />
              {Array.from({ length: dotCount }).map((_, di) => {
                const rx = elemX + 24 + (di * (elemW - 48)) / Math.max(1, dotCount - 1);
                return (
                  <circle
                    key={`rbd-${idx}-${di}`}
                    cx={rx}
                    cy={ry + (idx === 0 ? 3.5 : -3.5)}
                    r={2.1}
                    fill="#0f172a"
                  />
                );
              })}
            </g>
          ))}
        </g>
      );
    }

    if (coreType === 'albanileria') {
      return (
        <rect
          x={elemX}
          y={coreY}
          width={elemW}
          height={coreH}
          fill="url(#hatch-brick)"
          stroke="#9a3412"
          strokeWidth={1.1}
        />
      );
    }

    if (coreType === 'bloque_hormigon') {
      const cells = 4;
      const cellW = (elemW - 36) / cells;
      return (
        <g>
          <rect
            x={elemX}
            y={coreY}
            width={elemW}
            height={coreH}
            fill="#e2e8f0"
            stroke="#334155"
            strokeWidth={1.1}
          />
          {Array.from({ length: cells }).map((_, i) => (
            <rect
              key={`blk-${i}`}
              x={elemX + 18 + i * cellW + 5}
              y={coreY + 12}
              width={Math.max(10, cellW - 10)}
              height={Math.max(12, coreH - 24)}
              rx={2}
              fill="#f8fafc"
              stroke="#475569"
              strokeWidth={0.9}
            />
          ))}
        </g>
      );
    }

    if (coreType === 'icf') {
      const epsH = Math.max(14, coreH * 0.26);
      const concH = Math.max(16, coreH - epsH * 2);
      return (
        <g>
          <rect x={elemX} y={coreY} width={elemW} height={epsH} fill="url(#hatch-eps)" stroke="#0284c7" strokeWidth={0.9} />
          <rect x={elemX} y={coreY + epsH} width={elemW} height={concH} fill="url(#hatch-concrete)" stroke="#334155" strokeWidth={1} />
          <rect x={elemX} y={coreY + epsH + concH} width={elemW} height={epsH} fill="url(#hatch-eps)" stroke="#0284c7" strokeWidth={0.9} />
        </g>
      );
    }

    if (coreType === 'panel_sip' || coreType === 'panel_eps') {
      const isWool = insulationType === 'lana_roca' || insulationType === 'lana_mineral';
      return (
        <g>
          {isWool ? (
            renderHorizontalBatting(elemX, coreY, elemW, coreH, 'sip-wool')
          ) : (
            <rect
              x={elemX}
              y={coreY}
              width={elemW}
              height={coreH}
              fill="url(#hatch-eps)"
              stroke="#0284c7"
              strokeWidth={1}
            />
          )}
          {coreType === 'panel_eps' && (
            <>
              <line x1={elemX} y1={coreY + 8} x2={elemEndX} y2={coreY + 8} stroke="#475569" strokeWidth={0.8} strokeDasharray="5 3" />
              <line x1={elemX} y1={coreY + coreH - 8} x2={elemEndX} y2={coreY + coreH - 8} stroke="#475569" strokeWidth={0.8} strokeDasharray="5 3" />
            </>
          )}
        </g>
      );
    }

    if (coreType === 'sin_nucleo') {
      return (
        <rect
          x={elemX}
          y={coreY}
          width={elemW}
          height={coreH}
          fill="#f1f5f9"
          stroke="#94a3b8"
          strokeWidth={0.8}
          strokeDasharray="4 2"
        />
      );
    }

    // Framed horizontal element (madera / acero joists)
    if (studConfig === 'doble') {
      const gap = 8;
      const rowH = (coreH - gap) / 2;
      return (
        <g>
          <rect x={elemX} y={coreY} width={elemW} height={coreH} fill="#f8fafc" stroke="#334155" strokeWidth={1} />
          {renderInsulationFill(coreY, rowH, 'ins-top')}
          {drawJoistRow(coreY, rowH, 'row-top', false)}
          <rect x={elemX} y={coreY + rowH} width={elemW} height={gap} fill="#f1f5f9" />
          <line x1={elemX} y1={coreY + rowH} x2={elemEndX} y2={coreY + rowH} stroke="#94a3b8" strokeWidth={0.5} strokeDasharray="3 3" />
          <line x1={elemX} y1={coreY + rowH + gap} x2={elemEndX} y2={coreY + rowH + gap} stroke="#94a3b8" strokeWidth={0.5} strokeDasharray="3 3" />
          {doubleInsulation && renderInsulationFill(coreY + rowH + gap, rowH, 'ins-bot')}
          {drawJoistRow(coreY + rowH + gap, rowH, 'row-bot', false)}
          <rect x={elemX} y={coreY} width={elemW} height={coreH} fill="none" stroke="#334155" strokeWidth={1} />
        </g>
      );
    }

    if (studConfig === 'zigzag' || studConfig === 'trebolillo') {
      const rowH = Math.max(24, coreH * 0.62);
      return (
        <g>
          {renderInsulationFill(coreY, coreH, 'ins-zig')}
          {drawJoistRow(coreY, rowH, 'zig-top', false)}
          {drawJoistRow(coreY + coreH - rowH, rowH, 'zig-bot', true)}
          <rect x={elemX} y={coreY} width={elemW} height={coreH} fill="none" stroke="#334155" strokeWidth={1} />
        </g>
      );
    }

    // Simple framing
    return (
      <g>
        {renderInsulationFill(coreY, coreH, 'ins-simple')}
        {drawJoistRow(coreY, coreH, 'simple', false)}
        <rect x={elemX} y={coreY} width={elemW} height={coreH} fill="none" stroke="#334155" strokeWidth={1.05} />
      </g>
    );
  };

  // Build callouts & render stacks
  const callouts: CalloutItem[] = [];
  const layerRects: ReactNode[] = [];
  const dimSegments: ReactNode[] = [];

  if (isFree) {
    let curY = topY;
    freeLayers.forEach((layer, idx) => {
      const h = freeHeights[idx];
      if (h <= 0) return;
      const y0 = curY;
      const y1 = curY + h;
      const midY = (y0 + y1) / 2;
      const style = getFreeHatchStyle(layer.hatch);
      const children = layer.children ?? [];

      if (layer.hatch === 'steel_stud' || layer.hatch === 'wood_stud' || isSteelHatHatch(layer.hatch)) {
        const isWood = layer.hatch === 'wood_stud';
        const isHat = isSteelHatHatch(layer.hatch);
        const usedMm = children.reduce((s, c) => s + Math.max(0, Number(c.thicknessMm) || 0), 0);
        const childH = (c: FreeLayer) =>
          layer.thicknessMm > 0
            ? Math.max(6, (c.thicknessMm / layer.thicknessMm) * h)
            : 0;
        let cy = y0;
        const spacingCm = getEffectiveSpacingCm(layer);
        const clipId = `hfl-clip-${layer.id}`;
        const renderProfiles = () => {
          if (isHat) {
            const profKind = layer.hatch as 'steel_r35' | 'steel_r40';
            const profSpec = STEEL_HAT_PROFILES[profKind];
            const depthPx = Math.max(10, h - 1);
            const profW = profSpec.widthMm * (depthPx / profSpec.heightMm);
            const targetPitch =
              spacingCm <= 20
                ? elemW * 0.27
                : spacingCm <= 30
                ? elemW * 0.30
                : spacingCm <= 40
                ? elemW * 0.34
                : elemW * 0.56;
            const minGap =
              spacingCm <= 20 ? 12 : spacingCm <= 30 ? 20 : spacingCm <= 40 ? 30 : 64;
            const pitch = Math.max(profW + minGap, targetPitch);
            const desired = spacingCm <= 40 ? 3 : 2;
            const maxVisible = Math.max(1, Math.floor((elemW + minGap) / pitch));
            const count = Math.max(1, Math.min(desired, maxVisible));
            const midX = elemX + elemW / 2;
            const cxs = Array.from(
              { length: count },
              (_, ji) => midX + (ji - (count - 1) / 2) * pitch
            );
            return (
              <g clipPath={`url(#${clipId})`}>
                {cxs.map((cx, ji) => {
                  const geom = buildHorizontalHatPath(profKind, cx, y0 + 0.5, depthPx, false);
                  return (
                    <path
                      key={`hflj-${layer.id}-${ji}`}
                      d={geom.d}
                      fill="#64748b"
                      stroke="#1e293b"
                      strokeWidth={0.45}
                      strokeLinejoin="miter"
                    />
                  );
                })}
              </g>
            );
          }
          const count =
            spacingCm <= 20 ? 5 : spacingCm <= 30 ? 4 : spacingCm <= 40 ? 3 : 2;
          const pad = 28;
          const usableW = Math.max(80, elemW - pad * 2);
          return Array.from({ length: count }, (_, ji) => {
            const frac = ji / (count - 1);
            const cx = elemX + pad + frac * usableW;
            return isWood
              ? renderWoodJoist(cx, y0, h, 15, `hflj-${layer.id}-${ji}`)
              : renderVerticalSteelC(cx, y0, h, 13, `hflj-${layer.id}-${ji}`);
          });
        };
        layerRects.push(
          <g key={`hfl-${layer.id}`}>
            {isHat && (
              <defs>
                <clipPath id={clipId}>
                  <rect x={elemX} y={y0} width={elemW} height={h} />
                </clipPath>
              </defs>
            )}
            <rect x={elemX} y={y0} width={elemW} height={h} fill={style.fill} stroke={style.stroke} strokeWidth={1} />
            {children.map((ch) => {
              const chH = Math.min(y1 - cy, childH(ch));
              const chY = cy;
              cy += chH;
              if (chH <= 1) return null;
              return ch.hatch === 'batting' ? (
                renderHorizontalBatting(elemX, chY, elemW, chH, `hflc-${ch.id}`)
              ) : (
                <rect
                  key={`hflc-${ch.id}`}
                  x={elemX}
                  y={chY}
                  width={elemW}
                  height={chH}
                  fill="url(#hatch-eps)"
                  stroke="#0284c7"
                  strokeWidth={0.6}
                />
              );
            })}
            {renderProfiles()}
            <rect x={elemX} y={y0} width={elemW} height={h} fill="none" stroke={style.stroke} strokeWidth={1.05} />
          </g>
        );
        const childSummary =
          children.length > 0
            ? ` + ${children.map((c) => `${c.name} ${c.thicknessMm}`).join(', ')}`
            : usedMm === 0
            ? ' (cavidad)'
            : '';
        callouts.push({
          id: `c-${layer.id}`,
          anchorY: midY,
          label: layer.name,
          sub: `${layer.thicknessMm} mm · @${spacingCm} cm${childSummary}`,
          color: style.stroke,
        });
      } else if (layer.hatch === 'batting') {
        layerRects.push(
          <g key={`hfl-${layer.id}`}>
            {renderHorizontalBatting(elemX, y0, elemW, h, `hflb-${layer.id}`)}
            <rect x={elemX} y={y0} width={elemW} height={h} fill="none" stroke="#d97706" strokeWidth={0.9} />
          </g>
        );
        callouts.push({
          id: `c-${layer.id}`,
          anchorY: midY,
          label: layer.name,
          sub: `${layer.thicknessMm} mm`,
          color: '#b45309',
        });
      } else {
        const hatchOpt = FREE_LAYER_HATCH_MAP[layer.hatch];
        layerRects.push(
          <rect
            key={`hfl-${layer.id}`}
            x={elemX}
            y={y0}
            width={elemW}
            height={h}
            fill={style.fill}
            stroke={style.stroke}
            strokeWidth={0.95}
          />
        );
        callouts.push({
          id: `c-${layer.id}`,
          anchorY: midY,
          label: layer.name || hatchOpt?.label || layer.hatch,
          sub: `${layer.thicknessMm} mm`,
          color: style.stroke,
        });
      }

      dimSegments.push(
        renderVerticalDim(y0, y1, elemEndX + 20, `${layer.thicknessMm}`, false, `hd-${layer.id}`)
      );
      curY = y1;
    });
  } else {
    let curY = topY;

    // Optional EIFS on top (exterior)
    if (eifsMm > 0) {
      layerRects.push(
        <g key="heifs">
          <rect
            x={elemX}
            y={curY}
            width={elemW}
            height={eifsFinishH}
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth={0.85}
          />
          <rect
            x={elemX}
            y={curY + eifsFinishH}
            width={elemW}
            height={eifsEpsH}
            fill="url(#hatch-eps)"
            stroke="#0284c7"
            strokeWidth={0.95}
          />
        </g>
      );
      callouts.push({
        id: 'c-eifs',
        anchorY: curY + (eifsFinishH + eifsEpsH) / 2,
        label: `EIFS exterior`,
        sub: `${eifsMm} mm EPS + estuco 5 mm`,
        color: '#0369a1',
      });
      dimSegments.push(
        renderVerticalDim(curY, curY + eifsFinishH + eifsEpsH, elemEndX + 20, `${eifsMm + 5}`, false, 'hd-eifs')
      );
      curY += eifsFinishH + eifsEpsH;
    }

    // Face A boards (TOP)
    const faceAStartY = curY;
    spec.faceABoards.forEach((b: BoardLayer, idx: number) => {
      const h = faceAHeights[idx];
      const meta = BOARD_MAP[b.type];
      const style = getBoardHatchStyle(meta?.hatchKey ?? 'gypsum');
      layerRects.push(
        <rect
          key={`hfa-${idx}`}
          x={elemX}
          y={curY}
          width={elemW}
          height={h}
          fill={style.fill}
          stroke={style.stroke}
          strokeWidth={1}
        />
      );
      callouts.push({
        id: `c-fa-${idx}`,
        anchorY: curY + h / 2,
        label: meta?.shortLabel ?? b.type,
        sub: `${b.thicknessMm} mm`,
        color: style.stroke,
      });
      curY += h;
    });
    const faceAEndY = curY;
    const faceAMm = Math.round(spec.faceABoards.reduce((s, b) => s + b.thicknessMm, 0) * 10) / 10;
    if (faceAMm > 0) {
      dimSegments.push(
        renderVerticalDim(faceAStartY, faceAEndY, elemEndX + 20, `${faceAMm}`, false, 'hd-fa')
      );
    }

    // Core (MIDDLE)
    const coreStartY = curY;
    const coreEffectiveMm =
      (spec.coreType === 'acero' || spec.coreType === 'madera') && spec.studConfig === 'doble'
        ? spec.coreDepthMm * 2 + 10
        : (spec.coreType === 'acero' || spec.coreType === 'madera') && spec.studConfig === 'zigzag'
        ? Math.round(spec.coreDepthMm * 1.5)
        : spec.coreDepthMm;
    layerRects.push(<g key="hcore">{renderHorizontalCore(coreStartY)}</g>);
    callouts.push({
      id: 'c-core',
      anchorY: coreStartY + coreH * (spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0 ? 0.38 : 0.5),
      label: coreOpt?.shortLabel ?? spec.coreType,
      sub: spec.coreDepthMm > 0 ? `${spec.coreDepthMm} mm${spec.spacingCm > 0 ? ` · @${spec.spacingCm} cm` : ''}` : 'Sin estructura',
      color: '#0f172a',
    });
    if (spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0) {
      callouts.push({
        id: 'c-ins',
        anchorY: coreStartY + coreH * 0.72,
        label: `Aisl.: ${insOpt?.shortLabel ?? spec.insulationType}`,
        sub: `${spec.insulationThicknessMm} mm${spec.doubleInsulation ? ' ×2' : ''}${
          spec.insulationDensityKgM3 ? ` · ${spec.insulationDensityKgM3} kg/m³` : ''
        }`,
        color: '#b45309',
      });
    }
    if (coreEffectiveMm > 0 || coreH > 0) {
      dimSegments.push(
        renderVerticalDim(coreStartY, coreStartY + coreH, elemEndX + 20, `${coreEffectiveMm}`, false, 'hd-core')
      );
    }
    curY += coreH;

    // Face B boards (BOTTOM / CIELO)
    const faceBStartY = curY;
    spec.faceBBoards.forEach((b: BoardLayer, idx: number) => {
      const h = faceBHeights[idx];
      const meta = BOARD_MAP[b.type];
      const style = getBoardHatchStyle(meta?.hatchKey ?? 'gypsum');
      layerRects.push(
        <rect
          key={`hfb-${idx}`}
          x={elemX}
          y={curY}
          width={elemW}
          height={h}
          fill={style.fill}
          stroke={style.stroke}
          strokeWidth={1}
        />
      );
      callouts.push({
        id: `c-fb-${idx}`,
        anchorY: curY + h / 2,
        label: meta?.shortLabel ?? b.type,
        sub: `${b.thicknessMm} mm`,
        color: style.stroke,
      });
      curY += h;
    });
    const faceBEndY = curY;
    const faceBMm = Math.round(spec.faceBBoards.reduce((s, b) => s + b.thicknessMm, 0) * 10) / 10;
    if (faceBMm > 0) {
      dimSegments.push(
        renderVerticalDim(faceBStartY, faceBEndY, elemEndX + 20, `${faceBMm}`, false, 'hd-fb')
      );
    }
  }

  const placedCallouts = layoutCallouts(
    callouts,
    Math.max(46, topY - 16),
    Math.min(vbHeight - 40, bottomY + 18),
    23
  );

  return (
    <g>
      {/* Vertical center axis */}
      <line
        x1={elemX + elemW / 2}
        y1={16}
        x2={elemX + elemW / 2}
        y2={vbHeight - 14}
        stroke="#94a3b8"
        strokeWidth={0.6}
        strokeDasharray="6 4"
        strokeOpacity={0.45}
      />

      {/* TOP illustration: coffee person looking down (Rsi on top), drum kit (between units), or exterior sun & cloud (Rse on top) */}
      {showTopPerson ? (
        <InteriorCoffeePerson
          transform={`translate(${elemX + elemW / 2}, ${topY - 120})`}
          lookDown
        />
      ) : showDrumOnTop ? (
        <NoisyDrumSet transform={`translate(${elemX + elemW / 2}, ${topY - 122})`} />
      ) : (
        <ExteriorSunCloud transform={`translate(${elemX + elemW / 2}, ${topY - 58})`} />
      )}

      {/* TOP environment indicator */}
      <g>
        <text
          x={elemX + elemW / 2}
          y={topY - 23}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          fontFamily="Barlow Condensed, sans-serif"
          letterSpacing="0.08em"
          fill={showDrumOnTop || showTopPerson ? '#0f172a' : isTechumbre || isFree ? '#0369a1' : '#475569'}
        >
          ▲ {topEnvLabel}
        </text>
        <text
          x={elemX + elemW / 2}
          y={topY - 11}
          textAnchor="middle"
          fontSize={8}
          fontFamily="Public Sans, sans-serif"
          fill="#64748b"
        >
          {topEnvSub}
        </text>
      </g>

      {/* BOTTOM environment indicator */}
      <g>
        <text
          x={elemX + elemW / 2}
          y={bottomY + 20}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          fontFamily="Barlow Condensed, sans-serif"
          letterSpacing="0.08em"
          fill={showBotCloud ? '#0369a1' : showDrumOnTop || isTechumbre || isFree ? '#0f172a' : '#475569'}
        >
          ▼ {botEnvLabel}
        </text>
        <text
          x={elemX + elemW / 2}
          y={bottomY + 32}
          textAnchor="middle"
          fontSize={8}
          fontFamily="Public Sans, sans-serif"
          fill="#64748b"
        >
          {botEnvSub}
        </text>
      </g>

      {/* BOTTOM illustration: exterior sun & cloud when Rse is below, else coffee person looking upward */}
      {showBotCloud ? (
        <ExteriorSunCloud transform={`translate(${elemX + elemW / 2}, ${bottomY + 72})`} />
      ) : (
        <InteriorCoffeePerson
          transform={`translate(${elemX + elemW / 2}, ${bottomY + 42})`}
          lookUp
        />
      )}

      {/* Subtle architectural elevation guide band above techumbre / floor line */}
      {isTechumbre && (
        <line
          x1={elemX - 24}
          y1={topY - 6}
          x2={elemEndX + 24}
          y2={topY - 6}
          stroke="#bae6fd"
          strokeWidth={1.2}
          strokeDasharray="6 3"
        />
      )}

      {/* Horizontal layers stack (top-to-bottom) */}
      <g>{layerRects}</g>

      {/* Left & right vertical architectural zig-zag break lines */}
      <polyline
        points={leftBreakPts}
        fill="none"
        stroke="#0f172a"
        strokeWidth={1.25}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <polyline
        points={rightBreakPts}
        fill="none"
        stroke="#0f172a"
        strokeWidth={1.25}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Left-side non-overlapping leader callouts */}
      {placedCallouts.map(({ item, labelY }) => {
        const lineEndX = elemX - 4;
        const elbowX = elemX - 22;
        const textX = elbowX - 6;
        return (
          <g key={item.id}>
            <polyline
              points={`${textX + 2},${labelY} ${elbowX},${labelY} ${lineEndX},${item.anchorY}`}
              fill="none"
              stroke={item.color}
              strokeWidth={0.75}
              strokeOpacity={0.75}
            />
            <circle cx={lineEndX} cy={item.anchorY} r={1.8} fill={item.color} />
            <text
              x={textX}
              y={labelY - 1}
              textAnchor="end"
              fontSize={8.5}
              fontFamily="Public Sans, sans-serif"
              fontWeight={600}
              fill="#0f172a"
            >
              {item.label}
            </text>
            {item.sub && (
              <text
                x={textX}
                y={labelY + 9}
                textAnchor="end"
                fontSize={7.5}
                fontFamily="IBM Plex Mono, monospace"
                fill="#475569"
              >
                {item.sub}
              </text>
            )}
          </g>
        );
      })}

      {/* Right-side vertical partial cotas + total thickness */}
      {dimSegments}
      {renderVerticalDim(topY, bottomY, elemEndX + 68, `e total = ${totalMm} mm`, true, 'hd-total')}
    </g>
  );
}
