import type {
  AssemblySpec,
  BoardLayer,
  FreeLayer,
  FreeLayerHatch,
  HygrothermalClimate,
  VaporValue,
} from '../types/assembly';
import { cloneFreeLayer } from '../data/catalogOptions';

const HASH_PREFIX = 'd=';
const TOKEN_VERSION = 'v1.';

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
  'steel_r35',
  'steel_r40',
  'wood_stud',
  'air',
  'metal',
  'quadro_40x25',
  'adhesive',
]);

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

function compactObject<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as Partial<T>;
}

function compactFreeLayer(layer: FreeLayer): Partial<FreeLayer> {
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
    spacingCm: layer.spacingCm && layer.spacingCm > 0 ? layer.spacingCm : undefined,
  });
  if (layer.children && layer.children.length > 0) {
    clean.children = layer.children.map((child) => compactFreeLayer(child) as FreeLayer);
  }
  return clean;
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
    ...(typeof obj.spacingCm === 'number' && Number.isFinite(obj.spacingCm) && obj.spacingCm > 0
      ? { spacingCm: Math.max(10, Math.min(300, Math.round(obj.spacingCm))) }
      : {}),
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
        ? spec.freeLayers.map((l) => compactFreeLayer(l))
        : undefined,
    freeModeOptions: spec.mode === 'libres' ? spec.freeModeOptions : undefined,
    climate: spec.climate,
  });

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return `${TOKEN_VERSION}${bytesToBase64Url(bytes)}`;
}

export function buildShareUrl(spec: AssemblySpec): string {
  const baseUrl = window.location.href.split('#')[0].split('?')[0];
  const token = encodeSpecToToken(spec);
  return `${baseUrl}#${HASH_PREFIX}${token}`;
}

export function decodeSpecFromHash(hash: string): AssemblySpec | null {
  if (!hash) return null;
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(cleaned);
  const token = params.get('d');
  if (!token || !token.startsWith(TOKEN_VERSION)) return null;

  try {
    const rawBytes = base64UrlToBytes(token.slice(TOKEN_VERSION.length));
    const json = new TextDecoder().decode(rawBytes);
    const parsed: unknown = JSON.parse(json);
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
    const heatFlow: NonNullable<AssemblySpec['freeModeOptions']>['heatFlow'] =
      rawOpts?.heatFlow === 'horizontal' ||
      rawOpts?.heatFlow === 'ascendente' ||
      rawOpts?.heatFlow === 'descendente'
        ? rawOpts.heatFlow
        : undefined;
    const adjacentBoundary: NonNullable<AssemblySpec['freeModeOptions']>['adjacentBoundary'] =
      rawOpts?.adjacentBoundary === 'exterior' || rawOpts?.adjacentBoundary === 'interior'
        ? rawOpts.adjacentBoundary
        : undefined;
    const freeModeOptions =
      rawOpts && typeof rawOpts === 'object'
        ? {
            verifyFire: Boolean(rawOpts.verifyFire),
            verifyAcoustic: Boolean(rawOpts.verifyAcoustic),
            verifyThermal: Boolean(rawOpts.verifyThermal),
            hygrothermalCalc: Boolean(rawOpts.hygrothermalCalc),
            ...(heatFlow ? { heatFlow } : {}),
            ...(adjacentBoundary ? { adjacentBoundary } : {}),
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
        obj.category === 'estructural' ||
        obj.category === 'cielo' ||
        obj.category === 'losa' ||
        obj.category === 'entrepiso' ||
        obj.category === 'techumbre'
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
