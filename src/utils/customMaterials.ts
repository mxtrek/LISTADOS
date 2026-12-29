import type { FreeLayerHatch, VaporValue } from '../types/assembly';
import {
  sanitizeSourceUrl,
  type DitecMaterialEntry,
} from '../data/ditecMaterials';

export const CUSTOM_MATERIALS_STORAGE_KEY = 'escantillon_custom_materials_v1';
export const CUSTOM_MATERIALS_EXPORT_FORMAT = 'soluciones-constructivas-materiales';

const VALID_HATCHES = new Set<FreeLayerHatch>([
  'concrete',
  'brick',
  'eps',
  'batting',
  'gypsum',
  'gypsum_rf',
  'gypsum_rh',
  'cement',
  'silicate',
  'wood',
  'ceramic',
  'steel_stud',
  'steel_r35',
  'steel_r40',
  'wood_stud',
  'air',
  'metal',
  'quadro_40x25',
  'adhesive',
]);

function normalizeVapor(raw: unknown): VaporValue {
  if (raw === 'inf') return 'inf';
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0) return raw;
  return null;
}

export function normalizeCustomMaterial(
  raw: unknown,
  fallbackIdSuffix = ''
): DitecMaterialEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const nameRaw =
    typeof obj.defaultName === 'string' && obj.defaultName.trim()
      ? obj.defaultName.trim()
      : typeof obj.label === 'string' && obj.label.trim()
      ? obj.label.trim()
      : '';
  if (!nameRaw) return null;

  const thickness = Number(obj.defaultThicknessMm);
  const safeThickness =
    Number.isFinite(thickness) && thickness > 0 ? Math.round(thickness * 100) / 100 : 10;

  const rawHatch = obj.hatch as FreeLayerHatch;
  const hatch: FreeLayerHatch = VALID_HATCHES.has(rawHatch) ? rawHatch : 'gypsum';

  const idRaw =
    typeof obj.id === 'string' && obj.id.startsWith('custom-')
      ? obj.id
      : `custom-${Date.now().toString(36)}-${fallbackIdSuffix || Math.random().toString(36).slice(2, 6)}`;

  const lambda =
    typeof obj.lambdaWmK === 'number' && Number.isFinite(obj.lambdaWmK) && obj.lambdaWmK > 0
      ? obj.lambdaWmK
      : null;

  const thermalR =
    typeof obj.thermalR === 'number' && Number.isFinite(obj.thermalR) && obj.thermalR >= 0
      ? obj.thermalR
      : null;

  const vaporSdM =
    typeof obj.vaporSdM === 'number' && Number.isFinite(obj.vaporSdM) && obj.vaporSdM >= 0
      ? obj.vaporSdM
      : null;

  const densityLabel =
    typeof obj.densityLabel === 'string' && obj.densityLabel.trim()
      ? obj.densityLabel.trim()
      : undefined;

  const source =
    typeof obj.source === 'string' && obj.source.trim() ? obj.source.trim() : undefined;

  const sourceUrl =
    typeof obj.sourceUrl === 'string' ? sanitizeSourceUrl(obj.sourceUrl) : undefined;

  const note =
    typeof obj.note === 'string' && obj.note.trim() ? obj.note.trim() : undefined;

  const label =
    typeof obj.label === 'string' && obj.label.trim() ? obj.label.trim() : nameRaw;

  return {
    id: idRaw,
    label,
    defaultName: nameRaw,
    group: 'Materiales propios',
    hatch,
    defaultThicknessMm: safeThickness,
    lambdaWmK: lambda,
    thermalR,
    vaporMu: normalizeVapor(obj.vaporMu),
    vaporMuWet: normalizeVapor(obj.vaporMuWet),
    vaporSdM,
    densityLabel,
    hygroExempt: Boolean(obj.hygroExempt),
    source,
    sourceUrl,
    note,
    isCustom: true,
    savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
  };
}

export function loadCustomMaterials(): DitecMaterialEntry[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_MATERIALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item, idx) => normalizeCustomMaterial(item, String(idx)))
      .filter((x): x is DitecMaterialEntry => x !== null);
  } catch {
    return [];
  }
}

export function saveCustomMaterials(items: DitecMaterialEntry[]): boolean {
  try {
    window.localStorage.setItem(CUSTOM_MATERIALS_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function parseImportedMaterialsJson(raw: unknown): DitecMaterialEntry[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.materials)) {
      list = obj.materials;
    } else if (obj.material && typeof obj.material === 'object') {
      list = [obj.material];
    } else if (typeof obj.defaultName === 'string' || typeof obj.label === 'string') {
      list = [obj];
    }
  }
  const stamp = Date.now().toString(36);
  return list
    .map((entry, idx) => {
      if (!entry || typeof entry !== 'object') return null;
      const cloned = {
        ...(entry as Record<string, unknown>),
        id: `custom-imp-${stamp}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        savedAt: new Date().toISOString(),
      };
      return normalizeCustomMaterial(cloned, String(idx));
    })
    .filter((x): x is DitecMaterialEntry => x !== null);
}

export function triggerCustomMaterialsDownload(items: DitecMaterialEntry[]): void {
  const payload = {
    format: CUSTOM_MATERIALS_EXPORT_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    materials: items,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `materiales-propios-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
