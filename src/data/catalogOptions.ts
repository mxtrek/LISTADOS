import type {
  AssemblyMode,
  AssemblySpec,
  BoardFamily,
  BoardType,
  CoreType,
  FreeLayer,
  FreeLayerHatch,
  InsulationType,
  StudConfig,
  WallCategory,
} from '../types/assembly';
import { FREE_MATERIAL_MAP, getDefaultMaterialForHatch } from './ditecMaterials';

const BASE_URL = import.meta.env.BASE_URL;

export const PDF_PATHS = {
  oguc: `${BASE_URL}assets/aistudio/OGUC-Marzo-2026-D.S.-N_2-D.O.-16-03-2026_b1c4c16b.pdf`,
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
    typicalDepthsMm: [38, 40, 60, 75, 90, 100, 130, 150],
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
    typicalDepthsMm: [45, 70, 90, 120, 138, 140, 142, 160, 185, 241],
    supportsSpacing: true,
    supportsConfig: true,
    defaultDepthMm: 70,
    lambdaWmK: 0.13,
    densityLabel: 'Pino cepillado / impregnado / I-Joist',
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
  { value: 'cielo', label: 'Cielo / cielo falso' },
  { value: 'losa', label: 'Losa de hormigón / losa liviana' },
  { value: 'entrepiso', label: 'Entrepiso / piso entramado' },
  { value: 'techumbre', label: 'Techumbre / complejo cielo-techumbre' },
];

export function isHorizontalCategory(cat: WallCategory): boolean {
  return cat === 'cielo' || cat === 'losa' || cat === 'entrepiso' || cat === 'techumbre';
}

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
  { value: 'fc_volcanboard', label: 'Fibrocemento Volcanboard', shortLabel: 'Volcanboard', family: 'fibrocemento', defaultThicknessMm: 8, thicknessesMm: [6, 8, 10, 12, 20], lambdaWmK: 0.23, hatchKey: 'cement' },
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
  {
    label: 'Entrepiso Pino 2×6" + OSB 18 / RF 12.5',
    spec: {
      id: 'preset-entrepiso-madera',
      code: 'EP-01',
      name: 'Entrepiso madera 2×6" + OSB 18 mm + YC RF 12.5 mm',
      category: 'entrepiso',
      coreType: 'madera',
      coreDepthMm: 140,
      studConfig: 'simple',
      spacingCm: 40,
      faceABoards: [{ type: 'osb', thicknessMm: 18 }],
      faceBBoards: [{ type: 'yc_rf', thicknessMm: 12.5 }],
      insulationType: 'lana_vidrio',
      insulationThicknessMm: 140,
      insulationDensityKgM3: 14,
    },
  },
  {
    label: 'Losa H.A. 140 mm',
    spec: {
      id: 'preset-losa-ha140',
      code: 'L-01',
      name: 'Losa hormigón armado 140 mm',
      category: 'losa',
      coreType: 'hormigon',
      coreDepthMm: 140,
      studConfig: 'macizo',
      spacingCm: 0,
      faceABoards: [],
      faceBBoards: [],
      insulationType: 'ninguna',
      insulationThicknessMm: 0,
      insulationDensityKgM3: null,
    },
  },
];

export interface FreeLayerHatchOption {
  value: FreeLayerHatch;
  label: string;
  defaultName: string;
  defaultThicknessMm: number;
  lambdaWmK: number | null;
  stroke: string;
  typicalThicknessesMm?: number[];
}

export const FREE_LAYER_HATCH_OPTIONS: FreeLayerHatchOption[] = [
  { value: 'gypsum', label: 'Yeso-cartón ST', defaultName: 'Yeso-cartón ST', defaultThicknessMm: 10, lambdaWmK: 0.25, stroke: '#64748b' },
  { value: 'gypsum_rf', label: 'Yeso-cartón RF (fuego)', defaultName: 'Yeso-cartón RF', defaultThicknessMm: 15, lambdaWmK: 0.25, stroke: '#b45309' },
  { value: 'gypsum_rh', label: 'Yeso-cartón RH (humedad)', defaultName: 'Yeso-cartón RH', defaultThicknessMm: 12.5, lambdaWmK: 0.25, stroke: '#0f766e' },
  { value: 'cement', label: 'Fibrocemento / Estuco / Mortero', defaultName: 'Fibrocemento', defaultThicknessMm: 8, lambdaWmK: 0.35, stroke: '#475569' },
  { value: 'silicate', label: 'Fibrosilicato / Placa mineral', defaultName: 'Fibrosilicato', defaultThicknessMm: 10, lambdaWmK: 0.22, stroke: '#334155' },
  { value: 'wood', label: 'Madera / OSB / Terciado', defaultName: 'OSB / Terciado', defaultThicknessMm: 11.1, lambdaWmK: 0.13, stroke: '#92400e' },
  { value: 'ceramic', label: 'Cerámica / Porcelanato', defaultName: 'Revestimiento cerámico', defaultThicknessMm: 8, lambdaWmK: 1.0, stroke: '#475569' },
  { value: 'concrete', label: 'Hormigón armado (AR-CONC)', defaultName: 'Hormigón armado', defaultThicknessMm: 150, lambdaWmK: 1.63, stroke: '#334155' },
  { value: 'brick', label: 'Albañilería / Ladrillo', defaultName: 'Albañilería', defaultThicknessMm: 140, lambdaWmK: 0.72, stroke: '#7c2d12', typicalThicknessesMm: [90, 140, 154, 190] },
  { value: 'batting', label: 'Aislación lana (Batting)', defaultName: 'Lana mineral', defaultThicknessMm: 50, lambdaWmK: 0.042, stroke: '#b45309' },
  { value: 'eps', label: 'Aislación EPS / PIR / XPS', defaultName: 'EPS / Poliestireno', defaultThicknessMm: 50, lambdaWmK: 0.041, stroke: '#0284c7' },
  { value: 'steel_stud', label: 'Estructura acero C + cavidad', defaultName: 'Montante acero C', defaultThicknessMm: 90, lambdaWmK: 0.5, stroke: '#475569', typicalThicknessesMm: [38, 40, 60, 75, 90, 100, 150] },
  { value: 'steel_r35', label: 'Perfil cielo 35R + cavidad', defaultName: 'Perfil cielo 35R', defaultThicknessMm: 35, lambdaWmK: 50, stroke: '#334155', typicalThicknessesMm: [35] },
  { value: 'steel_r40', label: 'Perfil cielo 40R + cavidad', defaultName: 'Perfil cielo 40R', defaultThicknessMm: 18, lambdaWmK: 50, stroke: '#334155', typicalThicknessesMm: [18] },
  { value: 'wood_stud', label: 'Estructura madera + cavidad', defaultName: 'Pie derecho madera', defaultThicknessMm: 90, lambdaWmK: 0.13, stroke: '#92400e', typicalThicknessesMm: [45, 65, 70, 90, 94, 114, 140] },
  { value: 'air', label: 'Cámara de aire', defaultName: 'Cámara de aire', defaultThicknessMm: 20, lambdaWmK: null, stroke: '#94a3b8' },
  { value: 'metal', label: 'Metal / Acero / Plancha', defaultName: 'Plancha metálica', defaultThicknessMm: 2, lambdaWmK: 50, stroke: '#334155' },
  { value: 'quadro_40x25', label: 'QUADRO 40X25 POL FOIL (acero grecado)', defaultName: 'QUADRO 40X25 POL FOIL', defaultThicknessMm: 25, lambdaWmK: null, stroke: '#334155', typicalThicknessesMm: [25] },
  { value: 'adhesive', label: 'Adhesivo / Mástico', defaultName: 'Adhesivo de poliuretano', defaultThicknessMm: 2, lambdaWmK: 0.05, stroke: '#92400e', typicalThicknessesMm: [1, 2, 3, 5, 10] },
];

export const FREE_LAYER_HATCH_MAP: Record<FreeLayerHatch, FreeLayerHatchOption> =
  Object.fromEntries(FREE_LAYER_HATCH_OPTIONS.map((o) => [o.value, o])) as Record<
    FreeLayerHatch,
    FreeLayerHatchOption
  >;

export function isSteelCavityHatch(hatch: FreeLayerHatch): boolean {
  return hatch === 'steel_stud' || hatch === 'steel_r35' || hatch === 'steel_r40';
}

export function isFramingHatch(hatch: FreeLayerHatch): boolean {
  return isSteelCavityHatch(hatch) || hatch === 'wood_stud';
}

export function getDefaultSpacingCm(hatch: FreeLayerHatch): number {
  if (hatch === 'steel_r35' || hatch === 'steel_r40' || hatch === 'wood_stud') return 40;
  return 60;
}

export function getEffectiveSpacingCm(layer: Pick<FreeLayer, 'hatch' | 'spacingCm'>): number {
  return typeof layer.spacingCm === 'number' && layer.spacingCm > 0
    ? layer.spacingCm
    : getDefaultSpacingCm(layer.hatch);
}

export function isCavityHatch(hatch: FreeLayerHatch): boolean {
  return isFramingHatch(hatch) || hatch === 'air';
}

export function isInsulationHatch(hatch: FreeLayerHatch): boolean {
  return hatch === 'batting' || hatch === 'eps';
}

export function getCavityUsedMm(layer: FreeLayer): number {
  const sum = (layer.children ?? []).reduce((s, c) => s + Math.max(0, Number(c.thicknessMm) || 0), 0);
  return Math.round(sum * 10) / 10;
}

export function cloneFreeLayer(layer: FreeLayer, regenerateIds = false): FreeLayer {
  const makeId = () => `fl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    ...layer,
    id: regenerateIds ? makeId() : layer.id,
    children: layer.children?.map((c) => cloneFreeLayer(c, regenerateIds)),
  };
}

export interface FreeLayerRef {
  id: string;
  parentCavityId: string | null;
}

export interface CavityDropCheck {
  status: 'valid' | 'invalid-type' | 'invalid-fit';
  message: string;
}

export function findFreeLayerByRef(
  layers: FreeLayer[],
  ref: FreeLayerRef | null
): FreeLayer | null {
  if (!ref) return null;
  if (ref.parentCavityId === null) {
    return layers.find((l) => l.id === ref.id) ?? null;
  }
  const parent = layers.find((l) => l.id === ref.parentCavityId);
  return parent?.children?.find((c) => c.id === ref.id) ?? null;
}

export function removeFreeLayerByRef(
  layers: FreeLayer[],
  ref: FreeLayerRef
): { next: FreeLayer[]; removed: FreeLayer | null } {
  let removed: FreeLayer | null = null;
  if (ref.parentCavityId === null) {
    const next = layers.filter((l) => {
      if (l.id === ref.id) {
        removed = l;
        return false;
      }
      return true;
    });
    return { next, removed };
  }
  const next = layers.map((l) => {
    if (l.id !== ref.parentCavityId) return l;
    const children = (l.children ?? []).filter((c) => {
      if (c.id === ref.id) {
        removed = c;
        return false;
      }
      return true;
    });
    return { ...l, children };
  });
  return { next, removed };
}

export function checkCavityDrop(
  layers: FreeLayer[],
  cavity: FreeLayer,
  ref: FreeLayerRef | null
): CavityDropCheck {
  const dragged = findFreeLayerByRef(layers, ref);
  if (!dragged || dragged.id === cavity.id) {
    return { status: 'invalid-type', message: 'Arrastra una capa aislante aquí' };
  }
  if (!isInsulationHatch(dragged.hatch)) {
    return {
      status: 'invalid-type',
      message: 'Solo aislante — no se puede dejar en la cavidad',
    };
  }
  const usedExclSelf = (cavity.children ?? []).reduce(
    (s, c) => (c.id === dragged.id ? s : s + Math.max(0, Number(c.thicknessMm) || 0)),
    0
  );
  const remaining = Math.round((cavity.thicknessMm - usedExclSelf) * 10) / 10;
  if (dragged.thicknessMm > remaining) {
    return {
      status: 'invalid-fit',
      message: `No cabe (${dragged.thicknessMm} mm > ${Math.max(0, remaining)} mm libres)`,
    };
  }
  const after = Math.round((remaining - dragged.thicknessMm) * 10) / 10;
  return {
    status: 'valid',
    message: `Soltar en cavidad (${after} mm libres después)`,
  };
}


export function buildFreeLayersFromSpec(spec: AssemblySpec): FreeLayer[] {
  const layers: FreeLayer[] = [];
  let seq = 1;
  const makeId = () => `fl-${Date.now().toString(36)}-${seq++}`;

  const makeFromMaterial = (
    materialId: string,
    thicknessMm: number,
    extra?: Partial<FreeLayer>
  ): FreeLayer => {
    const mat = FREE_MATERIAL_MAP[materialId] ?? getDefaultMaterialForHatch('gypsum');
    return {
      id: makeId(),
      materialId: mat.id,
      name: mat.defaultName,
      thicknessMm,
      hatch: mat.hatch,
      lambdaWmK: mat.lambdaWmK,
      thermalR: mat.thermalR ?? null,
      vaporMu: mat.vaporMu ?? null,
      vaporMuWet: mat.vaporMuWet ?? null,
      vaporSdM: mat.vaporSdM ?? null,
      ...extra,
    };
  };

  const materialIdForBoard = (boardType: BoardType, hatchFallback: FreeLayerHatch): string => {
    if (boardType === 'yc_st' || boardType === 'yc_acu') return 'ditec-60-yc-st';
    if (boardType === 'yc_rf' || boardType === 'yc_er' || boardType === 'yc_xr' || boardType === 'yc_habito' || boardType === 'yc_impact' || boardType === 'yc_diamant') {
      return 'ditec-58-yc-rf';
    }
    if (boardType === 'yc_rh' || boardType === 'yc_erh' || boardType === 'yc_xr_rh' || boardType === 'yc_impact_rh' || boardType === 'yc_aq') {
      return 'ditec-59-yc-rh';
    }
    if (boardType === 'osb') return 'ditec-32-osb';
    if (boardType === 'smart_panel') return 'ditec-52-smartpanel';
    if (boardType === 'terciado') return 'ditec-46-contrachapada';
    if (boardType === 'madera_machihembrada') return 'ditec-36-pino-insigne';
    if (boardType === 'fc_siding') return 'ditec-49-fc-tinglado';
    if (boardType === 'fc_permanit' || boardType === 'fc_volcanboard' || boardType === 'fc_simplisima' || boardType === 'fc_duraboard' || boardType === 'fc_superboard' || boardType === 'aquapanel_out' || boardType === 'aquapanel_in') {
      return 'ditec-17-fibrocemento-1350';
    }
    if (boardType === 'ceramica') return 'ditec-04-enchape-ceramico';
    if (boardType === 'estuco') return 'ditec-14-estuco-cemento';
    if (boardType === 'acero_galv') return 'iso3-acero';
    if (boardType === 'pvc_siding') return 'iso3-pvc';
    return getDefaultMaterialForHatch(hatchFallback).id;
  };

  const materialIdForInsulation = (insType: InsulationType): string => {
    switch (insType) {
      case 'lana_vidrio':
        return 'ditec-26-lana-vidrio-11';
      case 'lana_mineral':
      case 'lana_roca':
        return 'ditec-28-lana-mineral-36';
      case 'eps':
        return 'ditec-09-eps-20';
      case 'pir':
        return 'iso3-pu-espuma';
      case 'celulosa':
        return 'ditec-02-celulosa';
      case 'lana_pet':
        return 'ditec-15-fibra-poliester';
      default:
        return 'ditec-26-lana-vidrio-11';
    }
  };

  for (const b of spec.faceABoards) {
    const meta = BOARD_MAP[b.type];
    const rawHatch = (meta?.hatchKey as FreeLayerHatch) ?? 'gypsum';
    const hatch = FREE_LAYER_HATCH_MAP[rawHatch] ? rawHatch : 'gypsum';
    layers.push(makeFromMaterial(materialIdForBoard(b.type, hatch), b.thicknessMm));
  }

  if (spec.coreType !== 'sin_nucleo' && spec.coreDepthMm > 0) {
    if (spec.coreType === 'hormigon' || spec.coreType === 'bloque_hormigon') {
      layers.push(makeFromMaterial('ditec-21-hormigon-h20', spec.coreDepthMm));
    } else if (spec.coreType === 'albanileria') {
      layers.push(makeFromMaterial('ditec-24-ladrillo-fiscal', spec.coreDepthMm));
    } else if (spec.coreType === 'panel_eps' || spec.coreType === 'panel_sip') {
      const isWool = spec.insulationType === 'lana_roca' || spec.insulationType === 'lana_mineral';
      layers.push(
        makeFromMaterial(isWool ? 'ditec-28-lana-mineral-36' : 'ditec-09-eps-20', spec.coreDepthMm)
      );
    } else if (spec.coreType === 'icf') {
      const epsSide = Math.max(20, Math.round(spec.coreDepthMm * 0.25));
      const conc = Math.max(20, spec.coreDepthMm - epsSide * 2);
      layers.push(makeFromMaterial('ditec-09-eps-20', epsSide));
      layers.push(makeFromMaterial('ditec-21-hormigon-h20', conc));
      layers.push(makeFromMaterial('ditec-09-eps-20', epsSide));
    } else {
      const effectiveDepthMm =
        spec.studConfig === 'doble'
          ? spec.coreDepthMm * 2 + 10
          : spec.studConfig === 'zigzag'
          ? Math.round(spec.coreDepthMm * 1.5)
          : spec.coreDepthMm;
      const insThicknessMm = spec.doubleInsulation
        ? spec.insulationThicknessMm * 2
        : spec.insulationThicknessMm;
      const hasIns = spec.insulationType !== 'ninguna' && insThicknessMm > 0;
      const fitsInCavity = hasIns && insThicknessMm <= effectiveDepthMm;

      const insLayer = hasIns
        ? makeFromMaterial(materialIdForInsulation(spec.insulationType), insThicknessMm)
        : null;

      layers.push(
        makeFromMaterial(
          spec.coreType === 'acero' ? 'struct-steel-stud' : 'struct-wood-stud',
          effectiveDepthMm,
          {
            allowCavity: true,
            spacingCm:
              spec.spacingCm > 0
                ? spec.spacingCm
                : spec.coreType === 'acero'
                ? 60
                : 40,
            children: fitsInCavity && insLayer ? [insLayer] : [],
          }
        )
      );

      if (insLayer && !fitsInCavity) {
        layers.push(insLayer);
      }
    }
  } else if (spec.insulationType !== 'ninguna' && spec.insulationThicknessMm > 0) {
    layers.push(
      makeFromMaterial(materialIdForInsulation(spec.insulationType), spec.insulationThicknessMm)
    );
  }

  for (const b of spec.faceBBoards) {
    const meta = BOARD_MAP[b.type];
    const rawHatch = (meta?.hatchKey as FreeLayerHatch) ?? 'gypsum';
    const hatch = FREE_LAYER_HATCH_MAP[rawHatch] ? rawHatch : 'gypsum';
    layers.push(makeFromMaterial(materialIdForBoard(b.type, hatch), b.thicknessMm));
  }

  if (spec.eifsThicknessMm && spec.eifsThicknessMm > 0) {
    layers.push(makeFromMaterial('ditec-09-eps-20', spec.eifsThicknessMm));
    layers.push(makeFromMaterial('ditec-13-estuco-eifs', 5));
  }

  return layers;
}

export function computeTotalThicknessMm(spec: {
  mode?: AssemblyMode;
  freeLayers?: { thicknessMm: number }[];
  coreType: CoreType;
  coreDepthMm: number;
  studConfig: StudConfig;
  faceABoards: { thicknessMm: number }[];
  faceBBoards: { thicknessMm: number }[];
  eifsThicknessMm?: number;
}): number {
  if (spec.mode === 'libres') {
    const sum = (spec.freeLayers ?? []).reduce((s, l) => s + Math.max(0, Number(l.thicknessMm) || 0), 0);
    return Math.round(sum * 10) / 10;
  }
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
