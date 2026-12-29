import type {
  AssemblySpec,
  BuildingElementPosition,
  SavedAssembly,
} from '../types/assembly';
import { isHorizontalCategory } from '../data/catalogOptions';
import { findCityOrMacro, resolveSurfaceResistances } from '../data/hygrothermal';

export interface BuildingPositionOption {
  value: BuildingElementPosition;
  label: string;
  shortLabel: string;
  order: number;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  description: string;
}

export const BUILDING_POSITION_OPTIONS: BuildingPositionOption[] = [
  {
    value: 'techumbre',
    label: 'Techumbre / cubierta',
    shortLabel: 'Techumbre',
    order: 1,
    color: '#0284c7',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-300',
    description: 'Envolvente superior en contacto con el exterior',
  },
  {
    value: 'cielo',
    label: 'Cielo',
    shortLabel: 'Cielo',
    order: 2,
    color: '#0891b2',
    bgClass: 'bg-cyan-50',
    textClass: 'text-cyan-800',
    borderClass: 'border-cyan-300',
    description: 'Cierre horizontal bajo techumbre o entrepiso',
  },
  {
    value: 'muro_perimetral',
    label: 'Muro perimetral / fachada',
    shortLabel: 'Muro perimetral',
    order: 3,
    color: '#1d4ed8',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-300',
    description: 'Envolvente vertical exterior (fachada)',
  },
  {
    value: 'muro_medianero',
    label: 'Muro medianero',
    shortLabel: 'Medianero',
    order: 4,
    color: '#b45309',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-300',
    description: 'Muro en deslinde / adosamiento con propiedad vecina',
  },
  {
    value: 'muro_cortafuego',
    label: 'Muro estructural / cortafuego',
    shortLabel: 'Cortafuego / Est.',
    order: 5,
    color: '#b91c1c',
    bgClass: 'bg-red-50',
    textClass: 'text-red-800',
    borderClass: 'border-red-300',
    description: 'Muro interior resistente o sectorización contra fuego',
  },
  {
    value: 'muro_interior',
    label: 'Muro interior / tabique divisorio',
    shortLabel: 'Muro interior',
    order: 6,
    color: '#475569',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-800',
    borderClass: 'border-slate-300',
    description: 'Tabique divisorio o separación entre recintos',
  },
  {
    value: 'entrepiso',
    label: 'Entrepiso / losa interior',
    shortLabel: 'Entrepiso',
    order: 7,
    color: '#6d28d9',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-300',
    description: 'Losa o estructura horizontal entre pisos',
  },
  {
    value: 'piso_ventilado',
    label: 'Piso ventilado / losa exterior',
    shortLabel: 'Piso ventilado',
    order: 8,
    color: '#047857',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-300',
    description: 'Piso horizontal con aire exterior abajo',
  },
  {
    value: 'otro',
    label: 'Otro / complementario',
    shortLabel: 'Otro',
    order: 9,
    color: '#64748b',
    bgClass: 'bg-slate-50',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-200',
    description: 'Elemento especial o complementario del proyecto',
  },
];

export const BUILDING_POSITION_MAP: Record<BuildingElementPosition, BuildingPositionOption> =
  Object.fromEntries(BUILDING_POSITION_OPTIONS.map((o) => [o.value, o])) as Record<
    BuildingElementPosition,
    BuildingPositionOption
  >;

export const PROJECT_USE_SUGGESTIONS: string[] = [
  'Vivienda unifamiliar',
  'Edificio habitacional',
  'Equipamiento',
  'Educación',
  'Salud',
  'Oficinas',
  'Comercio',
  'Industrial / bodega',
];

export interface ProjectMeta {
  name: string;
  floors?: number;
  city?: string;
  use?: string;
}

export const PROJECTS_STORAGE_KEY = 'escantillon_projects_v1';

export function normalizeProjectKey(name?: string | null): string {
  return (name ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function loadProjectMetaMap(): Record<string, ProjectMeta> {
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, ProjectMeta>;
  } catch {
    return {};
  }
}

export function saveProjectMetaMap(map: Record<string, ProjectMeta>): void {
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function inferPositionFromSpec(spec: AssemblySpec): BuildingElementPosition {
  const nameLower = `${spec.name} ${spec.notes ?? ''}`.toLowerCase();
  if (nameLower.includes('medianer')) return 'muro_medianero';
  if (nameLower.includes('cortafuego')) return 'muro_cortafuego';

  const surf = resolveSurfaceResistances(spec);
  if (isHorizontalCategory(spec.category)) {
    if (spec.category === 'cielo') return 'cielo';
    if (surf.adjacentBoundary === 'exterior') {
      return surf.heatFlow === 'descendente' ? 'piso_ventilado' : 'techumbre';
    }
    return 'entrepiso';
  }

  if (spec.category === 'perimetral') return 'muro_perimetral';
  if (spec.category === 'estructural') return 'muro_cortafuego';
  if (spec.category === 'interior' || spec.category === 'divisorio') return 'muro_interior';
  return 'muro_perimetral';
}

export function getEffectivePosition(entry: SavedAssembly): BuildingElementPosition {
  const explicit = entry.externalReport?.elementPosition;
  if (explicit && BUILDING_POSITION_MAP[explicit]) return explicit;
  return inferPositionFromSpec(entry.spec);
}

export function sortEntriesByPosition(entries: SavedAssembly[]): SavedAssembly[] {
  return [...entries].sort((a, b) => {
    const posA = BUILDING_POSITION_MAP[getEffectivePosition(a)].order;
    const posB = BUILDING_POSITION_MAP[getEffectivePosition(b)].order;
    if (posA !== posB) return posA - posB;
    return a.spec.name.localeCompare(b.spec.name, 'es');
  });
}

export function resolveProjectMeta(
  projectName: string,
  entries: SavedAssembly[],
  metaMap: Record<string, ProjectMeta>
): ProjectMeta {
  const key = normalizeProjectKey(projectName);
  const stored = metaMap[key];

  let floors = stored?.floors;
  let city = stored?.city;
  let use = stored?.use;

  for (const e of entries) {
    const rep = e.externalReport;
    if (!floors && rep?.projectFloors && rep.projectFloors > 0) {
      floors = rep.projectFloors;
    }
    if (!city && rep?.projectCity?.trim()) {
      city = rep.projectCity.trim();
    }
    if (!use && rep?.projectUse?.trim()) {
      use = rep.projectUse.trim();
    }
  }

  if (!city) {
    for (const e of entries) {
      const cityId = e.spec.climate?.cityId;
      if (!cityId) continue;
      const loc = findCityOrMacro(cityId);
      if (loc.kind === 'city' && loc.city) {
        city = loc.city.label;
        break;
      }
    }
  }

  return {
    name: stored?.name?.trim() || projectName.trim(),
    floors: floors && floors > 0 ? floors : 1,
    city: city || '',
    use: use || '',
  };
}
