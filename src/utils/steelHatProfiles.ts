export type SteelHatProfileKind = 'steel_r35' | 'steel_r40';

type Pt = readonly [number, number];

export interface SteelHatProfileSpec {
  kind: SteelHatProfileKind;
  name: string;
  heightMm: number;
  widthMm: number;
  thicknessMm: number;
  bottomWidthMm: number;
  flangeWidthMm: number;
  lipHeightMm: number;
  /** Outer (upper/flange side) polyline in mm, u ∈ [0, widthMm], v ∈ [0, heightMm] */
  outerMm: readonly Pt[];
  /** Inner (lower/web side) polyline in mm, matched vertex-for-vertex to outerMm */
  innerMm: readonly Pt[];
}

/**
 * Exact CAD geometry extracted from cielo_omega_35-40_58439a12.pdf:
 * - R35: H = 35 mm, bottom outer = 38 mm, top flanges = 15 mm, downturned lips = 8 mm, e = 0.85 mm (W ≈ 86.09 mm)
 * - R40: H = 18 mm, bottom outer = 40 mm, top flanges = 10 mm, total width = 68 mm, e = 0.50 mm
 */
export const STEEL_HAT_PROFILES: Record<SteelHatProfileKind, SteelHatProfileSpec> = {
  steel_r35: {
    kind: 'steel_r35',
    name: 'Perfil cielo 35R',
    heightMm: 35,
    widthMm: 86.09,
    thicknessMm: 0.85,
    bottomWidthMm: 38,
    flangeWidthMm: 15,
    lipHeightMm: 8,
    outerMm: [
      [0.0, 8.0],
      [0.0, 0.0],
      [15.0, 0.0],
      [24.69, 34.15],
      [61.41, 34.15],
      [71.1, 0.0],
      [86.09, 0.0],
      [86.09, 8.0],
    ],
    innerMm: [
      [0.85, 8.0],
      [0.85, 0.85],
      [14.36, 0.85],
      [24.05, 35.0],
      [62.05, 35.0],
      [71.74, 0.85],
      [85.24, 0.85],
      [85.24, 8.0],
    ],
  },
  steel_r40: {
    kind: 'steel_r40',
    name: 'Perfil cielo 40R',
    heightMm: 18,
    widthMm: 68.0,
    thicknessMm: 0.5,
    bottomWidthMm: 40,
    flangeWidthMm: 10,
    lipHeightMm: 0,
    outerMm: [
      [0.0, 0.0],
      [10.0, 0.0],
      [14.39, 17.5],
      [53.61, 17.5],
      [58.0, 0.0],
      [68.0, 0.0],
    ],
    innerMm: [
      [0.0, 0.5],
      [9.6, 0.5],
      [14.0, 18.0],
      [54.0, 18.0],
      [58.4, 0.5],
      [68.0, 0.5],
    ],
  },
};

export function isSteelHatHatch(hatch: string): hatch is SteelHatProfileKind {
  return hatch === 'steel_r35' || hatch === 'steel_r40';
}

function buildClosedPolygonPath(outer: readonly Pt[], inner: readonly Pt[]): string {
  const fmt = (p: Pt) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const fwd = outer.map(fmt);
  const rev = [...inner].reverse().map(fmt);
  return `M ${fwd[0]} L ${fwd.slice(1).join(' L ')} L ${rev.join(' L ')} Z`;
}

/**
 * Horizontal section (corte en elevación):
 * Flanges at top (yTop), flat bottom web at bottom (yTop + depthPx), matching PDF drawing.
 */
export function buildHorizontalHatPath(
  kind: SteelHatProfileKind,
  cx: number,
  yTop: number,
  depthPx: number,
  flipY = false
): { d: string; widthPx: number; scale: number; thicknessPx: number } {
  const spec = STEEL_HAT_PROFILES[kind];
  const scale = Math.max(0.1, depthPx / spec.heightMm);
  const halfW = spec.widthMm / 2;
  const mapPt = ([u, v]: Pt): Pt => [
    cx + (u - halfW) * scale,
    flipY ? yTop + (spec.heightMm - v) * scale : yTop + v * scale,
  ];
  const outer = spec.outerMm.map(mapPt);
  const inner = spec.innerMm.map(mapPt);
  return {
    d: buildClosedPolygonPath(outer, inner),
    widthPx: spec.widthMm * scale,
    scale,
    thicknessPx: spec.thicknessMm * scale,
  };
}

/**
 * Vertical section (corte en planta):
 * Profile depth spans horizontally across [xLeft, xLeft + depthPx], width runs vertically around cy.
 */
export function buildVerticalHatPath(
  kind: SteelHatProfileKind,
  xLeft: number,
  cy: number,
  depthPx: number,
  flangesOnLeft = true
): { d: string; lengthPx: number; scale: number; thicknessPx: number } {
  const spec = STEEL_HAT_PROFILES[kind];
  const scale = Math.max(0.1, depthPx / spec.heightMm);
  const halfW = spec.widthMm / 2;
  const mapPt = ([u, v]: Pt): Pt => [
    flangesOnLeft ? xLeft + v * scale : xLeft + (spec.heightMm - v) * scale,
    cy + (u - halfW) * scale,
  ];
  const outer = spec.outerMm.map(mapPt);
  const inner = spec.innerMm.map(mapPt);
  return {
    d: buildClosedPolygonPath(outer, inner),
    lengthPx: spec.widthMm * scale,
    scale,
    thicknessPx: spec.thicknessMm * scale,
  };
}
