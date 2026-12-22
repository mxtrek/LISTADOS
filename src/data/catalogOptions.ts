import type {
  AssemblySpec,
  BoardFamily,
  BoardType,
  CoreType,
  InsulationType,
  StudConfig,
  WallCategory,
} from '../types/assembly';

const BASE_URL = import.meta.env.BASE_URL;

export const PDF_PATHS = {
  fire: `${BASE_URL}assets/aistudio/00_Listado-Oficial-de-Comportamiento-al-Fuego-de-Elementos-y-Componentes-de-la-Construccion_-ED17-2025-NVO_1896a125.pdf`,
  acoustic: `${BASE_URL}assets/aistudio/LISTADO-OFICIAL-VIGENTE-LOSCAA-2024_73431056.pdf`,
  thermal: `${BASE_URL}assets/aistudio/LOSCAT_E14_MAYO_2026_compressed_617f7d7a.pdf`,
} as const;

export const LOGO_PATH = `${BASE_URL}assets/aistudio/image_c35b913b.png`;

export interface CoreOption {
  value: CoreType;
  label: string;
  shortLabel: string;
  typicalDepthsMm: number[];
  supportsSpacing: boolean;
  supportsConfig: boolean;
  defaultDepthMm: number;
  lambdaWmK: number;
  densityLabel: string;
}

export const CORE_OPTIONS: CoreOption[] = [
  {
    value: 'acero',
    label: 'Acero galvanizado (perfiles C/U)',
    shortLabel: 'Acero C/U',
    typicalDepthsMm: [38, 40, 60, 75, 90, 100, 150],
    supportsSpacing: true,
    supportsConfig: true,
    defaultDepthMm: 90,
    lambdaWmK: 50,
    densityLabel: 'Metalcon / Volcometal / Knauf',
  },
  {
    value: 'madera',
    label: 'Madera (pino radiata / IPV)',
    shortLabel: 'Madera',
    typicalDepthsMm: [45, 65, 70, 90, 94, 114, 140],
    supportsSpacing: true,
    supportsConfig: true,
    defaultDepthMm: 70,
    lambdaWmK: 0.13,
    densityLabel: 'Pino cepillado / impregnado',
  },
  {
    value: 'hormigon',
    label: 'Hormigón armado',
    shortLabel: 'Hormigón A.',
    typicalDepthsMm: [100, 110, 140, 150, 180, 200],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 110,
    lambdaWmK: 1.63,
    densityLabel: 'H.A. G20–G30 · 2.400 kg/m³',
  },
  {
    value: 'albanileria',
    label: 'Albañilería ladrillo cerámico',
    shortLabel: 'Ladrillo',
    typicalDepthsMm: [90, 140, 154, 190],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 140,
    lambdaWmK: 0.56,
    densityLabel: 'Santiago / Santiagote',
  },
  {
    value: 'bloque_hormigon',
    label: 'Bloque hueco de hormigón',
    shortLabel: 'Bloque H.',
    typicalDepthsMm: [90, 140, 190],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 140,
    lambdaWmK: 0.85,
    densityLabel: 'Graublock / Tipo A–B',
  },
  {
    value: 'panel_eps',
    label: 'Panel EPS con perfiles / malla (Partition Wall / Covintec)',
    shortLabel: 'Panel EPS',
    typicalDepthsMm: [40, 55, 60, 80, 90, 100],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 60,
    lambdaWmK: 0.041,
    densityLabel: 'Poliestireno 10–20 kg/m³',
  },
  {
    value: 'panel_sip',
    label: 'Panel SIP / sándwich aislado',
    shortLabel: 'SIP / Sándwich',
    typicalDepthsMm: [50, 56, 80, 90, 100],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 90,
    lambdaWmK: 0.038,
    densityLabel: 'EPS / PIR / Lana roca',
  },
  {
    value: 'icf',
    label: 'Bloque aislante ICF (EPS + hormigón)',
    shortLabel: 'ICF',
    typicalDepthsMm: [150, 203],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 150,
    lambdaWmK: 0.042,
    densityLabel: 'Encofrado EPS 23 kg/m³ + H20',
  },
  {
    value: 'sin_nucleo',
    label: 'Sin estructura (tabique laminado / autoportante)',
    shortLabel: 'Sin estructura',
    typicalDepthsMm: [0, 10, 35],
    supportsSpacing: false,
    supportsConfig: false,
    defaultDepthMm: 0,
    lambdaWmK: 0.25,
    densityLabel: 'Panelgyp / Triple placa adherida',
  },
];

export const STUD_CONFIG_OPTIONS: { value: StudConfig; label: string; description: string }[] = [
  { value: 'simple', label: 'Simple', description: 'Una línea de montantes' },
  { value: 'doble', label: 'Doble estructura', description: 'Dos bastidores independientes' },
  { value: 'zigzag', label: 'Zigzag (alternado)', description: 'Montantes desfasados en solera ancha' },
  { value: 'trebolillo', label: 'Trebolillo', description: 'Pies derechos de madera alternados' },
  { value: 'macizo', label: 'Macizo / continuo', description: 'Elemento homogéneo o panel' },
];

export const WALL_CATEGORY_OPTIONS: { value: WallCategory; label: string }[] = [
  { value: 'divisorio', label: 'Tabique / muro divisorio' },
  { value: 'interior', label: 'Tabique interior' },
  { value: 'perimetral', label: 'Muro perimetral / fachada' },
  { value: 'estructural', label: 'Muro estructural' },
];

export interface BoardOption {
  value: BoardType;
  label: string;
  shortLabel: string;
  family: BoardFamily;
  defaultThicknessMm: number;
  thicknessesMm: number[];
  lambdaWmK: number;
  hatchKey: 'gypsum' | 'gypsum_rf' | 'gypsum_rh' | 'cement' | 'wood' | 'ceramic' | 'metal' | 'silicate';
}

export const BOARD_OPTIONS: BoardOption[] = [
  { value: 'yc_st', label: 'Yeso-Cartón ST (Estándar)', shortLabel: 'YC ST', family: 'yeso_carton', defaultThicknessMm: 10, thicknessesMm: [10, 12.5, 15], lambdaWmK: 0.24, hatchKey: 'gypsum' },
  { value: 'yc_rh', label: 'Yeso-Cartón RH (Humedad)', shortLabel: 'YC RH', family: 'yeso_carton', defaultThicknessMm: 12.5, thicknessesMm: [10, 12.5, 15], lambdaWmK: 0.24, hatchKey: 'gypsum_rh' },
  { value: 'yc_rf', label: 'Yeso-Cartón RF (Fuego)', shortLabel: 'YC RF', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rf' },
  { value: 'yc_er', label: 'Yeso-Cartón ER (Extra Resistente)', shortLabel: 'YC ER', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rf' },
  { value: 'yc_erh', label: 'Yeso-Cartón ERH (Extra Resist. Hum.)', shortLabel: 'YC ERH', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rh' },
  { value: 'yc_xr', label: 'Yeso-Cartón XR (Volcanita XR)', shortLabel: 'YC XR', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rf' },
  { value: 'yc_xr_rh', label: 'Yeso-Cartón XR RH', shortLabel: 'YC XR-RH', family: 'yeso_carton', defaultThicknessMm: 12.5, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rh' },
  { value: 'yc_habito', label: 'Yeso-Cartón Habito', shortLabel: 'Habito', family: 'yeso_carton', defaultThicknessMm: 12.5, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rf' },
  { value: 'yc_impact', label: 'Yeso-Cartón Knauf Impact', shortLabel: 'Impact', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rf' },
  { value: 'yc_impact_rh', label: 'Yeso-Cartón Knauf Impact RH', shortLabel: 'Impact RH', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rh' },
  { value: 'yc_diamant', label: 'Yeso-Cartón Knauf Diamant', shortLabel: 'Diamant', family: 'yeso_carton', defaultThicknessMm: 15, thicknessesMm: [12.5, 15], lambdaWmK: 0.25, hatchKey: 'gypsum_rf' },
  { value: 'yc_acu', label: 'Yeso-Cartón Acústica (ACU)', shortLabel: 'YC ACU', family: 'yeso_carton', defaultThicknessMm: 10, thicknessesMm: [10, 12.5], lambdaWmK: 0.24, hatchKey: 'gypsum' },
  { value: 'yc_aq', label: 'Yeso-Cartón Aquaboard (AQ)', shortLabel: 'Aquaboard', family: 'cemento', defaultThicknessMm: 12.5, thicknessesMm: [12.5], lambdaWmK: 0.26, hatchKey: 'gypsum_rh' },
  { value: 'fc_permanit', label: 'Fibrocemento Permanit', shortLabel: 'Permanit', family: 'fibrocemento', defaultThicknessMm: 8, thicknessesMm: [6, 8, 10, 12, 15], lambdaWmK: 0.23, hatchKey: 'cement' },
  { value: 'fc_volcanboard', label: 'Fibrocemento Volcanboard', shortLabel: 'Volcanboard', family: 'fibrocemento', defaultThicknessMm: 8, thicknessesMm: [6, 8, 10, 12], lambdaWmK: 0.23, hatchKey: 'cement' },
  { value: 'fc_simplisima', label: 'Fibrocemento Simplísima', shortLabel: 'Simplísima', family: 'fibrocemento', defaultThicknessMm: 6, thicknessesMm: [6, 8], lambdaWmK: 0.23, hatchKey: 'cement' },
  { value: 'fc_duraboard', label: 'Fibrocemento Duraboard', shortLabel: 'Duraboard', family: 'fibrocemento', defaultThicknessMm: 6, thicknessesMm: [6, 8, 15], lambdaWmK: 0.23, hatchKey: 'cement' },
  { value: 'fc_siding', label: 'Siding Fibrocemento', shortLabel: 'Siding FC', family: 'fibrocemento', defaultThicknessMm: 6, thicknessesMm: [6, 8], lambdaWmK: 0.23, hatchKey: 'cement' },
  { value: 'fc_superboard', label: 'Fibrocemento Superboard', shortLabel: 'Superboard', family: 'fibrocemento', defaultThicknessMm: 6, thicknessesMm: [4, 6, 8, 10], lambdaWmK: 0.23, hatchKey: 'cement' },
  { value: 'fibrosilicato', label: 'Fibrosilicato (Promatect H)', shortLabel: 'Promatect H', family: 'fibrosilicato', defaultThicknessMm: 10, thicknessesMm: [8, 10, 12, 15], lambdaWmK: 0.175, hatchKey: 'silicate' },
  { value: 'aquapanel_out', label: 'Placa Cemento Aquapanel Outdoor', shortLabel: 'Aquapanel Out', family: 'cemento', defaultThicknessMm: 12.5, thicknessesMm: [8, 12.5], lambdaWmK: 0.35, hatchKey: 'cement' },
  { value: 'aquapanel_in', label: 'Placa Cemento Aquapanel Indoor', shortLabel: 'Aquapanel In', family: 'cemento', defaultThicknessMm: 12.5, thicknessesMm: [8, 12.5], lambdaWmK: 0.35, hatchKey: 'cement' },
  { value: 'volcoglass', label: 'Placa Fibra Vidrio Volcoglass', shortLabel: 'Volcoglass', family: 'cemento', defaultThicknessMm: 12.5, thicknessesMm: [12.5, 15.9], lambdaWmK: 0.25, hatchKey: 'silicate' },
  { value: 'spglass', label: 'Placa Knauf SPGlass', shortLabel: 'SPGlass', family: 'cemento', defaultThicknessMm: 12.5, thicknessesMm: [12.5], lambdaWmK: 0.25, hatchKey: 'silicate' },
  { value: 'weather_defence', label: 'Placa Fibro Yeso Weather Defence', shortLabel: 'Weather Def.', family: 'cemento', defaultThicknessMm: 12.5, thicknessesMm: [12.5], lambdaWmK: 0.25, hatchKey: 'silicate' },
  { value: 'mgo', label: 'Placa Óxido Magnesio (MgO)', shortLabel: 'MgO', family: 'cemento', defaultThicknessMm: 10, thicknessesMm: [10, 12], lambdaWmK: 0.21, hatchKey: 'silicate' },
  { value: 'osb', label: 'Tablero OSB', shortLabel: 'OSB', family: 'madera_tablero', defaultThicknessMm: 11.1, thicknessesMm: [9.5, 11.1, 15, 18], lambdaWmK: 0.13, hatchKey: 'wood' },
  { value: 'terciado', label: 'Terciado / Contrachapado', shortLabel: 'Terciado', family: 'madera_tablero', defaultThicknessMm: 9, thicknessesMm: [6, 9, 12, 15, 18], lambdaWmK: 0.13, hatchKey: 'wood' },
  { value: 'smart_panel', label: 'Smart Panel / SmartLap', shortLabel: 'Smart Panel', family: 'madera_tablero', defaultThicknessMm: 11.1, thicknessesMm: [9.5, 11.1], lambdaWmK: 0.13, hatchKey: 'wood' },
  { value: 'madera_machihembrada', label: 'Madera machihembrada', shortLabel: 'Machihembrado', family: 'madera_tablero', defaultThicknessMm: 16, thicknessesMm: [16, 19, 22], lambdaWmK: 0.13, hatchKey: 'wood' },
  { value: 'ceramica', label: 'Cerámica / Revestimiento pétreo', shortLabel: 'Cerámica', family: 'terminacion', defaultThicknessMm: 9, thicknessesMm: [8, 9, 12], lambdaWmK: 1.0, hatchKey: 'ceramic' },
  { value: 'estuco', label: 'Estuco mortero cemento', shortLabel: 'Estuco', family: 'terminacion', defaultThicknessMm: 25, thicknessesMm: [3, 15, 25, 37.5, 42.5], lambdaWmK: 1.4, hatchKey: 'cement' },
  { value: 'acero_galv', label: 'Plancha acero prepintado / Zincalum', shortLabel: 'Acero galv.', family: 'metal', defaultThicknessMm: 0.5, thicknessesMm: [0.35, 0.5, 0.6], lambdaWmK: 50, hatchKey: 'metal' },
  { value: 'pvc_siding', label: 'Siding PVC', shortLabel: 'Siding PVC', family: 'pvc', defaultThicknessMm: 1.5, thicknessesMm: [1.5, 2], lambdaWmK: 0.17, hatchKey: 'metal' },
];

export interface InsulationOption {
  value: InsulationType;
  label: string;
  shortLabel: string;
  defaultThicknessMm: number;
  typicalThicknessesMm: number[];
  defaultDensityKgM3: number | null;
  lambdaWmK: number;
}

export const INSULATION_OPTIONS: InsulationOption[] = [
  { value: 'lana_vidrio', label: 'Lana de vidrio', shortLabel: 'Lana vidrio', defaultThicknessMm: 80, typicalThicknessesMm: [40, 50, 60, 80, 90, 100, 120, 140], defaultDensityKgM3: 11, lambdaWmK: 0.042 },
  { value: 'lana_mineral', label: 'Lana mineral', shortLabel: 'Lana mineral', defaultThicknessMm: 50, typicalThicknessesMm: [40, 50, 60, 80, 90, 100], defaultDensityKgM3: 40, lambdaWmK: 0.039 },
  { value: 'lana_roca', label: 'Lana de roca', shortLabel: 'Lana roca', defaultThicknessMm: 80, typicalThicknessesMm: [50, 80, 100], defaultDensityKgM3: 100, lambdaWmK: 0.038 },
  { value: 'eps', label: 'Poliestireno expandido (EPS)', shortLabel: 'EPS', defaultThicknessMm: 60, typicalThicknessesMm: [40, 50, 60, 80, 90, 100, 110, 120], defaultDensityKgM3: 20, lambdaWmK: 0.041 },
  { value: 'pir', label: 'Poliisocianurato / Poliuretano (PIR)', shortLabel: 'PIR', defaultThicknessMm: 50, typicalThicknessesMm: [50, 69, 80], defaultDensityKgM3: 40, lambdaWmK: 0.025 },
  { value: 'celulosa', label: 'Celulosa proyectada / fibra', shortLabel: 'Celulosa', defaultThicknessMm: 40, typicalThicknessesMm: [40, 50, 80], defaultDensityKgM3: 40, lambdaWmK: 0.04 },
  { value: 'lana_pet', label: 'Lana poliéster (PET)', shortLabel: 'Lana PET', defaultThicknessMm: 50, typicalThicknessesMm: [40, 50, 80], defaultDensityKgM3: 14, lambdaWmK: 0.043 },
  { value: 'carton_panal', label: 'Núcleo cartón nido de abeja', shortLabel: 'Nido abeja', defaultThicknessMm: 35, typicalThicknessesMm: [35], defaultDensityKgM3: null, lambdaWmK: 0.09 },
  { value: 'paja_tierra', label: 'Paja aglomerada / quincha', shortLabel: 'Quincha', defaultThicknessMm: 100, typicalThicknessesMm: [100], defaultDensityKgM3: 600, lambdaWmK: 0.14 },
  { value: 'ninguna', label: 'Sin aislación interior', shortLabel: 'Sin aislación', defaultThicknessMm: 0, typicalThicknessesMm: [0], defaultDensityKgM3: null, lambdaWmK: 0 },
];

export const BOARD_MAP: Record<BoardType, BoardOption> = Object.fromEntries(
  BOARD_OPTIONS.map((b) => [b.value, b])
) as Record<BoardType, BoardOption>;

export const CORE_MAP: Record<CoreType, CoreOption> = Object.fromEntries(
  CORE_OPTIONS.map((c) => [c.value, c])
) as Record<CoreType, CoreOption>;

export const INSULATION_MAP: Record<InsulationType, InsulationOption> = Object.fromEntries(
  INSULATION_OPTIONS.map((i) => [i.value, i])
) as Record<InsulationType, InsulationOption>;

export const PRESET_ASSEMBLIES: { label: string; spec: AssemblySpec }[] = [
  {
    label: 'Tabique F-120 Acústico (2xRF)',
    spec: {
      id: 'preset-f120',
      code: 'M-01',
      name: 'Tabique divisorio acero 90 + doble RF 12.5 mm',
      category: 'divisorio',
      coreType: 'acero',
      coreDepthMm: 90,
      studConfig: 'simple',
      spacingCm: 60,
      faceABoards: [
        { type: 'yc_rf', thicknessMm: 12.5 },
        { type: 'yc_rf', thicknessMm: 12.5 },
      ],
      faceBBoards: [
        { type: 'yc_rf', thicknessMm: 12.5 },
        { type: 'yc_rf', thicknessMm: 12.5 },
      ],
      insulationType: 'lana_vidrio',
      insulationThicknessMm: 80,
      insulationDensityKgM3: 11,
    },
  },
  {
    label: 'Doble estructura Knauf W115',
    spec: {
      id: 'preset-w115',
      code: 'M-02',
      name: 'Tabique doble estructura C60 + doble Impact 15 mm',
      category: 'divisorio',
      coreType: 'acero',
      coreDepthMm: 60,
      studConfig: 'doble',
      spacingCm: 40,
      faceABoards: [
        { type: 'yc_impact', thicknessMm: 15 },
        { type: 'yc_impact', thicknessMm: 15 },
      ],
      faceBBoards: [
        { type: 'yc_impact', thicknessMm: 15 },
        { type: 'yc_impact', thicknessMm: 15 },
      ],
      insulationType: 'lana_vidrio',
      insulationThicknessMm: 50,
      insulationDensityKgM3: 12,
      doubleInsulation: true,
    },
  },
  {
    label: 'Tabique Madera Trebolillo',
    spec: {
      id: 'preset-madera-treb',
      code: 'M-03',
      name: 'Tabique divisorio pino 41x90 trebolillo + OSB + ER 15',
      category: 'divisorio',
      coreType: 'madera',
      coreDepthMm: 90,
      studConfig: 'trebolillo',
      spacingCm: 40,
      faceABoards: [
        { type: 'osb', thicknessMm: 11.1 },
        { type: 'yc_er', thicknessMm: 15 },
      ],
      faceBBoards: [
        { type: 'osb', thicknessMm: 11.1 },
        { type: 'yc_er', thicknessMm: 15 },
      ],
      insulationType: 'lana_vidrio',
      insulationThicknessMm: 50,
      insulationDensityKgM3: 11,
    },
  },
  {
    label: 'Muro H.A. 110 + EIFS',
    spec: {
      id: 'preset-ha-eifs',
      code: 'M-04',
      name: 'Muro perimetral hormigón armado 110 + EIFS EPS 40',
      category: 'perimetral',
      coreType: 'hormigon',
      coreDepthMm: 110,
      studConfig: 'macizo',
      spacingCm: 0,
      faceABoards: [],
      faceBBoards: [{ type: 'estuco', thicknessMm: 3 }],
      insulationType: 'ninguna',
      insulationThicknessMm: 0,
      insulationDensityKgM3: null,
      eifsThicknessMm: 40,
    },
  },
  {
    label: 'Interior Pino 2x2" + ST 10',
    spec: {
      id: 'preset-int-madera',
      code: 'T-01',
      name: 'Tabique interior madera 2x2" + ST 10 mm',
      category: 'interior',
      coreType: 'madera',
      coreDepthMm: 45,
      studConfig: 'simple',
      spacingCm: 60,
      faceABoards: [{ type: 'yc_st', thicknessMm: 10 }],
      faceBBoards: [{ type: 'yc_st', thicknessMm: 10 }],
      insulationType: 'lana_vidrio',
      insulationThicknessMm: 50,
      insulationDensityKgM3: 11,
    },
  },
];

export function computeTotalThicknessMm(spec: {
  coreType: CoreType;
  coreDepthMm: number;
  studConfig: StudConfig;
  faceABoards: { thicknessMm: number }[];
  faceBBoards: { thicknessMm: number }[];
  eifsThicknessMm?: number;
}): number {
  const faceA = spec.faceABoards.reduce((s, b) => s + b.thicknessMm, 0);
  const faceB = spec.faceBBoards.reduce((s, b) => s + b.thicknessMm, 0);
  const coreMultiplier = spec.studConfig === 'doble' ? 2 : spec.studConfig === 'zigzag' ? 1.5 : 1;
  const cavityExtra = spec.studConfig === 'doble' ? 10 : 0;
  const effectiveCore =
    spec.coreType === 'acero' || spec.coreType === 'madera'
      ? spec.coreDepthMm * coreMultiplier + cavityExtra
      : spec.coreDepthMm;
  const eifs = spec.eifsThicknessMm ? spec.eifsThicknessMm + 5 : 0;
  return Math.round((faceA + effectiveCore + faceB + eifs) * 10) / 10;
}

export function formatBoardsSummary(boards: { type: BoardType; thicknessMm: number }[]): string {
  if (boards.length === 0) return 'Sin revestimiento';
  return boards.map((b) => `${BOARD_MAP[b.type]?.shortLabel ?? b.type} ${b.thicknessMm}mm`).join(' + ');
}
