export type CoreType =
  | 'acero'
  | 'madera'
  | 'hormigon'
  | 'albanileria'
  | 'bloque_hormigon'
  | 'panel_eps'
  | 'panel_sip'
  | 'icf'
  | 'sin_nucleo';

export type StudConfig = 'simple' | 'doble' | 'zigzag' | 'trebolillo' | 'macizo';

export type WallCategory =
  | 'divisorio'
  | 'interior'
  | 'perimetral'
  | 'estructural'
  | 'cielo'
  | 'losa'
  | 'entrepiso'
  | 'techumbre';

export type BoardFamily =
  | 'yeso_carton'
  | 'fibrocemento'
  | 'madera_tablero'
  | 'cemento'
  | 'fibrosilicato'
  | 'terminacion'
  | 'metal'
  | 'pvc';

export type BoardType =
  | 'yc_st'
  | 'yc_rh'
  | 'yc_rf'
  | 'yc_er'
  | 'yc_erh'
  | 'yc_xr'
  | 'yc_xr_rh'
  | 'yc_habito'
  | 'yc_impact'
  | 'yc_impact_rh'
  | 'yc_diamant'
  | 'yc_acu'
  | 'yc_aq'
  | 'fc_permanit'
  | 'fc_volcanboard'
  | 'fc_simplisima'
  | 'fc_duraboard'
  | 'fc_siding'
  | 'fc_superboard'
  | 'fibrosilicato'
  | 'osb'
  | 'terciado'
  | 'smart_panel'
  | 'aquapanel_out'
  | 'aquapanel_in'
  | 'volcoglass'
  | 'spglass'
  | 'weather_defence'
  | 'mgo'
  | 'ceramica'
  | 'estuco'
  | 'acero_galv'
  | 'madera_machihembrada'
  | 'pvc_siding';

export type InsulationType =
  | 'ninguna'
  | 'lana_vidrio'
  | 'lana_mineral'
  | 'lana_roca'
  | 'eps'
  | 'pir'
  | 'celulosa'
  | 'lana_pet'
  | 'paja_tierra'
  | 'carton_panal';

export type AssemblyMode = 'listados' | 'libres';

export type FreeLayerHatch =
  | 'gypsum'
  | 'gypsum_rf'
  | 'gypsum_rh'
  | 'cement'
  | 'silicate'
  | 'wood'
  | 'ceramic'
  | 'concrete'
  | 'brick'
  | 'batting'
  | 'eps'
  | 'steel_stud'
  | 'steel_r35'
  | 'steel_r40'
  | 'wood_stud'
  | 'air'
  | 'metal'
  | 'quadro_40x25'
  | 'adhesive';

export type VaporValue = number | 'inf' | null;

export interface FreeLayer {
  id: string;
  name: string;
  thicknessMm: number;
  hatch: FreeLayerHatch;
  materialId?: string;
  lambdaWmK?: number | null;
  thermalR?: number | null;
  vaporMu?: VaporValue;
  vaporMuWet?: VaporValue;
  vaporSdM?: number | null;
  hygroExempt?: boolean;
  allowCavity?: boolean;
  spacingCm?: number;
  children?: FreeLayer[];
}

export interface BoardLayer {
  type: BoardType;
  thicknessMm: number;
  label?: string;
}

export interface HygrothermalClimate {
  cityId: string;
  tiC: number;
  hriPct: number;
  teC: number;
  hrePct: number;
}

export type HeatFlowDirection = 'horizontal' | 'ascendente' | 'descendente';
export type AdjacentBoundary = 'exterior' | 'interior';

export interface FreeModeOptions {
  verifyFire: boolean;
  verifyAcoustic: boolean;
  verifyThermal: boolean;
  hygrothermalCalc: boolean;
  heatFlow?: HeatFlowDirection;
  adjacentBoundary?: AdjacentBoundary;
}

export interface AssemblySpec {
  id: string;
  code: string;
  name: string;
  category: WallCategory;
  coreType: CoreType;
  coreDepthMm: number;
  studConfig: StudConfig;
  spacingCm: number;
  faceABoards: BoardLayer[];
  faceBBoards: BoardLayer[];
  insulationType: InsulationType;
  insulationThicknessMm: number;
  insulationDensityKgM3: number | null;
  doubleInsulation?: boolean;
  eifsThicknessMm?: number;
  notes?: string;
  mode?: AssemblyMode;
  freeLayers?: FreeLayer[];
  freeModeOptions?: FreeModeOptions;
  climate?: HygrothermalClimate;
}

export type FireRating = 'F-15' | 'F-30' | 'F-60' | 'F-90' | 'F-120' | 'F-150' | 'F-180' | 'F-240';

export interface FireSolution {
  id: string;
  code: string;
  title: string;
  source: 'tradicional' | 'ensayo' | 'asimilacion';
  fireRating: FireRating;
  fireMinutes: number;
  category: WallCategory;
  institution: string;
  reportNumber: string;
  laboratory: string;
  testDate: string;
  validity: string;
  pdfPage: number;
  description: string;
  coreType: CoreType;
  coreDepthMm: number;
  studConfig: StudConfig;
  spacingCm: number | null;
  faceA: BoardLayer[];
  faceB: BoardLayer[];
  insulationType: InsulationType;
  insulationThicknessMm: number;
  insulationDensityKgM3: number | null;
  doubleInsulation?: boolean;
  eifsThicknessMm?: number;
  totalThicknessMm: number;
}

export interface FrequencyBandPoint {
  hz: number;
  db: number;
}

export interface AcousticSolution {
  id: string;
  code: string;
  title: string;
  editionType: 'generico' | 'marca';
  scope: 'divisorio' | 'exterior' | 'interior' | 'horizontal';
  category: WallCategory;
  institution: string;
  mechanism: string;
  responsible: string;
  validity: string;
  pdfPage: number;
  metricLabel: 'Rw' | "R'w";
  rw: number;
  rwC: number;
  rwCtr: number;
  lnw?: number | null;
  surfaceMassKgM2: number | null;
  description: string;
  coreType: CoreType;
  coreDepthMm: number;
  studConfig: StudConfig;
  spacingCm: number | null;
  faceA: BoardLayer[];
  faceB: BoardLayer[];
  insulationType: InsulationType;
  insulationThicknessMm: number;
  insulationDensityKgM3: number | null;
  doubleInsulation?: boolean;
  eifsThicknessMm?: number;
  totalThicknessMm: number;
  spectrum: FrequencyBandPoint[];
}

export type MatchLevel = 'exacta' | 'alta' | 'modificable' | 'parcial';

export interface MatchBreakdown {
  criterion: string;
  status: 'match' | 'close' | 'diff';
  detail: string;
}

export interface MatchResult<T> {
  solution: T;
  score: number;
  level: MatchLevel;
  flippedFaces: boolean;
  breakdown: MatchBreakdown[];
  matchedTags: string[];
  diffTags: string[];
  suggestionsTo100: string[];
}

export interface SavedAssembly {
  spec: AssemblySpec;
  savedAt: string;
  topFireCode?: string;
  topFireRating?: string;
  topFireScore?: number;
  topAcousticCode?: string;
  topAcousticMetric?: string;
  topAcousticScore?: number;
  thermalU?: number;
  thermalRt?: number;
  sdTotalM?: number | 'inf' | null;
  printTitle?: string;
  externalReport?: ExternalReportData | null;
}

export type DitecCondensationStatus =
  | 'auto'
  | 'no_condensa'
  | 'riesgo_moho'
  | 'condensa'
  | 'exento';

export type ThermOverlayMode = 'split_v' | 'split_h' | 'blend';

export interface ThermReportData {
  enabled: boolean;
  reportFileName?: string;
  reportReference?: string;
  uValue?: number | null;
  rtValue?: number | null;
  notes?: string;
  imageDataUrl?: string;
  imageRawDataUrl?: string;
  imageFileName?: string;
  autoCropEnabled?: boolean;
  cropTrimPx?: number;
  uFactorImageDataUrl?: string;
  uFactorImageFileName?: string;
  fitCalculatedOnly?: boolean;
  overlayMode: ThermOverlayMode;
  splitPct: number;
  opacityPct: number;
  scale: number;
  scaleX: number;
  scaleY: number;
  offsetX: number;
  offsetY: number;
  flipX?: boolean;
  tempMinC?: number | null;
  tempMaxC?: number | null;
}

export interface DitecReportData {
  enabled: boolean;
  fileName?: string;
  reference?: string;
  previewImageDataUrl?: string;
  snippetImageDataUrl?: string;
  snippetCaption?: string;
  pageCount?: number;
  selectedPage?: number;
  includeAttachment: boolean;
  surfaceStatus: DitecCondensationStatus;
  surfaceDetail?: string;
  interstitialStatus: DitecCondensationStatus;
  interstitialDetail?: string;
  sdTotalText?: string;
  notes?: string;
}

export type BuildingElementPosition =
  | 'techumbre'
  | 'cielo'
  | 'muro_perimetral'
  | 'muro_medianero'
  | 'muro_cortafuego'
  | 'muro_interior'
  | 'entrepiso'
  | 'piso_ventilado'
  | 'otro';

export interface ExternalReportData {
  title: string;
  projectName?: string;
  elementPosition?: BuildingElementPosition;
  projectFloors?: number;
  projectCity?: string;
  projectUse?: string;
  authorNote?: string;
  therm: ThermReportData;
  ditec: DitecReportData;
}
