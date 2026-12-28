import type {
  AdjacentBoundary,
  FreeLayer,
  HeatFlowDirection,
  WallCategory,
} from '../types/assembly';
import {
  FREE_MATERIALS_LIBRARY,
  applyMaterialToLayer,
  type DitecMaterialEntry,
} from '../data/ditecMaterials';

export type DxfUnit = 'mm' | 'cm' | 'm' | 'in';

export const DXF_UNIT_OPTIONS: { value: DxfUnit; label: string; toMm: number }[] = [
  { value: 'mm', label: 'Milímetros (mm)', toMm: 1 },
  { value: 'cm', label: 'Centímetros (cm)', toMm: 10 },
  { value: 'm', label: 'Metros (m)', toMm: 1000 },
  { value: 'in', label: 'Pulgadas (in)', toMm: 25.4 },
];

export interface DxfPoint {
  x: number;
  y: number;
}

export interface DxfPolygon {
  id: string;
  layer: string;
  entityType: 'POLYLINE' | 'LWPOLYLINE';
  points: DxfPoint[];
  closed: boolean;
  closedByFlag: boolean;
  closedByCoords: boolean;
  hasBulge: boolean;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  area: number;
  selfIntersects: boolean;
  degenerate: boolean;
}

export interface DxfLooseLine {
  layer: string;
  p1: DxfPoint;
  p2: DxfPoint;
}

export interface DxfLayerInfo {
  name: string;
  aciColor: number;
  hexColor: string;
  polygonCount: number;
  closedCount: number;
  openCount: number;
  degenerateCount: number;
  selfIntersectCount: number;
  looseLineCount: number;
  otherEntityCount: number;
  bounds: { minX: number; minY: number; maxX: number; maxY: number } | null;
}

export interface DxfOverlapPair {
  polyAId: string;
  polyBId: string;
  layerA: string;
  layerB: string;
}

export interface DxfIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  code: string;
  title: string;
  recommendation: string;
  layers: string[];
  blocking?: boolean;
}

export interface DxfParseResult {
  fileName: string;
  acadVersion: string | null;
  isR12: boolean;
  isBinary: boolean;
  detectedUnit: DxfUnit | null;
  polygons: DxfPolygon[];
  looseLines: DxfLooseLine[];
  layers: DxfLayerInfo[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number } | null;
  overlaps: DxfOverlapPair[];
  issues: DxfIssue[];
}

export interface DxfImportSettings {
  unit: DxfUnit;
  orientation: 'vertical' | 'horizontal';
  /** Side of the element corresponding to Cara A (Interior / Rsi) */
  interiorSide: 'left' | 'right' | 'bottom' | 'top';
  adjacentBoundary: AdjacentBoundary;
  /** Map layerName -> materialId (or '__ignore__' to skip) */
  layerMaterials: Record<string, string>;
}

export const IGNORE_LAYER_VALUE = '__ignore__';

const ACI_PALETTE: Record<number, string> = {
  1: '#dc2626',
  2: '#ca8a04',
  3: '#16a34a',
  4: '#0891b2',
  5: '#2563eb',
  6: '#c026d3',
  7: '#334155',
  8: '#64748b',
  9: '#94a3b8',
  10: '#ef4444',
  20: '#ea580c',
  30: '#d97706',
  40: '#eab308',
  50: '#84cc16',
  90: '#10b981',
  130: '#06b6d4',
  150: '#0284c7',
  170: '#4f46e5',
  210: '#9333ea',
  230: '#e11d48',
};

const FALLBACK_COLORS = [
  '#2563eb',
  '#0d9488',
  '#d97706',
  '#7c3aed',
  '#0284c7',
  '#65a30d',
  '#db2777',
  '#475569',
];

function getLayerColor(aci: number, index: number): string {
  const abs = Math.abs(Math.round(aci));
  if (ACI_PALETTE[abs] && abs !== 7) return ACI_PALETTE[abs];
  return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function unitFromInsUnits(raw: number): DxfUnit | null {
  switch (Math.round(raw)) {
    case 1:
      return 'in';
    case 4:
      return 'mm';
    case 5:
      return 'cm';
    case 6:
      return 'm';
    default:
      return null;
  }
}

export function getUnitFactorToMm(unit: DxfUnit): number {
  return DXF_UNIT_OPTIONS.find((u) => u.value === unit)?.toMm ?? 1;
}

function dist(a: DxfPoint, b: DxfPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function cleanPolygonPoints(raw: DxfPoint[], closedByFlag: boolean): {
  points: DxfPoint[];
  closedByCoords: boolean;
} {
  if (raw.length === 0) return { points: [], closedByCoords: false };

  // Compute rough scale tolerance
  let minX = raw[0].x;
  let maxX = raw[0].x;
  let minY = raw[0].y;
  let maxY = raw[0].y;
  for (const p of raw) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const diag = Math.hypot(maxX - minX, maxY - minY);
  const eps = Math.max(diag * 1e-6, 1e-6);

  const dedup: DxfPoint[] = [];
  for (const p of raw) {
    if (dedup.length === 0 || dist(dedup[dedup.length - 1], p) > eps) {
      dedup.push({ x: p.x, y: p.y });
    }
  }

  let closedByCoords = false;
  if (dedup.length >= 2 && dist(dedup[0], dedup[dedup.length - 1]) <= eps * 10) {
    closedByCoords = true;
    dedup.pop();
  }

  return { points: dedup, closedByCoords: closedByCoords || (closedByFlag && dedup.length >= 3) };
}

function computePolygonBounds(points: DxfPoint[]) {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  let minX = points[0].x;
  let minY = points[0].y;
  let maxX = points[0].x;
  let maxY = points[0].y;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

function computePolygonArea(points: DxfPoint[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

function cross(o: DxfPoint, a: DxfPoint, b: DxfPoint): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * Checks whether segment AB and segment CD strictly cross in their interiors
 * (touching endpoints or collinear overlap return false).
 */
function segmentsStrictlyCross(
  a: DxfPoint,
  b: DxfPoint,
  c: DxfPoint,
  d: DxfPoint,
  eps: number
): boolean {
  const rX = b.x - a.x;
  const rY = b.y - a.y;
  const sX = d.x - c.x;
  const sY = d.y - c.y;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) <= eps * Math.max(Math.hypot(rX, rY), Math.hypot(sX, sY), 1)) {
    return false;
  }
  const qpx = c.x - a.x;
  const qpy = c.y - a.y;
  const t = (qpx * sY - qpy * sX) / denom;
  const u = (qpx * rY - qpy * rX) / denom;
  const margin = 1e-5;
  return t > margin && t < 1 - margin && u > margin && u < 1 - margin;
}

function distancePointToSegment(p: DxfPoint, a: DxfPoint, b: DxfPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function isPointStrictlyInsidePolygon(
  p: DxfPoint,
  poly: DxfPolygon,
  eps: number
): boolean {
  const { points, bounds } = poly;
  if (
    p.x < bounds.minX - eps ||
    p.x > bounds.maxX + eps ||
    p.y < bounds.minY - eps ||
    p.y > bounds.maxY + eps
  ) {
    return false;
  }

  // Exclude points lying right on any boundary edge
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    if (distancePointToSegment(p, a, b) <= eps) return false;
  }

  // Standard ray casting
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i].x;
    const yi = points[i].y;
    const xj = points[j].x;
    const yj = points[j].y;
    const intersects =
      yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function checkSelfIntersection(points: DxfPoint[], closed: boolean): boolean {
  const n = points.length;
  if (n < 4) return false;
  const segCount = closed ? n : n - 1;
  const b = computePolygonBounds(points);
  const eps = Math.max(Math.hypot(b.maxX - b.minX, b.maxY - b.minY) * 1e-7, 1e-7);

  for (let i = 0; i < segCount; i++) {
    const a1 = points[i];
    const a2 = points[(i + 1) % n];
    for (let j = i + 2; j < segCount; j++) {
      // Skip adjacent closing edge
      if (closed && i === 0 && j === segCount - 1) continue;
      const b1 = points[j];
      const b2 = points[(j + 1) % n];
      if (segmentsStrictlyCross(a1, a2, b1, b2, eps)) {
        return true;
      }
    }
  }
  return false;
}

function polygonCentroid(points: DxfPoint[]): DxfPoint | null {
  if (points.length < 3) return null;
  let signedArea = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < points.length; i++) {
    const p0 = points[i];
    const p1 = points[(i + 1) % points.length];
    const a = p0.x * p1.y - p1.x * p0.y;
    signedArea += a;
    cx += (p0.x + p1.x) * a;
    cy += (p0.y + p1.y) * a;
  }
  if (Math.abs(signedArea) < 1e-10) {
    const sx = points.reduce((s, p) => s + p.x, 0) / points.length;
    const sy = points.reduce((s, p) => s + p.y, 0) / points.length;
    return { x: sx, y: sy };
  }
  signedArea *= 0.5;
  return { x: cx / (6 * signedArea), y: cy / (6 * signedArea) };
}

function checkPolygonsOverlap(a: DxfPolygon, b: DxfPolygon): boolean {
  if (!a.closed || !b.closed || a.degenerate || b.degenerate) return false;
  if (a.points.length < 3 || b.points.length < 3) return false;

  const diagA = Math.hypot(a.bounds.maxX - a.bounds.minX, a.bounds.maxY - a.bounds.minY);
  const diagB = Math.hypot(b.bounds.maxX - b.bounds.minX, b.bounds.maxY - b.bounds.minY);
  const scale = Math.max(diagA, diagB, 1);
  const eps = scale * 1e-4;

  // Quick AABB rejection (ignore mere edge touching)
  const overlapX = Math.min(a.bounds.maxX, b.bounds.maxX) - Math.max(a.bounds.minX, b.bounds.minX);
  const overlapY = Math.min(a.bounds.maxY, b.bounds.maxY) - Math.max(a.bounds.minY, b.bounds.minY);
  if (overlapX <= eps || overlapY <= eps) {
    return false;
  }

  // 1) Any strict edge-edge crossing implies interior overlap
  for (let i = 0; i < a.points.length; i++) {
    const a1 = a.points[i];
    const a2 = a.points[(i + 1) % a.points.length];
    for (let j = 0; j < b.points.length; j++) {
      const b1 = b.points[j];
      const b2 = b.points[(j + 1) % b.points.length];
      if (segmentsStrictlyCross(a1, a2, b1, b2, eps * 0.01)) {
        return true;
      }
    }
  }

  // 2) Containment check using interior sample points (centroid + edge inward nudges)
  const hasInteriorPointIn = (src: DxfPolygon, dst: DxfPolygon): boolean => {
    const c = polygonCentroid(src.points);
    if (c && isPointStrictlyInsidePolygon(c, src, eps * 0.5) && isPointStrictlyInsidePolygon(c, dst, eps * 0.5)) {
      return true;
    }

    // Also test vertices of src strictly inside dst
    for (const p of src.points) {
      if (isPointStrictlyInsidePolygon(p, dst, eps * 0.5)) {
        return true;
      }
    }

    // Test slightly inward points from edge midpoints (handles identical/congruent polygons!)
    const signed = (() => {
      let s = 0;
      for (let i = 0; i < src.points.length; i++) {
        const p0 = src.points[i];
        const p1 = src.points[(i + 1) % src.points.length];
        s += p0.x * p1.y - p1.x * p0.y;
      }
      return s;
    })();
    const ccw = signed > 0;
    const nudge = Math.min(overlapX, overlapY) * 0.05;
    const safeNudge = Math.max(eps * 2, nudge);

    for (let i = 0; i < src.points.length; i++) {
      const p0 = src.points[i];
      const p1 = src.points[(i + 1) % src.points.length];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.hypot(dx, dy);
      if (len <= eps * 2) continue;
      // Inward unit normal
      const nx = ccw ? -dy / len : dy / len;
      const ny = ccw ? dx / len : -dx / len;
      const mx = (p0.x + p1.x) / 2;
      const my = (p0.y + p1.y) / 2;
      const sample: DxfPoint = { x: mx + nx * safeNudge, y: my + ny * safeNudge };
      if (
        isPointStrictlyInsidePolygon(sample, src, eps * 0.25) &&
        isPointStrictlyInsidePolygon(sample, dst, eps * 0.25)
      ) {
        return true;
      }
      // Also test if midpoint itself lies strictly inside dst
      if (isPointStrictlyInsidePolygon({ x: mx, y: my }, dst, eps * 0.5)) {
        return true;
      }
    }
    return false;
  };

  if (hasInteriorPointIn(a, b) || hasInteriorPointIn(b, a)) return true;

  // 3) Fallback: identical vertex sets / shared overlapping box (e.g. duplicate polygons on top of each other)
  if (Math.abs(a.area - b.area) <= eps * scale && cross(a.points[0], a.points[1], a.points[2]) !== 0) {
    const cA = polygonCentroid(a.points);
    if (cA && isPointStrictlyInsidePolygon(cA, b, eps * 0.5)) {
      return true;
    }
  }

  return false;
}

function unionBounds(
  a: { minX: number; minY: number; maxX: number; maxY: number } | null,
  b: { minX: number; minY: number; maxX: number; maxY: number }
) {
  if (!a) return { ...b };
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  };
}

/**
 * Parses an ASCII DXF file (targeting AutoCAD Release 12 / AC1009) into closed/open polygons,
 * layer metadata, loose lines, and geometry validation issues.
 */
export function parseDxfR12(content: string, fileName = 'detalle.dxf'): DxfParseResult {
  const isBinary = content.startsWith('AutoCAD Binary DXF');
  if (isBinary) {
    return {
      fileName,
      acadVersion: 'BINARY',
      isR12: false,
      isBinary: true,
      detectedUnit: null,
      polygons: [],
      looseLines: [],
      layers: [],
      bounds: null,
      overlaps: [],
      issues: [
        {
          id: 'binary-dxf',
          severity: 'error',
          code: 'BINARIO',
          title: 'El archivo está en formato DXF binario.',
          recommendation:
            'En AutoCAD (o LibreCAD/DraftSight) usa «Guardar como» y elige formato ASCII «AutoCAD R12/LT2 DXF (*.dxf)».',
          layers: [],
          blocking: true,
        },
      ],
    };
  }

  const rawLines = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const pairs: { code: number; value: string }[] = [];
  for (let i = 0; i + 1 < rawLines.length; i += 2) {
    const code = Number.parseInt(rawLines[i].trim(), 10);
    if (!Number.isFinite(code)) continue;
    pairs.push({ code, value: rawLines[i + 1].trim() });
  }

  let section: string | null = null;
  let expectingSectionName = false;
  let acadVersion: string | null = null;
  let detectedUnit: DxfUnit | null = null;
  let currentHeaderVar: string | null = null;

  const layerColors = new Map<string, number>();
  let inLayerTable = false;
  let currentTableLayer: string | null = null;

  const polygons: DxfPolygon[] = [];
  const looseLines: DxfLooseLine[] = [];
  const otherEntitiesByLayer = new Map<string, number>();
  const otherEntityTypes = new Set<string>();

  // Entity state
  let activePoly: {
    layer: string;
    entityType: 'POLYLINE' | 'LWPOLYLINE';
    flags: number;
    hasBulge: boolean;
    points: DxfPoint[];
  } | null = null;
  let inVertex = false;
  let vertexX = 0;
  let vertexY = 0;
  let vertexBulge = 0;
  let hasVertexCoord = false;

  let lwPendingX: number | null = null;
  let inLine = false;
  let lineLayer = '0';
  let lineP1: DxfPoint = { x: 0, y: 0 };
  let lineP2: DxfPoint = { x: 0, y: 0 };
  let hasLineX1 = false;
  let hasLineX2 = false;
  let hasLwPolyline = false;

  const ensureLayer = (name: string) => {
    const clean = name.trim() || '0';
    if (!layerColors.has(clean)) {
      layerColors.set(clean, 7);
    }
    return clean;
  };

  const finalizeVertex = () => {
    if (inVertex && activePoly && activePoly.entityType === 'POLYLINE' && hasVertexCoord) {
      activePoly.points.push({ x: vertexX, y: vertexY });
      if (Math.abs(vertexBulge) > 1e-6) activePoly.hasBulge = true;
    }
    inVertex = false;
    vertexX = 0;
    vertexY = 0;
    vertexBulge = 0;
    hasVertexCoord = false;
  };

  const finalizeActivePoly = () => {
    finalizeVertex();
    if (!activePoly) return;
    const isMesh =
      activePoly.entityType === 'POLYLINE' &&
      ((activePoly.flags & 16) !== 0 || (activePoly.flags & 64) !== 0);
    if (!isMesh && activePoly.points.length >= 2) {
      const closedByFlag = (activePoly.flags & 1) !== 0;
      const { points, closedByCoords } = cleanPolygonPoints(activePoly.points, closedByFlag);
      const closed = closedByFlag || closedByCoords;
      const area = closed ? computePolygonArea(points) : 0;
      const b = computePolygonBounds(points);
      const diag = Math.hypot(b.maxX - b.minX, b.maxY - b.minY);
      const degenerate = points.length < 3 || (closed && area <= Math.max(diag * diag * 1e-7, 1e-8));
      const selfIntersects = points.length >= 4 && checkSelfIntersection(points, closed);

      polygons.push({
        id: `poly-${polygons.length + 1}`,
        layer: ensureLayer(activePoly.layer),
        entityType: activePoly.entityType,
        points,
        closed,
        closedByFlag,
        closedByCoords,
        hasBulge: activePoly.hasBulge,
        bounds: b,
        area,
        selfIntersects,
        degenerate,
      });
    }
    activePoly = null;
    lwPendingX = null;
  };

  const finalizeLine = () => {
    if (inLine && hasLineX1 && hasLineX2) {
      looseLines.push({
        layer: ensureLayer(lineLayer),
        p1: { ...lineP1 },
        p2: { ...lineP2 },
      });
    }
    inLine = false;
    hasLineX1 = false;
    hasLineX2 = false;
  };

  for (let i = 0; i < pairs.length; i++) {
    const { code, value } = pairs[i];

    if (code === 0 && value === 'SECTION') {
      finalizeActivePoly();
      finalizeLine();
      expectingSectionName = true;
      currentHeaderVar = null;
      inLayerTable = false;
      currentTableLayer = null;
      continue;
    }

    if (expectingSectionName && code === 2) {
      section = value.toUpperCase();
      expectingSectionName = false;
      continue;
    }

    if (code === 0 && value === 'ENDSEC') {
      finalizeActivePoly();
      finalizeLine();
      section = null;
      inLayerTable = false;
      currentTableLayer = null;
      currentHeaderVar = null;
      continue;
    }

    // HEADER section
    if (section === 'HEADER') {
      if (code === 9) {
        currentHeaderVar = value.toUpperCase();
      } else if (currentHeaderVar === '$ACADVER' && code === 1) {
        acadVersion = value.toUpperCase();
      } else if (currentHeaderVar === '$INSUNITS' && code === 70) {
        const parsed = Number.parseInt(value, 10);
        if (Number.isFinite(parsed)) {
          detectedUnit = unitFromInsUnits(parsed);
        }
      }
      continue;
    }

    // TABLES section (LAYER colors)
    if (section === 'TABLES') {
      if (code === 0) {
        if (value === 'TABLE') {
          inLayerTable = false;
          currentTableLayer = null;
        } else if (value === 'LAYER') {
          inLayerTable = true;
          currentTableLayer = '';
        } else if (value === 'ENDTAB') {
          inLayerTable = false;
          currentTableLayer = null;
        }
        continue;
      }
      if (code === 2 && !inLayerTable && value.toUpperCase() === 'LAYER') {
        inLayerTable = true;
        continue;
      }
      if (inLayerTable) {
        if (code === 2) {
          currentTableLayer = value.trim() || '0';
          if (!layerColors.has(currentTableLayer)) {
            layerColors.set(currentTableLayer, 7);
          }
        } else if (code === 62 && currentTableLayer) {
          const aci = Number.parseInt(value, 10);
          if (Number.isFinite(aci)) {
            layerColors.set(currentTableLayer, Math.abs(aci));
          }
        }
      }
      continue;
    }

    // ENTITIES section
    if (section === 'ENTITIES') {
      if (code === 0) {
        const entity = value.toUpperCase();
        if (entity === 'VERTEX' && activePoly?.entityType === 'POLYLINE') {
          finalizeVertex();
          inVertex = true;
          continue;
        }
        if (entity === 'SEQEND') {
          finalizeActivePoly();
          continue;
        }

        // Entering any new entity closes previous active entity
        finalizeActivePoly();
        finalizeLine();

        if (entity === 'POLYLINE') {
          activePoly = {
            layer: '0',
            entityType: 'POLYLINE',
            flags: 0,
            hasBulge: false,
            points: [],
          };
        } else if (entity === 'LWPOLYLINE') {
          hasLwPolyline = true;
          activePoly = {
            layer: '0',
            entityType: 'LWPOLYLINE',
            flags: 0,
            hasBulge: false,
            points: [],
          };
        } else if (entity === 'LINE') {
          inLine = true;
          lineLayer = '0';
          lineP1 = { x: 0, y: 0 };
          lineP2 = { x: 0, y: 0 };
        } else if (entity !== 'ENDSEC' && entity !== 'EOF') {
          otherEntityTypes.add(entity);
          // Peek next layer group code 8 for counting
          let entLayer = '0';
          for (let j = i + 1; j < pairs.length && pairs[j].code !== 0; j++) {
            if (pairs[j].code === 8) {
              entLayer = pairs[j].value.trim() || '0';
              break;
            }
          }
          const clean = ensureLayer(entLayer);
          otherEntitiesByLayer.set(clean, (otherEntitiesByLayer.get(clean) ?? 0) + 1);
        }
        continue;
      }

      if (activePoly) {
        if (activePoly.entityType === 'POLYLINE') {
          if (inVertex) {
            if (code === 10) {
              vertexX = Number.parseFloat(value) || 0;
              hasVertexCoord = true;
            } else if (code === 20) {
              vertexY = Number.parseFloat(value) || 0;
              hasVertexCoord = true;
            } else if (code === 42) {
              vertexBulge = Number.parseFloat(value) || 0;
            }
          } else {
            if (code === 8) activePoly.layer = value.trim() || '0';
            else if (code === 70) activePoly.flags = Number.parseInt(value, 10) || 0;
          }
        } else if (activePoly.entityType === 'LWPOLYLINE') {
          if (code === 8) activePoly.layer = value.trim() || '0';
          else if (code === 70) activePoly.flags = Number.parseInt(value, 10) || 0;
          else if (code === 10) {
            lwPendingX = Number.parseFloat(value) || 0;
          } else if (code === 20 && lwPendingX !== null) {
            activePoly.points.push({ x: lwPendingX, y: Number.parseFloat(value) || 0 });
            lwPendingX = null;
          } else if (code === 42) {
            const bulge = Number.parseFloat(value) || 0;
            if (Math.abs(bulge) > 1e-6) activePoly.hasBulge = true;
          }
        }
        continue;
      }

      if (inLine) {
        if (code === 8) lineLayer = value.trim() || '0';
        else if (code === 10) {
          lineP1.x = Number.parseFloat(value) || 0;
          hasLineX1 = true;
        } else if (code === 20) lineP1.y = Number.parseFloat(value) || 0;
        else if (code === 11) {
          lineP2.x = Number.parseFloat(value) || 0;
          hasLineX2 = true;
        } else if (code === 21) lineP2.y = Number.parseFloat(value) || 0;
      }
    }
  }

  finalizeActivePoly();
  finalizeLine();

  // Gather layer metadata (only layers that actually hold geometry)
  const activeLayerNames = new Set<string>();
  polygons.forEach((p) => activeLayerNames.add(p.layer));
  looseLines.forEach((l) => activeLayerNames.add(l.layer));
  otherEntitiesByLayer.forEach((_, name) => activeLayerNames.add(name));

  const layers: DxfLayerInfo[] = [];
  let globalBounds: { minX: number; minY: number; maxX: number; maxY: number } | null = null;

  let colorIdx = 0;
  for (const name of activeLayerNames) {
    const polys = polygons.filter((p) => p.layer === name);
    const lines = looseLines.filter((l) => l.layer === name);
    const aciColor = layerColors.get(name) ?? 7;
    let lBounds: { minX: number; minY: number; maxX: number; maxY: number } | null = null;
    for (const p of polys) {
      lBounds = unionBounds(lBounds, p.bounds);
      globalBounds = unionBounds(globalBounds, p.bounds);
    }
    for (const ln of lines) {
      const lb = computePolygonBounds([ln.p1, ln.p2]);
      lBounds = unionBounds(lBounds, lb);
      globalBounds = unionBounds(globalBounds, lb);
    }
    layers.push({
      name,
      aciColor,
      hexColor: getLayerColor(aciColor, colorIdx++),
      polygonCount: polys.length,
      closedCount: polys.filter((p) => p.closed && !p.degenerate).length,
      openCount: polys.filter((p) => !p.closed).length,
      degenerateCount: polys.filter((p) => p.degenerate).length,
      selfIntersectCount: polys.filter((p) => p.selfIntersects).length,
      looseLineCount: lines.length,
      otherEntityCount: otherEntitiesByLayer.get(name) ?? 0,
      bounds: lBounds,
    });
  }

  // Detect overlaps across all valid closed polygons
  const overlaps: DxfOverlapPair[] = [];
  for (let i = 0; i < polygons.length; i++) {
    for (let j = i + 1; j < polygons.length; j++) {
      if (checkPolygonsOverlap(polygons[i], polygons[j])) {
        overlaps.push({
          polyAId: polygons[i].id,
          polyBId: polygons[j].id,
          layerA: polygons[i].layer,
          layerB: polygons[j].layer,
        });
      }
    }
  }

  // Version check (AC1009 = AutoCAD R12)
  const isR12 = acadVersion === 'AC1009';

  const issues: DxfIssue[] = [];
  if (!isR12) {
    const versionText = acadVersion
      ? `versión ${acadVersion} (no es R12 / AC1009)`
      : 'no especifica cabecera $ACADVER AC1009';
    issues.push({
      id: 'version-check',
      severity: 'warning',
      code: 'VERSION',
      title: `El archivo DXF ${versionText}.`,
      recommendation:
        'Para máxima compatibilidad, guarda o exporta el archivo desde AutoCAD como «AutoCAD R12/LT2 DXF (*.dxf)».',
      layers: [],
    });
  }

  if (hasLwPolyline) {
    issues.push({
      id: 'lwpolyline-found',
      severity: 'warning',
      code: 'LWPOLYLINE',
      title: 'Se detectaron entidades LWPOLYLINE (formato posterior a R12).',
      recommendation:
        'Se leyeron de forma aproximada, pero se recomienda re-exportar como DXF R12 (convierte automáticamente a POLYLINE).',
      layers: [],
    });
  }

  if (polygons.length === 0) {
    issues.push({
      id: 'no-polygons',
      severity: 'error',
      code: 'SIN_POLIGONOS',
      title: 'No se encontraron polilíneas ni polígonos cerrados en el DXF.',
      recommendation:
        'Dibuja cada material como un contorno cerrado usando POLYLINE (PL) o BOUNDARY (BO) y exporta en formato DXF R12.',
      layers: [],
      blocking: true,
    });
  }

  if (polygons.some((p) => p.hasBulge)) {
    const bulgeLayers = [...new Set(polygons.filter((p) => p.hasBulge).map((p) => p.layer))];
    issues.push({
      id: 'bulge-arcs',
      severity: 'warning',
      code: 'CURVAS',
      title: 'Algunos polígonos contienen segmentos curvos (arcos).',
      recommendation:
        'El cálculo de espesores y traslapes evalúa los vértices rectos. Convierte las curvas a segmentos rectos si afectaran el espesor.',
      layers: bulgeLayers,
    });
  }

  if (otherEntityTypes.size > 0) {
    const names = [...otherEntityTypes].slice(0, 6).join(', ');
    issues.push({
      id: 'other-entities',
      severity: 'info',
      code: 'ENTIDADES',
      title: `Se ignorarán entidades no poligonales (${names}).`,
      recommendation:
        'Textos, cotas, achurados (HATCH) o bloques no se importan como capas; puedes mantenerlos en otro layer o borrarlos.',
      layers: [...otherEntitiesByLayer.keys()],
    });
  }

  return {
    fileName,
    acadVersion,
    isR12,
    isBinary: false,
    detectedUnit,
    polygons,
    looseLines,
    layers,
    bounds: globalBounds,
    overlaps,
    issues,
  };
}

/**
 * Evaluates validation issues taking into account which layers are currently ignored by the user.
 */
export function evaluateActiveDxfIssues(
  parsed: DxfParseResult,
  settings: DxfImportSettings
): {
  issues: DxfIssue[];
  activeOverlaps: DxfOverlapPair[];
  blockingLayerNames: Set<string>;
  canImport: boolean;
  orderedLayers: {
    layer: DxfLayerInfo;
    materialId: string;
    material: DitecMaterialEntry | null;
    thicknessMm: number;
    minCoord: number;
    maxCoord: number;
    midCoord: number;
    ignored: boolean;
    hasOpen: boolean;
    hasOverlap: boolean;
    hasSelfIntersect: boolean;
    hasDegenerate: boolean;
  }[];
  totalThicknessMm: number;
} {
  const unitFactor = getUnitFactorToMm(settings.unit);
  const isIgnored = (name: string) => settings.layerMaterials[name] === IGNORE_LAYER_VALUE;
  const activeLayers = parsed.layers.filter((l) => !isIgnored(l.name));

  // Filter overlaps to only active layers
  const activeOverlaps = parsed.overlaps.filter(
    (ov) => !isIgnored(ov.layerA) && !isIgnored(ov.layerB)
  );

  const overlapLayerSet = new Set<string>();
  activeOverlaps.forEach((ov) => {
    overlapLayerSet.add(ov.layerA);
    overlapLayerSet.add(ov.layerB);
  });

  const issues: DxfIssue[] = [...parsed.issues];
  const blockingLayerNames = new Set<string>();

  // Open polygons in active layers
  const openLayers = activeLayers.filter((l) => l.openCount > 0);
  if (openLayers.length > 0) {
    openLayers.forEach((l) => blockingLayerNames.add(l.name));
    issues.push({
      id: 'open-polys',
      severity: 'error',
      code: 'ABIERTO',
      title: `Polígonos abiertos detectados en: ${openLayers.map((l) => l.name).join(', ')}.`,
      recommendation:
        'Cada material debe ser un polígono cerrado. Cierra las polilíneas en AutoCAD (PEDIT → Cerrar o propiedad Closed = Sí), o marca ese layer como «Ignorar».',
      layers: openLayers.map((l) => l.name),
      blocking: true,
    });
  }

  // Degenerate polygons in active layers
  const degLayers = activeLayers.filter((l) => l.degenerateCount > 0);
  if (degLayers.length > 0) {
    degLayers.forEach((l) => blockingLayerNames.add(l.name));
    issues.push({
      id: 'degenerate-polys',
      severity: 'error',
      code: 'DEGENERADO',
      title: `Polígonos sin área o con menos de 3 vértices en: ${degLayers
        .map((l) => l.name)
        .join(', ')}.`,
      recommendation:
        'Revisa vértices duplicados o colineales en AutoCAD (OVERKILL o redibuja el contorno), o ignora ese layer.',
      layers: degLayers.map((l) => l.name),
      blocking: true,
    });
  }

  // Self-intersecting polygons
  const selfLayers = activeLayers.filter((l) => l.selfIntersectCount > 0);
  if (selfLayers.length > 0) {
    selfLayers.forEach((l) => blockingLayerNames.add(l.name));
    issues.push({
      id: 'self-intersect',
      severity: 'error',
      code: 'AUTOINTERSECCION',
      title: `Polígonos auto-intersectados en: ${selfLayers.map((l) => l.name).join(', ')}.`,
      recommendation:
        'Un contorno se cruza consigo mismo. Redibuja el polígono sin cruces en AutoCAD, o ignora ese layer.',
      layers: selfLayers.map((l) => l.name),
      blocking: true,
    });
  }

  // Overlapping polygons between active layers (or inside the same active layer)
  if (activeOverlaps.length > 0) {
    const pairLabels = [
      ...new Set(
        activeOverlaps.map((ov) =>
          ov.layerA === ov.layerB ? `«${ov.layerA}» (dos polígonos)` : `«${ov.layerA}» ↔ «${ov.layerB}»`
        )
      ),
    ];
    overlapLayerSet.forEach((l) => blockingLayerNames.add(l));
    issues.push({
      id: 'overlaps',
      severity: 'error',
      code: 'TRASLAPE',
      title: `Materiales traslapados: ${pairLabels.slice(0, 4).join(', ')}${
        pairLabels.length > 4 ? ` (+${pairLabels.length - 4})` : ''
      }.`,
      recommendation:
        'No se permiten polígonos superpuestos. Recórtalos en AutoCAD (TRIM / SUBTRACT) para que solo compartan borde, o ignora uno de los layers.',
      layers: [...overlapLayerSet],
      blocking: true,
    });
  }

  // Loose lines in active layers
  const lineLayers = activeLayers.filter((l) => l.looseLineCount > 0);
  if (lineLayers.length > 0) {
    issues.push({
      id: 'loose-lines',
      severity: 'warning',
      code: 'LINEAS',
      title: `Hay líneas sueltas (no son polígonos) en: ${lineLayers
        .map((l) => `${l.name} (${l.looseLineCount})`)
        .join(', ')}.`,
      recommendation:
        'Las líneas sueltas no se importan. Únelas en polígonos cerrados en AutoCAD (JOIN / PEDIT / BOUNDARY) o ignora ese layer.',
      layers: lineLayers.map((l) => l.name),
    });
  }

  // Active layer without any closed polygons
  const emptyPolyActiveLayers = activeLayers.filter((l) => l.polygonCount === 0);
  if (emptyPolyActiveLayers.length > 0) {
    issues.push({
      id: 'empty-active-layers',
      severity: 'info',
      code: 'SIN_AREA',
      title: `Layers sin polígonos cerrados: ${emptyPolyActiveLayers
        .map((l) => l.name)
        .join(', ')}.`,
      recommendation: 'Estos layers no se agregarán como capas al importar.',
      layers: emptyPolyActiveLayers.map((l) => l.name),
    });
  }

  // Build ordered layer list along the thickness axis
  const useX = settings.orientation === 'vertical';
  const reverseAxis =
    settings.orientation === 'vertical'
      ? settings.interiorSide === 'right'
      : settings.interiorSide === 'top';

  const mappedLayers = parsed.layers.map((layer) => {
    const materialId = settings.layerMaterials[layer.name] ?? IGNORE_LAYER_VALUE;
    const ignored = materialId === IGNORE_LAYER_VALUE;
    const material = ignored
      ? null
      : FREE_MATERIALS_LIBRARY.find((m) => m.id === materialId) ?? null;

    const polys = parsed.polygons.filter((p) => p.layer === layer.name && p.closed && !p.degenerate);
    let minCoord = 0;
    let maxCoord = 0;
    if (polys.length > 0) {
      minCoord = Math.min(...polys.map((p) => (useX ? p.bounds.minX : p.bounds.minY)));
      maxCoord = Math.max(...polys.map((p) => (useX ? p.bounds.maxX : p.bounds.maxY)));
    } else if (layer.bounds) {
      minCoord = useX ? layer.bounds.minX : layer.bounds.minY;
      maxCoord = useX ? layer.bounds.maxX : layer.bounds.maxY;
    }

    const rawThickMm = Math.max(0, (maxCoord - minCoord) * unitFactor);
    const thicknessMm = Math.round(rawThickMm * 10) / 10;
    const midCoord = (minCoord + maxCoord) / 2;

    return {
      layer,
      materialId,
      material,
      thicknessMm,
      minCoord,
      maxCoord,
      midCoord,
      ignored,
      hasOpen: layer.openCount > 0,
      hasOverlap: overlapLayerSet.has(layer.name),
      hasSelfIntersect: layer.selfIntersectCount > 0,
      hasDegenerate: layer.degenerateCount > 0,
    };
  });

  // Sort active layers with polygons along thickness axis (Cara A -> Cara B)
  mappedLayers.sort((a, b) => {
    if (a.ignored !== b.ignored) return a.ignored ? 1 : -1;
    const aHas = a.layer.closedCount > 0;
    const bHas = b.layer.closedCount > 0;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return reverseAxis ? b.midCoord - a.midCoord : a.midCoord - b.midCoord;
  });

  const importable = mappedLayers.filter((m) => !m.ignored && m.layer.closedCount > 0 && m.thicknessMm > 0);
  const totalThicknessMm =
    Math.round(importable.reduce((s, m) => s + m.thicknessMm, 0) * 10) / 10;

  // Detect suspicious gaps between consecutive active layers
  if (importable.length >= 2) {
    const sortedByCoord = [...importable].sort((a, b) => a.minCoord - b.minCoord);
    let gapFound = false;
    let maxGapMm = 0;
    for (let i = 0; i < sortedByCoord.length - 1; i++) {
      const gapMm = (sortedByCoord[i + 1].minCoord - sortedByCoord[i].maxCoord) * unitFactor;
      if (gapMm > 1.5) {
        gapFound = true;
        maxGapMm = Math.max(maxGapMm, gapMm);
      }
    }
    if (gapFound) {
      issues.push({
        id: 'layer-gap',
        severity: 'warning',
        code: 'SEPARACION',
        title: `Se detectó una separación de hasta ${maxGapMm.toFixed(1)} mm entre capas.`,
        recommendation:
          'Si corresponde a una cámara de aire, dibújala como un polígono cerrado y asígnale el material «Cámara de aire». Si es un error de dibujo, pega los bordes en AutoCAD.',
        layers: [],
      });
    }
  }

  // Check if any importable layer is missing a valid material
  const missingMat = importable.filter((m) => !m.material);
  if (missingMat.length > 0) {
    issues.push({
      id: 'missing-material',
      severity: 'error',
      code: 'SIN_MATERIAL',
      title: `Falta asignar material en: ${missingMat.map((m) => m.layer.name).join(', ')}.`,
      recommendation: 'Selecciona un material de la lista o marca el layer como «Ignorar».',
      layers: missingMat.map((m) => m.layer.name),
      blocking: true,
    });
  }

  // Check zero thickness after unit conversion
  const zeroThick = mappedLayers.filter(
    (m) => !m.ignored && m.layer.closedCount > 0 && m.thicknessMm <= 0
  );
  if (zeroThick.length > 0) {
    issues.push({
      id: 'zero-thick',
      severity: 'warning',
      code: 'ESPESOR_CERO',
      title: `Espesor nulo (0 mm) en: ${zeroThick.map((m) => m.layer.name).join(', ')}.`,
      recommendation:
        'Verifica la unidad del DXF o si elegiste correctamente la orientación Vertical / Horizontal.',
      layers: zeroThick.map((m) => m.layer.name),
    });
  }

  const hasBlockingIssue = issues.some((i) => i.blocking);
  const canImport = !hasBlockingIssue && importable.length > 0;

  return {
    issues,
    activeOverlaps,
    blockingLayerNames,
    canImport,
    orderedLayers: mappedLayers,
    totalThicknessMm,
  };
}

/**
 * Suggests a default materialId (or IGNORE_LAYER_VALUE) from a CAD layer name.
 */
export function suggestMaterialForLayerName(layerName: string): string {
  const n = layerName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // Reference / annotation layers default to ignore
  if (/\b(defpoints|cota|cotas|dim|dims|dimension|texto|textos|text|eje|ejes|axis|grid|hatch|achurado|referencia|ref|marco|vineta|titulo|guide|guia)\b/.test(n)) {
    return IGNORE_LAYER_VALUE;
  }
  if (/(yeso|gypsum|volcanita|gyplac|\byc\b)/.test(n)) {
    if (/\brf\b|fuego/.test(n)) return 'ditec-58-yc-rf';
    if (/\brh\b|humed/.test(n)) return 'ditec-59-yc-rh';
    return 'ditec-60-yc-st';
  }
  if (/(fibrocemento|permanit|volcanboard|superboard|\bfc\b)/.test(n)) {
    return 'ditec-16-fibrocemento-1250';
  }
  if (/(osb)/.test(n)) return 'ditec-32-osb';
  if (/(terciado|contrachap|plywood)/.test(n)) return 'iso3-contrachapada-500';
  if (/(estuco|mortero|revoque)/.test(n)) return 'ditec-12-estuco-1800';
  if (/(ceram|porcelanato)/.test(n)) return 'ditec-04-enchape-ceramico';
  if (/(hormigon|concreto|\bha\b|losa)/.test(n)) return 'ditec-21-hormigon-h20';
  if (/(ladrillo|albanileria|block|bloque)/.test(n)) return 'ditec-24-ladrillo-fiscal';
  if (/(lana.*roca|roca)/.test(n)) return 'ditec-27-lana-roca-40';
  if (/(lana.*mineral|lana.*vidrio|lana|aisl|glasswool)/.test(n)) return 'ditec-26-lana-vidrio-11';
  if (/(eps|poliestireno|eifs|plumavit|aislapol)/.test(n)) return 'ditec-09-eps-20';
  if (/(pir|pur|poliuretano)/.test(n)) return 'ditec-37-pir';
  if (/(xps)/.test(n)) return 'ditec-38-xps';
  if (/(camara|aire|air|cavidad)/.test(n)) return 'air-unventilated';
  if (/(35\s*r|r\s*35|cielo.*35)/.test(n)) return 'struct-steel-r35';
  if (/(40\s*r|r\s*40|cielo.*40)/.test(n)) return 'struct-steel-r40';
  if (/(metalcon|perfil|acero|montante|steel)/.test(n)) return 'struct-steel-stud';
  if (/(pie\s*derecho|tabiq|madera|pino|wood|viga)/.test(n)) return 'struct-wood-stud';
  if (/(barrera|polietileno|nylon|film|vapor|tyvek|membrana)/.test(n)) return 'iso5-polietileno-01';
  if (/(zinc|aluzinc|chapa|lata)/.test(n)) return 'iso3-acero';

  // Fallback to a sensible generic default so every geometry layer starts ready
  return 'ditec-60-yc-st';
}

export function buildInitialDxfSettings(parsed: DxfParseResult): DxfImportSettings {
  const layerMaterials: Record<string, string> = {};
  parsed.layers.forEach((l) => {
    layerMaterials[l.name] =
      l.polygonCount > 0 ? suggestMaterialForLayerName(l.name) : IGNORE_LAYER_VALUE;
  });

  // Heuristic orientation guess from overall aspect ratio
  let orientation: 'vertical' | 'horizontal' = 'vertical';
  if (parsed.bounds) {
    const w = parsed.bounds.maxX - parsed.bounds.minX;
    const h = parsed.bounds.maxY - parsed.bounds.minY;
    if (w > h * 1.65) {
      orientation = 'horizontal';
    }
  }

  return {
    unit: parsed.detectedUnit ?? 'mm',
    orientation,
    interiorSide: orientation === 'horizontal' ? 'bottom' : 'left',
    adjacentBoundary: 'exterior',
    layerMaterials,
  };
}

export function buildFreeLayersFromDxf(
  parsed: DxfParseResult,
  settings: DxfImportSettings
): {
  freeLayers: FreeLayer[];
  category: WallCategory;
  heatFlow: HeatFlowDirection;
  adjacentBoundary: AdjacentBoundary;
} {
  const evaluation = evaluateActiveDxfIssues(parsed, settings);
  const ts = Date.now();
  const freeLayers: FreeLayer[] = [];

  evaluation.orderedLayers.forEach((row, idx) => {
    if (row.ignored || !row.material || row.layer.closedCount === 0 || row.thicknessMm <= 0) {
      return;
    }
    const base: FreeLayer = {
      id: `dxf-${ts}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: row.material.defaultName,
      thicknessMm: row.thicknessMm,
      hatch: row.material.hatch,
    };
    freeLayers.push(applyMaterialToLayer(base, row.material, true));
  });

  const isHorizontal = settings.orientation === 'horizontal';
  const heatFlow: HeatFlowDirection = isHorizontal
    ? settings.interiorSide === 'top'
      ? 'descendente'
      : 'ascendente'
    : 'horizontal';
  const category: WallCategory = isHorizontal
    ? heatFlow === 'descendente'
      ? 'losa'
      : 'techumbre'
    : 'perimetral';

  return {
    freeLayers,
    category,
    heatFlow,
    adjacentBoundary: settings.adjacentBoundary,
  };
}
