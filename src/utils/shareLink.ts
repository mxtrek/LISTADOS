import type {
  AssemblySpec,
  BoardLayer,
  FreeLayer,
  FreeLayerHatch,
  HygrothermalClimate,
  VaporValue,
} from '../types/assembly';
import { cloneFreeLayer } from '../data/catalogOptions';
import { FREE_MATERIAL_MAP } from '../data/ditecMaterials';

const HASH_PREFIX = 'd=';
const V1_PREFIX = 'v1.';
const V2_PREFIX = 'v2.';

const VALID_HATCHES = new Set<FreeLayerHatch>([
  'gypsum',
  'gypsum_rf',
  'gypsum_rh',
  'cement',
  'silicate',
  'wood',
  'ceramic',
  'concrete',
  'brick',
  'batting',
  'eps',
  'steel_stud',
  'wood_stud',
  'air',
  'metal',
  'quadro_40x25',
  'adhesive',
]);

const ID_PREFIXES: [string, string][] = [
  ['ditec-', 'd:'],
  ['iso3-', 'i3:'],
  ['iso5-', 'i5:'],
  ['usr-', 'u:'],
  ['struct-', 's:'],
  ['air-', 'a:'],
];

function shortenMaterialId(id: string): string {
  for (const [longPrefix, shortPrefix] of ID_PREFIXES) {
    if (id.startsWith(longPrefix)) {
      return `${shortPrefix}${id.slice(longPrefix.length)}`;
    }
  }
  return id;
}

function expandMaterialId(shortId: string): string {
  for (const [longPrefix, shortPrefix] of ID_PREFIXES) {
    if (shortId.startsWith(shortPrefix)) {
      return `${longPrefix}${shortId.slice(shortPrefix.length)}`;
    }
  }
  return shortId;
}

function buildAutoFreeName(layers: FreeLayer[]): string {
  return layers
    .map((layer) => {
      const base = `${layer.name} ${layer.thicknessMm} mm`;
      const children = layer.children ?? [];
      if (children.length === 0) return base;
      const nested = children.map((c) => `${c.name} ${c.thicknessMm} mm`).join(' + ');
      return `${base} (${nested})`;
    })
    .join(' + ');
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const stream = new Blob([new Uint8Array(bytes)])
      .stream()
      .pipeThrough(new CompressionStream('deflate-raw'));
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

async function decompressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const stream = new Blob([new Uint8Array(bytes)])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'));
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

function compactObject<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as Partial<T>;
}

function sanitizeVapor(value: unknown): VaporValue | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === 'inf') return value;
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value;
  return undefined;
}

function sanitizeFreeLayer(raw: unknown, depth = 0): FreeLayer | null {
  if (depth > 3 || !raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.name !== 'string') return null;
  const thickness =
    typeof obj.thicknessMm === 'number' && Number.isFinite(obj.thicknessMm)
      ? Math.max(0, Math.min(2000, obj.thicknessMm))
      : 0;
  const hatch: FreeLayerHatch =
    typeof obj.hatch === 'string' && VALID_HATCHES.has(obj.hatch as FreeLayerHatch)
      ? (obj.hatch as FreeLayerHatch)
      : 'gypsum';

  const base: FreeLayer = {
    id:
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.slice(0, 64)
        : `shr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: obj.name.slice(0, 140),
    thicknessMm: thickness,
    hatch,
    ...(typeof obj.materialId === 'string' ? { materialId: obj.materialId.slice(0, 80) } : {}),
    ...(typeof obj.lambdaWmK === 'number' && Number.isFinite(obj.lambdaWmK)
      ? { lambdaWmK: obj.lambdaWmK }
      : obj.lambdaWmK === null
      ? { lambdaWmK: null }
      : {}),
    ...(typeof obj.thermalR === 'number' && Number.isFinite(obj.thermalR)
      ? { thermalR: obj.thermalR }
      : obj.thermalR === null
      ? { thermalR: null }
      : {}),
    ...(sanitizeVapor(obj.vaporMu) !== undefined ? { vaporMu: sanitizeVapor(obj.vaporMu) } : {}),
    ...(sanitizeVapor(obj.vaporMuWet) !== undefined
      ? { vaporMuWet: sanitizeVapor(obj.vaporMuWet) }
      : {}),
    ...(typeof obj.vaporSdM === 'number' && Number.isFinite(obj.vaporSdM)
      ? { vaporSdM: obj.vaporSdM }
      : obj.vaporSdM === null
      ? { vaporSdM: null }
      : {}),
    ...(obj.hygroExempt === true ? { hygroExempt: true } : {}),
    ...(obj.allowCavity === true ? { allowCavity: true } : {}),
  };

  if (Array.isArray(obj.children) && obj.children.length > 0) {
    const cleanChildren = obj.children
      .map((child) => sanitizeFreeLayer(child, depth + 1))
      .filter((child): child is FreeLayer => child !== null);
    if (cleanChildren.length > 0) {
      base.children = cleanChildren;
    }
  }

  return cloneFreeLayer(base);
}

function sanitizeBoard(raw: unknown): BoardLayer | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.type !== 'string') return null;
  const thickness =
    typeof obj.thicknessMm === 'number' && Number.isFinite(obj.thicknessMm)
      ? Math.max(0, Math.min(300, obj.thicknessMm))
      : 10;
  return {
    type: obj.type as BoardLayer['type'],
    thicknessMm: thickness,
    ...(typeof obj.label === 'string' ? { label: obj.label.slice(0, 120) } : {}),
  };
}

function sanitizeClimate(raw: unknown): HygrothermalClimate | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.cityId !== 'string' ||
    typeof obj.tiC !== 'number' ||
    typeof obj.hriPct !== 'number' ||
    typeof obj.teC !== 'number' ||
    typeof obj.hrePct !== 'number'
  ) {
    return undefined;
  }
  if (
    !Number.isFinite(obj.tiC) ||
    !Number.isFinite(obj.hriPct) ||
    !Number.isFinite(obj.teC) ||
    !Number.isFinite(obj.hrePct)
  ) {
    return undefined;
  }
  return {
    cityId: obj.cityId.slice(0, 64),
    tiC: obj.tiC,
    hriPct: Math.max(0, Math.min(100, obj.hriPct)),
    teC: obj.teC,
    hrePct: Math.max(0, Math.min(100, obj.hrePct)),
  };
}

/* ------------------------------------------------------------------ */
/* V2 compact tuple encoding + deflate-raw compression                */
/* ------------------------------------------------------------------ */

type CompactLayerExtra = {
  n?: string;
  h?: FreeLayerHatch;
  l?: number | null;
  r?: number | null;
  u?: VaporValue;
  w?: VaporValue;
  s?: number | null;
  x?: 1;
  a?: 1;
  c?: CompactFreeLayer[];
};

type CompactFreeLayer =
  | [string, number]
  | [string, number, CompactLayerExtra];

type CompactBoard = [string, number] | [string, number, string];

interface CompactSpecV2 {
  /** name (omitted when auto-generated from freeLayers) */
  n?: string;
  /** mode: 1 = libres (omitted for listados) */
  m?: 1;
  /** category (omitted for 'perimetral') */
  ct?: AssemblySpec['category'];
  /** coreType */
  cr?: AssemblySpec['coreType'];
  /** coreDepthMm */
  cd?: number;
  /** studConfig (omitted for 'simple') */
  sc?: AssemblySpec['studConfig'];
  /** spacingCm */
  sp?: number;
  /** faceA boards */
  a?: CompactBoard[];
  /** faceB boards */
  b?: CompactBoard[];
  /** insulationType (omitted for 'ninguna') */
  it?: AssemblySpec['insulationType'];
  /** insulationThicknessMm */
  ix?: number;
  /** insulationDensityKgM3 */
  id?: number;
  /** doubleInsulation */
  di?: 1;
  /** eifsThicknessMm */
  ef?: number;
  /** notes */
  nt?: string;
  /** freeLayers */
  l?: CompactFreeLayer[];
  /** freeModeOptions bitmask: 1=fire, 2=acoustic, 4=thermal, 8=hygro */
  o?: number;
  /** climate tuple: [cityId, tiC, hriPct, teC, hrePct] */
  cl?: [string, number, number, number, number];
}

function normNull(v: unknown): unknown {
  return v === undefined ? null : v;
}

function encodeCompactFreeLayer(layer: FreeLayer): CompactFreeLayer {
  const mat = layer.materialId ? FREE_MATERIAL_MAP[layer.materialId] : undefined;
  const extra: CompactLayerExtra = {};

  if (mat) {
    if (layer.name !== mat.defaultName) extra.n = layer.name;
    if (layer.hatch !== mat.hatch) extra.h = layer.hatch;
    if (normNull(layer.lambdaWmK) !== normNull(mat.lambdaWmK)) {
      extra.l = layer.lambdaWmK ?? null;
    }
    if (normNull(layer.thermalR) !== normNull(mat.thermalR)) {
      extra.r = layer.thermalR ?? null;
    }
    if (normNull(layer.vaporMu) !== normNull(mat.vaporMu)) {
      extra.u = layer.vaporMu ?? null;
    }
    if (normNull(layer.vaporMuWet) !== normNull(mat.vaporMuWet)) {
      extra.w = layer.vaporMuWet ?? null;
    }
    if (normNull(layer.vaporSdM) !== normNull(mat.vaporSdM)) {
      extra.s = layer.vaporSdM ?? null;
    }
    if (Boolean(layer.hygroExempt) !== Boolean(mat.hygroExempt)) {
      if (layer.hygroExempt) extra.x = 1;
    }
  } else {
    extra.n = layer.name;
    extra.h = layer.hatch;
    if (layer.lambdaWmK !== undefined) extra.l = layer.lambdaWmK;
    if (layer.thermalR !== undefined && layer.thermalR !== null) extra.r = layer.thermalR;
    if (layer.vaporMu !== undefined && layer.vaporMu !== null) extra.u = layer.vaporMu;
    if (layer.vaporMuWet !== undefined && layer.vaporMuWet !== null) extra.w = layer.vaporMuWet;
    if (layer.vaporSdM !== undefined && layer.vaporSdM !== null) extra.s = layer.vaporSdM;
    if (layer.hygroExempt) extra.x = 1;
  }

  if (layer.allowCavity) extra.a = 1;
  if (layer.children && layer.children.length > 0) {
    extra.c = layer.children.map(encodeCompactFreeLayer);
  }

  const keyId = mat ? shortenMaterialId(mat.id) : '';
  return Object.keys(extra).length > 0
    ? [keyId, layer.thicknessMm, extra]
    : [keyId, layer.thicknessMm];
}

function decodeCompactFreeLayer(raw: unknown, depth = 0): FreeLayer | null {
  if (depth > 3 || !Array.isArray(raw) || raw.length < 2) return null;
  const rawMatId = typeof raw[0] === 'string' ? raw[0] : '';
  const thickness =
    typeof raw[1] === 'number' && Number.isFinite(raw[1])
      ? Math.max(0, Math.min(2000, raw[1]))
      : 0;
  const extra =
    raw.length >= 3 && raw[2] && typeof raw[2] === 'object'
      ? (raw[2] as Record<string, unknown>)
      : {};

  const fullId = rawMatId ? expandMaterialId(rawMatId) : '';
  const mat = fullId ? FREE_MATERIAL_MAP[fullId] : undefined;

  const hatchCandidate =
    typeof extra.h === 'string' && VALID_HATCHES.has(extra.h as FreeLayerHatch)
      ? (extra.h as FreeLayerHatch)
      : mat?.hatch ?? 'gypsum';

  const nameCandidate =
    typeof extra.n === 'string' ? extra.n : mat?.defaultName ?? 'Capa';

  const base: FreeLayer = {
    id: `shr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: nameCandidate.slice(0, 140),
    thicknessMm: thickness,
    hatch: hatchCandidate,
    ...(mat ? { materialId: mat.id } : {}),
    ...(extra.l !== undefined
      ? { lambdaWmK: typeof extra.l === 'number' && Number.isFinite(extra.l) ? extra.l : null }
      : mat
      ? { lambdaWmK: mat.lambdaWmK }
      : {}),
    ...(extra.r !== undefined
      ? { thermalR: typeof extra.r === 'number' && Number.isFinite(extra.r) ? extra.r : null }
      : mat?.thermalR !== undefined
      ? { thermalR: mat.thermalR }
      : {}),
    ...(extra.u !== undefined
      ? { vaporMu: sanitizeVapor(extra.u) ?? null }
      : mat?.vaporMu !== undefined
      ? { vaporMu: mat.vaporMu }
      : {}),
    ...(extra.w !== undefined
      ? { vaporMuWet: sanitizeVapor(extra.w) ?? null }
      : mat?.vaporMuWet !== undefined
      ? { vaporMuWet: mat.vaporMuWet }
      : {}),
    ...(extra.s !== undefined
      ? { vaporSdM: typeof extra.s === 'number' && Number.isFinite(extra.s) ? extra.s : null }
      : mat?.vaporSdM !== undefined
      ? { vaporSdM: mat.vaporSdM }
      : {}),
    ...(extra.x === 1 || (extra.x === undefined && mat?.hygroExempt) ? { hygroExempt: true } : {}),
    ...(extra.a === 1 ? { allowCavity: true } : {}),
  };

  if (Array.isArray(extra.c) && extra.c.length > 0) {
    const children = extra.c
      .map((child) => decodeCompactFreeLayer(child, depth + 1))
      .filter((child): child is FreeLayer => child !== null);
    if (children.length > 0) {
      base.children = children;
    }
  }

  return cloneFreeLayer(base, true);
}

function encodeCompactBoard(b: BoardLayer): CompactBoard {
  return b.label ? [b.type, b.thicknessMm, b.label] : [b.type, b.thicknessMm];
}

function decodeCompactBoard(raw: unknown): BoardLayer | null {
  if (!Array.isArray(raw) || raw.length < 2 || typeof raw[0] !== 'string') return null;
  const thickness =
    typeof raw[1] === 'number' && Number.isFinite(raw[1])
      ? Math.max(0, Math.min(300, raw[1]))
      : 10;
  return {
    type: raw[0] as BoardLayer['type'],
    thicknessMm: thickness,
    ...(typeof raw[2] === 'string' ? { label: raw[2].slice(0, 120) } : {}),
  };
}

function buildCompactPayloadV2(spec: AssemblySpec): CompactSpecV2 {
  const isFree = spec.mode === 'libres';
  const payload: CompactSpecV2 = {};

  if (isFree) {
    payload.m = 1;
    const layers = spec.freeLayers ?? [];
    payload.l = layers.map(encodeCompactFreeLayer);
    const trimmedName = spec.name?.trim() ?? '';
    if (trimmedName && trimmedName !== buildAutoFreeName(layers)) {
      payload.n = trimmedName;
    }
    if (spec.freeModeOptions) {
      const mask =
        (spec.freeModeOptions.verifyFire ? 1 : 0) |
        (spec.freeModeOptions.verifyAcoustic ? 2 : 0) |
        (spec.freeModeOptions.verifyThermal ? 4 : 0) |
        (spec.freeModeOptions.hygrothermalCalc ? 8 : 0);
      payload.o = mask;
    }
  } else {
    if (spec.name?.trim()) payload.n = spec.name.trim();
    if (spec.category && spec.category !== 'perimetral') payload.ct = spec.category;
    payload.cr = spec.coreType;
    if (spec.coreDepthMm) payload.cd = spec.coreDepthMm;
    if (spec.studConfig && spec.studConfig !== 'simple') payload.sc = spec.studConfig;
    if (spec.spacingCm) payload.sp = spec.spacingCm;
    if (spec.faceABoards.length > 0) payload.a = spec.faceABoards.map(encodeCompactBoard);
    if (spec.faceBBoards.length > 0) payload.b = spec.faceBBoards.map(encodeCompactBoard);
    if (spec.insulationType && spec.insulationType !== 'ninguna') {
      payload.it = spec.insulationType;
      if (spec.insulationThicknessMm) payload.ix = spec.insulationThicknessMm;
      if (spec.insulationDensityKgM3 !== null && spec.insulationDensityKgM3 !== undefined) {
        payload.id = spec.insulationDensityKgM3;
      }
      if (spec.doubleInsulation) payload.di = 1;
    }
    if (spec.eifsThicknessMm && spec.eifsThicknessMm > 0) payload.ef = spec.eifsThicknessMm;
  }

  if (spec.notes?.trim()) payload.nt = spec.notes.trim();
  if (spec.climate) {
    payload.cl = [
      spec.climate.cityId,
      spec.climate.tiC,
      spec.climate.hriPct,
      spec.climate.teC,
      spec.climate.hrePct,
    ];
  }

  return payload;
}

function parseCompactPayloadV2(parsed: unknown): AssemblySpec | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;
  const isFree = obj.m === 1;

  const freeLayers = isFree && Array.isArray(obj.l)
    ? obj.l
        .map((item) => decodeCompactFreeLayer(item))
        .filter((item): item is FreeLayer => item !== null)
    : undefined;

  const faceABoards = Array.isArray(obj.a)
    ? obj.a.map(decodeCompactBoard).filter((b): b is BoardLayer => b !== null)
    : [];
  const faceBBoards = Array.isArray(obj.b)
    ? obj.b.map(decodeCompactBoard).filter((b): b is BoardLayer => b !== null)
    : [];

  let climate: HygrothermalClimate | undefined;
  if (Array.isArray(obj.cl) && obj.cl.length === 5 && typeof obj.cl[0] === 'string') {
    const [, tiC, hriPct, teC, hrePct] = obj.cl;
    climate = sanitizeClimate({
      cityId: obj.cl[0],
      tiC,
      hriPct,
      teC,
      hrePct,
    });
  }

  const freeModeOptions =
    typeof obj.o === 'number' && Number.isFinite(obj.o)
      ? {
          verifyFire: Boolean(obj.o & 1),
          verifyAcoustic: Boolean(obj.o & 2),
          verifyThermal: Boolean(obj.o & 4),
          hygrothermalCalc: Boolean(obj.o & 8),
        }
      : undefined;

  const rawName = typeof obj.n === 'string' && obj.n.trim() ? obj.n.trim().slice(0, 200) : '';
  const name =
    rawName ||
    (isFree && freeLayers && freeLayers.length > 0
      ? buildAutoFreeName(freeLayers)
      : 'Detalle compartido');

  return {
    id: `shared-${Date.now()}`,
    code: '',
    name,
    category:
      obj.ct === 'divisorio' ||
      obj.ct === 'interior' ||
      obj.ct === 'perimetral' ||
      obj.ct === 'estructural'
        ? obj.ct
        : 'perimetral',
    coreType:
      typeof obj.cr === 'string'
        ? (obj.cr as AssemblySpec['coreType'])
        : 'acero',
    coreDepthMm:
      typeof obj.cd === 'number' && Number.isFinite(obj.cd)
        ? Math.max(0, Math.min(1000, obj.cd))
        : 0,
    studConfig:
      obj.sc === 'simple' ||
      obj.sc === 'doble' ||
      obj.sc === 'zigzag' ||
      obj.sc === 'trebolillo' ||
      obj.sc === 'macizo'
        ? obj.sc
        : 'simple',
    spacingCm:
      typeof obj.sp === 'number' && Number.isFinite(obj.sp)
        ? Math.max(0, Math.min(300, obj.sp))
        : 0,
    faceABoards,
    faceBBoards,
    insulationType:
      typeof obj.it === 'string'
        ? (obj.it as AssemblySpec['insulationType'])
        : 'ninguna',
    insulationThicknessMm:
      typeof obj.ix === 'number' && Number.isFinite(obj.ix)
        ? Math.max(0, Math.min(1000, obj.ix))
        : 0,
    insulationDensityKgM3:
      typeof obj.id === 'number' && Number.isFinite(obj.id) ? obj.id : null,
    ...(obj.di === 1 ? { doubleInsulation: true } : {}),
    ...(typeof obj.ef === 'number' && Number.isFinite(obj.ef) && obj.ef > 0
      ? { eifsThicknessMm: Math.min(500, obj.ef) }
      : {}),
    ...(typeof obj.nt === 'string' && obj.nt.trim()
      ? { notes: obj.nt.trim().slice(0, 1000) }
      : {}),
    ...(isFree ? { mode: 'libres' as const, freeLayers: freeLayers ?? [] } : {}),
    ...(freeModeOptions ? { freeModeOptions } : {}),
    ...(climate ? { climate } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* V1 legacy fallback encoding/decoding                               */
/* ------------------------------------------------------------------ */

function compactFreeLayerV1(layer: FreeLayer): Partial<FreeLayer> {
  const clean: Partial<FreeLayer> = compactObject({
    id: layer.id,
    name: layer.name,
    thicknessMm: layer.thicknessMm,
    hatch: layer.hatch,
    materialId: layer.materialId,
    lambdaWmK: layer.lambdaWmK,
    thermalR: layer.thermalR,
    vaporMu: layer.vaporMu,
    vaporMuWet: layer.vaporMuWet,
    vaporSdM: layer.vaporSdM,
    hygroExempt: layer.hygroExempt || undefined,
    allowCavity: layer.allowCavity || undefined,
  });
  if (layer.children && layer.children.length > 0) {
    clean.children = layer.children.map((child) => compactFreeLayerV1(child) as FreeLayer);
  }
  return clean;
}

export function encodeSpecToToken(spec: AssemblySpec): string {
  const payload = compactObject({
    name: spec.name,
    category: spec.category,
    coreType: spec.coreType,
    coreDepthMm: spec.coreDepthMm,
    studConfig: spec.studConfig,
    spacingCm: spec.spacingCm,
    faceABoards: spec.faceABoards.map((b) =>
      compactObject({ type: b.type, thicknessMm: b.thicknessMm, label: b.label })
    ),
    faceBBoards: spec.faceBBoards.map((b) =>
      compactObject({ type: b.type, thicknessMm: b.thicknessMm, label: b.label })
    ),
    insulationType: spec.insulationType,
    insulationThicknessMm: spec.insulationThicknessMm,
    insulationDensityKgM3: spec.insulationDensityKgM3,
    doubleInsulation: spec.doubleInsulation || undefined,
    eifsThicknessMm: spec.eifsThicknessMm || undefined,
    notes: spec.notes?.trim() ? spec.notes.trim() : undefined,
    mode: spec.mode === 'libres' ? 'libres' : undefined,
    freeLayers:
      spec.mode === 'libres' && spec.freeLayers
        ? spec.freeLayers.map((l) => compactFreeLayerV1(l))
        : undefined,
    freeModeOptions: spec.mode === 'libres' ? spec.freeModeOptions : undefined,
    climate: spec.climate,
  });

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return `${V1_PREFIX}${bytesToBase64Url(bytes)}`;
}

function parseLegacyV1(parsed: unknown): AssemblySpec | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;

  if (
    typeof obj.coreType !== 'string' ||
    !Array.isArray(obj.faceABoards) ||
    !Array.isArray(obj.faceBBoards)
  ) {
    return null;
  }

  const faceABoards = obj.faceABoards
    .map((b) => sanitizeBoard(b))
    .filter((b): b is BoardLayer => b !== null);
  const faceBBoards = obj.faceBBoards
    .map((b) => sanitizeBoard(b))
    .filter((b): b is BoardLayer => b !== null);

  const freeLayers = Array.isArray(obj.freeLayers)
    ? obj.freeLayers
        .map((l) => sanitizeFreeLayer(l))
        .filter((l): l is FreeLayer => l !== null)
    : undefined;

  const mode = obj.mode === 'libres' ? 'libres' : 'listados';

  const rawOpts = obj.freeModeOptions as Record<string, unknown> | undefined;
  const freeModeOptions =
    rawOpts && typeof rawOpts === 'object'
      ? {
          verifyFire: Boolean(rawOpts.verifyFire),
          verifyAcoustic: Boolean(rawOpts.verifyAcoustic),
          verifyThermal: Boolean(rawOpts.verifyThermal),
          hygrothermalCalc: Boolean(rawOpts.hygrothermalCalc),
        }
      : undefined;

  return {
    id: `shared-${Date.now()}`,
    code: '',
    name:
      typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim().slice(0, 200)
        : 'Detalle compartido',
    category:
      obj.category === 'divisorio' ||
      obj.category === 'interior' ||
      obj.category === 'perimetral' ||
      obj.category === 'estructural'
        ? obj.category
        : 'perimetral',
    coreType: obj.coreType as AssemblySpec['coreType'],
    coreDepthMm:
      typeof obj.coreDepthMm === 'number' && Number.isFinite(obj.coreDepthMm)
        ? Math.max(0, Math.min(1000, obj.coreDepthMm))
        : 0,
    studConfig:
      obj.studConfig === 'simple' ||
      obj.studConfig === 'doble' ||
      obj.studConfig === 'zigzag' ||
      obj.studConfig === 'trebolillo' ||
      obj.studConfig === 'macizo'
        ? obj.studConfig
        : 'simple',
    spacingCm:
      typeof obj.spacingCm === 'number' && Number.isFinite(obj.spacingCm)
        ? Math.max(0, Math.min(300, obj.spacingCm))
        : 0,
    faceABoards,
    faceBBoards,
    insulationType:
      typeof obj.insulationType === 'string'
        ? (obj.insulationType as AssemblySpec['insulationType'])
        : 'ninguna',
    insulationThicknessMm:
      typeof obj.insulationThicknessMm === 'number' && Number.isFinite(obj.insulationThicknessMm)
        ? Math.max(0, Math.min(1000, obj.insulationThicknessMm))
        : 0,
    insulationDensityKgM3:
      typeof obj.insulationDensityKgM3 === 'number' && Number.isFinite(obj.insulationDensityKgM3)
        ? obj.insulationDensityKgM3
        : null,
    ...(obj.doubleInsulation === true ? { doubleInsulation: true } : {}),
    ...(typeof obj.eifsThicknessMm === 'number' &&
    Number.isFinite(obj.eifsThicknessMm) &&
    obj.eifsThicknessMm > 0
      ? { eifsThicknessMm: Math.min(500, obj.eifsThicknessMm) }
      : {}),
    ...(typeof obj.notes === 'string' && obj.notes.trim()
      ? { notes: obj.notes.trim().slice(0, 1000) }
      : {}),
    ...(mode === 'libres' ? { mode: 'libres', freeLayers: freeLayers ?? [] } : {}),
    ...(freeModeOptions ? { freeModeOptions } : {}),
    ...(sanitizeClimate(obj.climate) ? { climate: sanitizeClimate(obj.climate) } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                         */
/* ------------------------------------------------------------------ */

export async function buildShareUrlAsync(spec: AssemblySpec): Promise<string> {
  const baseUrl = window.location.href.split('#')[0].split('?')[0];
  const compactJson = JSON.stringify(buildCompactPayloadV2(spec));
  const compactBytes = new TextEncoder().encode(compactJson);
  const compressed = await compressDeflateRaw(compactBytes);

  if (compressed && compressed.length < compactBytes.length) {
    return `${baseUrl}#${HASH_PREFIX}${V2_PREFIX}${bytesToBase64Url(compressed)}`;
  }

  // Fallback: uncompressed compact V2 JSON (still far smaller than V1)
  return `${baseUrl}#${HASH_PREFIX}${V2_PREFIX}u.${bytesToBase64Url(compactBytes)}`;
}

export function buildShareUrl(spec: AssemblySpec): string {
  const baseUrl = window.location.href.split('#')[0].split('?')[0];
  const compactJson = JSON.stringify(buildCompactPayloadV2(spec));
  const compactBytes = new TextEncoder().encode(compactJson);
  return `${baseUrl}#${HASH_PREFIX}${V2_PREFIX}u.${bytesToBase64Url(compactBytes)}`;
}

export function decodeSpecFromHash(hash: string): AssemblySpec | null {
  if (!hash) return null;
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(cleaned);
  const token = params.get('d');
  if (!token) return null;

  try {
    if (token.startsWith(`${V2_PREFIX}u.`)) {
      const rawBytes = base64UrlToBytes(token.slice(V2_PREFIX.length + 2));
      const json = new TextDecoder().decode(rawBytes);
      return parseCompactPayloadV2(JSON.parse(json));
    }
    if (token.startsWith(V1_PREFIX)) {
      const rawBytes = base64UrlToBytes(token.slice(V1_PREFIX.length));
      const json = new TextDecoder().decode(rawBytes);
      return parseLegacyV1(JSON.parse(json));
    }
    return null;
  } catch {
    return null;
  }
}

export async function decodeSpecFromHashAsync(hash: string): Promise<AssemblySpec | null> {
  if (!hash) return null;
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(cleaned);
  const token = params.get('d');
  if (!token) return null;

  try {
    if (token.startsWith(V2_PREFIX) && !token.startsWith(`${V2_PREFIX}u.`)) {
      const compressedBytes = base64UrlToBytes(token.slice(V2_PREFIX.length));
      const decompressed = await decompressDeflateRaw(compressedBytes);
      if (!decompressed) return null;
      const json = new TextDecoder().decode(decompressed);
      return parseCompactPayloadV2(JSON.parse(json));
    }
    return decodeSpecFromHash(hash);
  } catch {
    return null;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframe/clipboard contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
