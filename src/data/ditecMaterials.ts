import type { FreeLayer, FreeLayerHatch, VaporValue } from '../types/assembly';

export type MaterialLibraryGroup =
  | 'Materiales propios'
  | 'Estructuras con cavidad'
  | 'Cámara de aire (NCh 853 / NCh 1973)'
  | 'DITEC (nov. 2025)'
  | 'Biblioteca de usuario'
  | 'ISO 10456 — Tabla 3'
  | 'ISO 10456 — Tabla 5 (Sd)';

export interface DitecMaterialEntry {
  id: string;
  label: string;
  defaultName: string;
  group: MaterialLibraryGroup;
  hatch: FreeLayerHatch;
  defaultThicknessMm: number;
  typicalThicknessesMm?: number[];
  /** When set, thickness is locked to this value (non-editable fixed geometry) */
  fixedThicknessMm?: number;
  /** Thermal conductivity λ [W/m·K] when defined by λ */
  lambdaWmK: number | null;
  /** Fixed thermal resistance R [m²·K/W] (e.g. films <3 mm where R=0) */
  thermalR?: number | null;
  /** Whether thermal resistance scales dynamically with thickness (air cavity) */
  variableAirR?: boolean;
  /** Vapor resistance factor μ [-] (dry value for ISO 10456) */
  vaporMu?: VaporValue;
  /** Wet vapor resistance factor μ húmedo [-] (ISO 10456 Tabla 3) */
  vaporMuWet?: VaporValue;
  /** Equivalent air layer thickness Sd [m] (ISO 10456 Tabla 5 / air cavity) */
  vaporSdM?: number | null;
  /** Material density [kg/m³] (informational) */
  densityLabel?: string;
  /** Exempt from hygrothermal & condensation calculation per Res. Ex. 1802 §1.3 */
  hygroExempt?: boolean;
  note?: string;
  /** Source label (e.g. manufacturer sheet or normative table) */
  source?: string;
  /** Optional safe URL (http/https or bundled relative asset URL) */
  sourceUrl?: string;
  /** True when created by the user and persisted locally */
  isCustom?: boolean;
  /** ISO timestamp when saved/updated */
  savedAt?: string;
}

const INS_THICKNESSES = [30, 40, 50, 60, 80, 100, 120, 140];
const BOARD_YC_THICKNESSES = [10, 12.5, 15];
const BOARD_FC_THICKNESSES = [6, 8, 10, 12, 15];
const BOARD_OSB_THICKNESSES = [9.5, 11.1, 15, 18];
const BOARD_WOOD_THICKNESSES = [6, 9, 12, 15, 18];
const MORTAR_THICKNESSES = [10, 13, 15, 20, 25, 30];
const BRICK_THICKNESSES = [90, 140, 154, 190];
const STEEL_STUD_THICKNESSES = [38, 40, 60, 75, 90, 100, 150];
const WOOD_STUD_THICKNESSES = [45, 65, 70, 90, 94, 114, 140];
const AIR_THICKNESSES = [10, 15, 20, 30, 40, 50];
const CERAMIC_THICKNESSES = [6, 8, 10, 13];
const TIMBER_THICKNESSES = [19, 20, 45, 70, 90, 140];
const FLOOR_THICKNESSES = [6, 8, 10, 12];
const EARTH_THICKNESSES = [15, 20, 30, 40, 50];

export const FREE_MATERIALS_LIBRARY: DitecMaterialEntry[] = [
  // Estructuras con cavidad (conservan medidas rápidas de Materiales listados)
  {
    id: 'struct-steel-stud',
    label: 'Estructura acero C + cavidad',
    defaultName: 'Estructura acero C',
    group: 'Estructuras con cavidad',
    hatch: 'steel_stud',
    defaultThicknessMm: 90,
    typicalThicknessesMm: STEEL_STUD_THICKNESSES,
    lambdaWmK: 50,
    vaporMu: 'inf',
    note: 'Perfil C galvanizado (λ acero ISO 10456 = 50 W/mK)',
  },
  {
    id: 'struct-steel-r40',
    label: 'Perfil cielo 40R + cavidad (e = 0,5 mm)',
    defaultName: 'Perfil cielo 40R',
    group: 'Estructuras con cavidad',
    hatch: 'steel_r40',
    defaultThicknessMm: 18,
    fixedThicknessMm: 18,
    lambdaWmK: 50,
    vaporMu: 'inf',
    note: 'Perfil cielo 40R galvanizado · H = 18 mm fijo · base 40 mm · alas 10 mm · ancho 68 mm · e = 0,5 mm (λ acero ISO 10456 = 50 W/mK)',
  },
  {
    id: 'struct-steel-r35',
    label: 'Perfil cielo 35R + cavidad (e = 0,85 mm)',
    defaultName: 'Perfil cielo 35R',
    group: 'Estructuras con cavidad',
    hatch: 'steel_r35',
    defaultThicknessMm: 35,
    fixedThicknessMm: 35,
    lambdaWmK: 50,
    vaporMu: 'inf',
    note: 'Perfil cielo 35R galvanizado · H = 35 mm fijo · base 38 mm · alas 15 mm · pestañas 8 mm · e = 0,85 mm (λ acero ISO 10456 = 50 W/mK)',
  },
  {
    id: 'struct-wood-stud',
    label: 'Estructura madera + cavidad (pino insigne)',
    defaultName: 'Estructura madera',
    group: 'Estructuras con cavidad',
    hatch: 'wood_stud',
    defaultThicknessMm: 90,
    typicalThicknessesMm: WOOD_STUD_THICKNESSES,
    lambdaWmK: 0.104,
    vaporMu: 64,
    densityLabel: '410 kg/m³',
    note: 'Pino insigne DITEC (λ NCh853.2021)',
  },

  // Cámara de aire NCh 853 / NCh 1973
  {
    id: 'air-unventilated',
    label: 'Cámara de aire no ventilada',
    defaultName: 'Cámara de aire no ventilada',
    group: 'Cámara de aire (NCh 853 / NCh 1973)',
    hatch: 'air',
    defaultThicknessMm: 20,
    typicalThicknessesMm: AIR_THICKNESSES,
    lambdaWmK: null,
    variableAirR: true,
    vaporSdM: 0.01,
    note: 'R variable según espesor (NCh853 / NCh1973) · Sd = 0,01 m',
  },

  // Biblioteca DITEC (ensayados en Chile, actualizada a noviembre 2025)
  {
    id: 'ditec-01-adhesivo-eifs',
    label: 'Adhesivo EIFS',
    defaultName: 'Adhesivo EIFS',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 1,
    typicalThicknessesMm: [1, 2, 3],
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 60,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-02-celulosa',
    label: 'Celulosa proyectada ρ = 75 kg/m³',
    defaultName: 'Celulosa proyectada ρ = 75 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 44,
    typicalThicknessesMm: [40, 44, 50, 60, 80, 100],
    lambdaWmK: 0.04,
    vaporMu: 3,
    densityLabel: '75 kg/m³',
  },
  {
    id: 'ditec-03-corcho',
    label: 'Corcho aglomerado ρ = 105-125 kg/m³',
    defaultName: 'Corcho aglomerado',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 40,
    typicalThicknessesMm: [20, 30, 40, 50, 60, 80],
    lambdaWmK: 0.046,
    vaporMu: 16,
    densityLabel: '105-125 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-04-enchape-ceramico',
    label: 'Enchape cerámico',
    defaultName: 'Enchape cerámico',
    group: 'DITEC (nov. 2025)',
    hatch: 'ceramic',
    defaultThicknessMm: 13,
    typicalThicknessesMm: CERAMIC_THICKNESSES,
    lambdaWmK: 1.75,
    vaporMu: 308,
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-05-enchape-fenolico',
    label: 'Enchape madera contrachapada resina fenólica ρ = 595 kg/m³',
    defaultName: 'Enchape contrachapado fenólico',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 3,
    typicalThicknessesMm: [3, 6, 9, 12],
    lambdaWmK: 0.23,
    vaporMu: 134,
    densityLabel: '595 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-06-enchape-ureico',
    label: 'Enchape madera contrachapada resina ureica ρ = 635 kg/m³',
    defaultName: 'Enchape contrachapado ureico',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 3,
    typicalThicknessesMm: [3, 6, 9, 12],
    lambdaWmK: 0.23,
    vaporMu: 207,
    densityLabel: '635 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-07-eps-10',
    label: 'EPS ρ = 10 kg/m³ - archipex',
    defaultName: 'EPS 10 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'eps',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.043,
    vaporMu: 31,
    densityLabel: '10 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-08-eps-15',
    label: 'EPS ρ = 15 kg/m³ - archipex',
    defaultName: 'EPS 15 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'eps',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.0413,
    vaporMu: 35,
    densityLabel: '15 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-09-eps-20',
    label: 'EPS ρ = 20 kg/m³ - archipex',
    defaultName: 'EPS 20 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'eps',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.0384,
    vaporMu: 38,
    densityLabel: '20 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-10-eps-25',
    label: 'EPS ρ = 25 kg/m³ - archipex',
    defaultName: 'EPS 25 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'eps',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.0384,
    vaporMu: 46,
    densityLabel: '25 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-11-eps-30',
    label: 'EPS ρ = 30 kg/m³ - archipex',
    defaultName: 'EPS 30 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'eps',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.0361,
    vaporMu: 55,
    densityLabel: '30 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-12-espuma-niveladora',
    label: 'Espuma niveladora',
    defaultName: 'Espuma niveladora',
    group: 'DITEC (nov. 2025)',
    hatch: 'eps',
    defaultThicknessMm: 2,
    typicalThicknessesMm: [2, 3, 5],
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 3029,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-13-estuco-eifs',
    label: 'Estuco EIFS',
    defaultName: 'Estuco EIFS',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 3,
    typicalThicknessesMm: [3, 5, 8],
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 13,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-14-estuco-cemento',
    label: 'Estuco cemento (18% agua)',
    defaultName: 'Estuco cemento',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 13,
    typicalThicknessesMm: MORTAR_THICKNESSES,
    lambdaWmK: 1.4,
    vaporMu: 32,
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-15-fibra-poliester',
    label: 'Fibra de poliéster ρ = 8 kg/m³',
    defaultName: 'Fibra de poliéster',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 55,
    typicalThicknessesMm: [40, 50, 55, 80, 100],
    lambdaWmK: 0.06,
    vaporMu: 2,
    densityLabel: '8 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-16-fibrocemento-1250',
    label: 'Fibrocemento ρ = 1250 kg/m³',
    defaultName: 'Fibrocemento ρ = 1250',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 6,
    typicalThicknessesMm: BOARD_FC_THICKNESSES,
    lambdaWmK: 0.23,
    vaporMu: 194,
    densityLabel: '1250 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-17-fibrocemento-1350',
    label: 'Fibrocemento ρ = 1350 kg/m³',
    defaultName: 'Fibrocemento ρ = 1350',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 8,
    typicalThicknessesMm: BOARD_FC_THICKNESSES,
    lambdaWmK: 0.23,
    vaporMu: 200,
    densityLabel: '1350 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-18-fieltro-m1',
    label: 'Fieltro M-1: 10-40',
    defaultName: 'Fieltro M-1: 10-40',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.27,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 536,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-19-fieltro-m2',
    label: 'Fieltro M-2: 15-40 (N°15)',
    defaultName: 'Fieltro M-2 (N°15)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.33,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 365,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-20-fieltro-m3',
    label: 'Fieltro M-3: 15 Libras',
    defaultName: 'Fieltro M-3 (15 lb)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.37,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 294,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-21-hormigon-h20',
    label: 'Hormigón premezclado H20 ρ = 2100 kg/m³',
    defaultName: 'Hormigón armado H20',
    group: 'DITEC (nov. 2025)',
    hatch: 'concrete',
    defaultThicknessMm: 150,
    // Intentionally no typicalThicknessesMm: concrete stays free numeric input
    lambdaWmK: 1.63,
    vaporMu: 44,
    densityLabel: '2100 kg/m³',
    note: 'λ NCh853.2021 (3L agua por saco)',
  },
  {
    id: 'ditec-22-impermeabilizante',
    label: 'Impermeabilizante',
    defaultName: 'Impermeabilizante',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.1,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 4545,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-23-klober',
    label: 'Klober',
    defaultName: 'Klober',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.175,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 549,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-24-ladrillo-fiscal',
    label: 'Ladrillo fiscal ρ = 1500 kg/m³',
    defaultName: 'Ladrillo fiscal',
    group: 'DITEC (nov. 2025)',
    hatch: 'brick',
    defaultThicknessMm: 140,
    typicalThicknessesMm: BRICK_THICKNESSES,
    lambdaWmK: 0.5,
    vaporMu: 9,
    densityLabel: '1500 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-25-lana-oveja',
    label: 'Lana de oveja ρ = 12 kg/m³',
    defaultName: 'Lana de oveja',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.043,
    vaporMu: 2,
    densityLabel: '12 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-26-lana-vidrio-11',
    label: 'Lana de vidrio ρ = 11 kg/m³',
    defaultName: 'Lana de vidrio 11 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.042,
    vaporMu: 5,
    densityLabel: '11 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-27-lana-vidrio-papel',
    label: 'Lana de vidrio colchoneta con papel 1 cara ρ = 35 kg/m³',
    defaultName: 'Lana vidrio c/ papel 35 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 100,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.042,
    vaporMu: 4,
    densityLabel: '35 kg/m³',
  },
  {
    id: 'ditec-28-lana-mineral-36',
    label: 'Lana mineral en colchoneta ρ = 36 kg/m³',
    defaultName: 'Lana mineral 36 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 40,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.042,
    vaporMu: 11,
    densityLabel: '36 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-29-lana-vidrio-rollo-12',
    label: 'Lana vidrio en rollo ρ = 12 kg/m³',
    defaultName: 'Lana vidrio rollo 12 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'batting',
    defaultThicknessMm: 50,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.042,
    vaporMu: 2,
    densityLabel: '12 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-30-mortero-albanileria',
    label: 'Mortero de pega albañilería (21,6% agua)',
    defaultName: 'Mortero pega albañilería',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 13,
    typicalThicknessesMm: MORTAR_THICKNESSES,
    lambdaWmK: 1.4,
    vaporMu: 21,
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-31-mortero-pisos',
    label: 'Mortero de pega para pisos ρ = 1800 kg/m³',
    defaultName: 'Mortero pega pisos',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 19,
    typicalThicknessesMm: MORTAR_THICKNESSES,
    lambdaWmK: 1.4,
    vaporMu: 17,
    densityLabel: '1800 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-32-osb',
    label: 'OSB ρ = 648 kg/m³',
    defaultName: 'OSB 648 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 11.1,
    typicalThicknessesMm: BOARD_OSB_THICKNESSES,
    lambdaWmK: 0.14,
    vaporMu: 371,
    densityLabel: '648 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-33-paintpanel',
    label: 'PaintPanel',
    defaultName: 'PaintPanel',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 9.5,
    typicalThicknessesMm: [9.5, 11.1],
    lambdaWmK: 0.14,
    vaporMu: 286,
  },
  {
    id: 'ditec-34-papel-decomural',
    label: 'Papel decomural vinílico 240 g/m²',
    defaultName: 'Papel decomural vinílico',
    group: 'DITEC (nov. 2025)',
    hatch: 'silicate',
    defaultThicknessMm: 0.5,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 1538,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-35-papel-kraft',
    label: 'Papel Kraft librería 110 g/m²',
    defaultName: 'Papel Kraft',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 1.5,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 690,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-36-pino-insigne',
    label: 'Pino insigne ρ = 410 kg/m³',
    defaultName: 'Pino insigne',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 20,
    typicalThicknessesMm: TIMBER_THICKNESSES,
    lambdaWmK: 0.104,
    vaporMu: 64,
    densityLabel: '410 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-37-barniz-marino',
    label: 'Pintura barniz marino, 2 manos',
    defaultName: 'Barniz marino (2 manos)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.01,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 127600,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-38-esmalte-agua-10m',
    label: 'Pintura esmalte al agua (10 micras)',
    defaultName: 'Esmalte al agua (10 μm)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.01,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 127160,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-39-esmalte-agua-2m',
    label: 'Pintura esmalte al agua, 2 manos',
    defaultName: 'Esmalte al agua (2 manos)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.01,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 90900,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-40-latex-acrilico',
    label: 'Pintura látex acrílico (10 micras)',
    defaultName: 'Látex acrílico (10 μm)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.01,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 33440,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-41-oleo-brillante',
    label: 'Pintura óleo brillante, 2 manos',
    defaultName: 'Óleo brillante (2 manos)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.01,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 162400,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-41b-oleo-brillante-02mm',
    label: 'Pintura óleo brillante 2 manos (0,2 mm · μ = 33440)',
    defaultName: 'Pintura óleo brillante 2 manos',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.2,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 33440,
    note: 'Espesor < 3 mm (R = 0) · Biblioteca DITEC (tabla higrotérmica)',
  },
  {
    id: 'ditec-42-pintura-piscina',
    label: 'Pintura piscina, 2 manos',
    defaultName: 'Pintura piscina (2 manos)',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.01,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 313600,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-43-piso-flotante',
    label: 'Piso flotante, e = 6 mm',
    defaultName: 'Piso flotante',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 6,
    typicalThicknessesMm: FLOOR_THICKNESSES,
    lambdaWmK: 0.103,
    vaporMu: 1197,
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-44-mdf',
    label: 'Placa de fibra de madera MDF ρ = 620 kg/m³',
    defaultName: 'MDF 620 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 12,
    typicalThicknessesMm: BOARD_WOOD_THICKNESSES,
    lambdaWmK: 0.23,
    vaporMu: 20,
    densityLabel: '620 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-46-contrachapada',
    label: 'Placa de madera contrachapada ρ = 550 kg/m³',
    defaultName: 'Contrachapada 550 kg/m³',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 15,
    typicalThicknessesMm: BOARD_WOOD_THICKNESSES,
    lambdaWmK: 0.23,
    vaporMu: 51,
    densityLabel: '550 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-47-polietileno',
    label: 'Polietileno',
    defaultName: 'Polietileno',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.2,
    typicalThicknessesMm: [0.15, 0.2, 0.25],
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 151800,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-49-fc-tinglado',
    label: 'Revestimiento exterior fibrocemento tinglado',
    defaultName: 'Fibrocemento tinglado',
    group: 'DITEC (nov. 2025)',
    hatch: 'cement',
    defaultThicknessMm: 6,
    typicalThicknessesMm: [6, 8, 10],
    lambdaWmK: 0.23,
    vaporMu: 139,
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-50-revoque-fino-tierra',
    label: 'Revoque fino de tierra',
    defaultName: 'Revoque fino de tierra',
    group: 'DITEC (nov. 2025)',
    hatch: 'brick',
    defaultThicknessMm: 30,
    typicalThicknessesMm: EARTH_THICKNESSES,
    lambdaWmK: 0.55,
    vaporMu: 13,
    note: '2½ arena gruesa, 1½ fina, 1 arcilla y agua',
  },
  {
    id: 'ditec-51-revoque-grueso-tierra',
    label: 'Revoque grueso de tierra',
    defaultName: 'Revoque grueso de tierra',
    group: 'DITEC (nov. 2025)',
    hatch: 'brick',
    defaultThicknessMm: 30,
    typicalThicknessesMm: EARTH_THICKNESSES,
    lambdaWmK: 0.74,
    vaporMu: 17,
    note: '2½ arena gruesa, 1½ fina, 1 arcilla, ½ paja, 1 agua',
  },
  {
    id: 'ditec-52-smartpanel',
    label: 'SmartPanel',
    defaultName: 'SmartPanel',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 11.1,
    typicalThicknessesMm: [9.5, 11.1],
    lambdaWmK: 0.14,
    vaporMu: 316,
  },
  {
    id: 'ditec-53-terciado-ranurado',
    label: 'Terciado ranurado ρ = 570 kg/m³',
    defaultName: 'Terciado ranurado',
    group: 'DITEC (nov. 2025)',
    hatch: 'wood',
    defaultThicknessMm: 9,
    typicalThicknessesMm: BOARD_WOOD_THICKNESSES,
    lambdaWmK: 0.23,
    vaporMu: 293,
    densityLabel: '570 kg/m³',
  },
  {
    id: 'ditec-54-typar',
    label: 'Typar',
    defaultName: 'Typar',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.175,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 1690,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-55-typro',
    label: 'Typro',
    defaultName: 'Typro',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 3.5,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 253,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-56-tyvek',
    label: 'Tyvek homewrap',
    defaultName: 'Tyvek homewrap',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.12,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 1761,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-57-volcan-wrap',
    label: 'Volcán Wrap',
    defaultName: 'Volcán Wrap',
    group: 'DITEC (nov. 2025)',
    hatch: 'metal',
    defaultThicknessMm: 0.095,
    lambdaWmK: null,
    thermalR: 0,
    vaporMu: 125839,
    note: 'Espesor < 3 mm (R = 0)',
  },
  {
    id: 'ditec-58-yc-rf',
    label: 'Yeso cartón RF ρ = 840 kg/m³',
    defaultName: 'Yeso-cartón RF',
    group: 'DITEC (nov. 2025)',
    hatch: 'gypsum_rf',
    defaultThicknessMm: 12.5,
    typicalThicknessesMm: BOARD_YC_THICKNESSES,
    lambdaWmK: 0.31,
    vaporMu: 12,
    densityLabel: '840 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-59-yc-rh',
    label: 'Yeso cartón RH ρ = 760 kg/m³',
    defaultName: 'Yeso-cartón RH',
    group: 'DITEC (nov. 2025)',
    hatch: 'gypsum_rh',
    defaultThicknessMm: 12.5,
    typicalThicknessesMm: BOARD_YC_THICKNESSES,
    lambdaWmK: 0.26,
    vaporMu: 11,
    densityLabel: '760 kg/m³',
    note: 'λ NCh853.2021',
  },
  {
    id: 'ditec-60-yc-st',
    label: 'Yeso Cartón ST ρ = 750 kg/m³',
    defaultName: 'Yeso-cartón ST',
    group: 'DITEC (nov. 2025)',
    hatch: 'gypsum',
    defaultThicknessMm: 10,
    typicalThicknessesMm: BOARD_YC_THICKNESSES,
    lambdaWmK: 0.24,
    vaporMu: 20,
    densityLabel: '750 kg/m³',
    note: 'λ NCh853.2021',
  },

  // Biblioteca de usuario (ejemplo incluido en la planilla)
  {
    id: 'usr-glypac',
    label: 'Lana de vidrio Glypac - ETEX',
    defaultName: 'Lana de vidrio Glypac',
    group: 'Biblioteca de usuario',
    hatch: 'batting',
    defaultThicknessMm: 100,
    typicalThicknessesMm: INS_THICKNESSES,
    lambdaWmK: 0.032,
    vaporMu: 1,
    note: 'Ficha técnica (planilla DITEC)',
  },
  {
    id: 'usr-quadro-40x25-pol-foil',
    label: 'QUADRO 40X25 POL FOIL (acero prepintado · exento §1.3)',
    defaultName: 'QUADRO 40X25 POL FOIL',
    group: 'Biblioteca de usuario',
    hatch: 'quadro_40x25',
    defaultThicknessMm: 25,
    typicalThicknessesMm: [25],
    lambdaWmK: null,
    thermalR: null,
    vaporMu: null,
    vaporSdM: null,
    hygroExempt: true,
    note: 'Revestimiento acero con cámaras de aire · Exento según 1.3 Res. Ex. 1802 (2025)',
  },

  // ISO 10456 — Tabla 3 (valores térmicos y difusión de vapor de diseño)
  { id: 'iso3-asfalto', label: 'Asfalto (2100 kg/m³)', defaultName: 'Asfalto', group: 'ISO 10456 — Tabla 3', hatch: 'cement', defaultThicknessMm: 20, typicalThicknessesMm: [10, 15, 20, 30, 50], lambdaWmK: 0.7, vaporMu: 50000, vaporMuWet: 50000 },
  { id: 'iso3-bitumen-puro', label: 'Bitumen puro (1050 kg/m³)', defaultName: 'Bitumen puro', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 3, typicalThicknessesMm: [2, 3, 4, 5], lambdaWmK: 0.17, vaporMu: 50000, vaporMuWet: 50000 },
  { id: 'iso3-bitumen-fieltro', label: 'Bitumen fieltro/lámina (1100 kg/m³)', defaultName: 'Bitumen fieltro', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 3, typicalThicknessesMm: [2, 3, 4], lambdaWmK: 0.23, vaporMu: 50000, vaporMuWet: 50000 },
  { id: 'iso3-hormigon-1800', label: 'Hormigón densidad media (1800 kg/m³)', defaultName: 'Hormigón 1800 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'concrete', defaultThicknessMm: 150, lambdaWmK: 1.15, vaporMu: 100, vaporMuWet: 60 },
  { id: 'iso3-hormigon-2000', label: 'Hormigón densidad media (2000 kg/m³)', defaultName: 'Hormigón 2000 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'concrete', defaultThicknessMm: 150, lambdaWmK: 1.35, vaporMu: 100, vaporMuWet: 60 },
  { id: 'iso3-hormigon-2200', label: 'Hormigón densidad media (2200 kg/m³)', defaultName: 'Hormigón 2200 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'concrete', defaultThicknessMm: 150, lambdaWmK: 1.65, vaporMu: 120, vaporMuWet: 70 },
  { id: 'iso3-hormigon-2400', label: 'Hormigón densidad alta (2400 kg/m³)', defaultName: 'Hormigón 2400 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'concrete', defaultThicknessMm: 150, lambdaWmK: 2.0, vaporMu: 130, vaporMuWet: 80 },
  { id: 'iso3-ha-1pct', label: 'Hormigón armado 1% acero (2300 kg/m³)', defaultName: 'Hormigón armado (1% acero)', group: 'ISO 10456 — Tabla 3', hatch: 'concrete', defaultThicknessMm: 150, lambdaWmK: 2.3, vaporMu: 130, vaporMuWet: 80 },
  { id: 'iso3-ha-2pct', label: 'Hormigón armado 2% acero (2400 kg/m³)', defaultName: 'Hormigón armado (2% acero)', group: 'ISO 10456 — Tabla 3', hatch: 'concrete', defaultThicknessMm: 150, lambdaWmK: 2.5, vaporMu: 130, vaporMuWet: 80 },
  { id: 'iso3-piso-caucho', label: 'Recubrimiento caucho (1200 kg/m³)', defaultName: 'Recubrimiento caucho', group: 'ISO 10456 — Tabla 3', hatch: 'silicate', defaultThicknessMm: 5, typicalThicknessesMm: [3, 5, 8, 10], lambdaWmK: 0.17, vaporMu: 10000, vaporMuWet: 10000 },
  { id: 'iso3-piso-plastico', label: 'Recubrimiento plástico (1700 kg/m³)', defaultName: 'Recubrimiento plástico', group: 'ISO 10456 — Tabla 3', hatch: 'silicate', defaultThicknessMm: 4, typicalThicknessesMm: [2, 3, 4, 6], lambdaWmK: 0.25, vaporMu: 10000, vaporMuWet: 10000 },
  { id: 'iso3-piso-linoleo', label: 'Linóleo (1200 kg/m³)', defaultName: 'Linóleo', group: 'ISO 10456 — Tabla 3', hatch: 'silicate', defaultThicknessMm: 3, typicalThicknessesMm: [2, 3, 4], lambdaWmK: 0.17, vaporMu: 1000, vaporMuWet: 800 },
  { id: 'iso3-piso-alfombra', label: 'Alfombra / recubrimiento textil (200 kg/m³)', defaultName: 'Alfombra / textil', group: 'ISO 10456 — Tabla 3', hatch: 'batting', defaultThicknessMm: 10, typicalThicknessesMm: [6, 8, 10, 15], lambdaWmK: 0.06, vaporMu: 5, vaporMuWet: 5 },
  { id: 'iso3-vidrio-float', label: 'Vidrio cal sodada / flotado (2500 kg/m³)', defaultName: 'Vidrio flotado', group: 'ISO 10456 — Tabla 3', hatch: 'silicate', defaultThicknessMm: 6, typicalThicknessesMm: [4, 5, 6, 8, 10, 12], lambdaWmK: 1.0, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-aluminio', label: 'Aleaciones de aluminio (2800 kg/m³)', defaultName: 'Aluminio', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 2, typicalThicknessesMm: [0.5, 1, 2, 3, 5], lambdaWmK: 160, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-acero', label: 'Acero (7800 kg/m³)', defaultName: 'Acero', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 2, typicalThicknessesMm: [0.5, 1, 2, 3, 5], lambdaWmK: 50, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-acero-inox-17', label: 'Acero inoxidable (λ = 17, 7900 kg/m³)', defaultName: 'Acero inoxidable', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 1, typicalThicknessesMm: [0.5, 1, 2, 3], lambdaWmK: 17, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-cobre', label: 'Cobre (8900 kg/m³)', defaultName: 'Cobre', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 1, typicalThicknessesMm: [0.5, 1, 2], lambdaWmK: 380, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-zinc', label: 'Zinc (7200 kg/m³)', defaultName: 'Zinc', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 0.7, typicalThicknessesMm: [0.5, 0.7, 0.8, 1], lambdaWmK: 110, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-pvc', label: 'Policloruro de vinilo PVC (1390 kg/m³)', defaultName: 'PVC', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 2, typicalThicknessesMm: [1.5, 2, 3, 5], lambdaWmK: 0.17, vaporMu: 50000, vaporMuWet: 50000 },
  { id: 'iso3-policarbonato', label: 'Policarbonato (1200 kg/m³)', defaultName: 'Policarbonato', group: 'ISO 10456 — Tabla 3', hatch: 'silicate', defaultThicknessMm: 6, typicalThicknessesMm: [4, 6, 8, 10], lambdaWmK: 0.2, vaporMu: 5000, vaporMuWet: 5000 },
  { id: 'iso3-pu-espuma', label: 'Espuma de poliuretano PU (70 kg/m³)', defaultName: 'Poliuretano PU', group: 'ISO 10456 — Tabla 3', hatch: 'eps', defaultThicknessMm: 50, typicalThicknessesMm: INS_THICKNESSES, lambdaWmK: 0.05, vaporMu: 60, vaporMuWet: 60 },
  {
    id: 'iso3-adhesivo-pu',
    label: 'Adhesivo de poliuretano (variable)',
    defaultName: 'Adhesivo de poliuretano',
    group: 'ISO 10456 — Tabla 3',
    hatch: 'adhesive',
    defaultThicknessMm: 2,
    typicalThicknessesMm: [1, 2, 3, 5, 10],
    lambdaWmK: 0.05,
    vaporMu: 60,
    vaporMuWet: 60,
    note: 'Espesor variable · ISO 10456 Tabla 3',
  },
  {
    id: 'iso3-foil-polipropileno',
    label: 'Foil de polipropileno (0,2032 mm)',
    defaultName: 'Foil de polipropileno',
    group: 'ISO 10456 — Tabla 3',
    hatch: 'metal',
    defaultThicknessMm: 0.2032,
    lambdaWmK: 0.22,
    vaporMu: 10000,
    vaporMuWet: 10000,
    note: 'ISO 10456 Tabla 3',
  },
  { id: 'iso3-pe-espuma', label: 'Espuma de polietileno (70 kg/m³)', defaultName: 'Espuma polietileno', group: 'ISO 10456 — Tabla 3', hatch: 'eps', defaultThicknessMm: 10, typicalThicknessesMm: [5, 10, 20, 30, 50], lambdaWmK: 0.05, vaporMu: 100, vaporMuWet: 100 },
  { id: 'iso3-elastomero', label: 'Espuma elastomérica flexible (60-80 kg/m³)', defaultName: 'Espuma elastomérica', group: 'ISO 10456 — Tabla 3', hatch: 'eps', defaultThicknessMm: 20, typicalThicknessesMm: [10, 15, 20, 30, 50], lambdaWmK: 0.05, vaporMu: 10000, vaporMuWet: 10000 },
  { id: 'iso3-epdm', label: 'Caucho EPDM (1150 kg/m³)', defaultName: 'EPDM', group: 'ISO 10456 — Tabla 3', hatch: 'metal', defaultThicknessMm: 2, typicalThicknessesMm: [1, 1.5, 2, 3], lambdaWmK: 0.25, vaporMu: 6000, vaporMuWet: 6000 },
  { id: 'iso3-yeso-600', label: 'Yeso aislante (600 kg/m³)', defaultName: 'Yeso 600 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'gypsum', defaultThicknessMm: 15, typicalThicknessesMm: [10, 15, 20, 25], lambdaWmK: 0.18, vaporMu: 10, vaporMuWet: 4 },
  { id: 'iso3-yeso-900', label: 'Yeso (900 kg/m³)', defaultName: 'Yeso 900 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'gypsum', defaultThicknessMm: 15, typicalThicknessesMm: [10, 15, 20, 25], lambdaWmK: 0.4, vaporMu: 10, vaporMuWet: 4 },
  { id: 'iso3-yeso-1200', label: 'Yeso (1200 kg/m³)', defaultName: 'Yeso 1200 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'gypsum', defaultThicknessMm: 15, typicalThicknessesMm: [10, 15, 20, 25], lambdaWmK: 0.57, vaporMu: 10, vaporMuWet: 4 },
  { id: 'iso3-yeso-carton-700', label: 'Yeso cartón ISO 10456 (700 kg/m³)', defaultName: 'Yeso-cartón (ISO)', group: 'ISO 10456 — Tabla 3', hatch: 'gypsum', defaultThicknessMm: 12.5, typicalThicknessesMm: BOARD_YC_THICKNESSES, lambdaWmK: 0.8, vaporMu: 10, vaporMuWet: 4 },
  { id: 'iso3-enlucido-yeso-1000', label: 'Enlucido de yeso (1000 kg/m³)', defaultName: 'Enlucido de yeso', group: 'ISO 10456 — Tabla 3', hatch: 'gypsum', defaultThicknessMm: 15, typicalThicknessesMm: MORTAR_THICKNESSES, lambdaWmK: 0.4, vaporMu: 10, vaporMuWet: 6 },
  { id: 'iso3-enlucido-cal-arena', label: 'Enlucido cal, arena (1600 kg/m³)', defaultName: 'Enlucido cal-arena', group: 'ISO 10456 — Tabla 3', hatch: 'cement', defaultThicknessMm: 20, typicalThicknessesMm: MORTAR_THICKNESSES, lambdaWmK: 0.8, vaporMu: 10, vaporMuWet: 6 },
  { id: 'iso3-enlucido-cemento-arena', label: 'Enlucido cemento, arena (1800 kg/m³)', defaultName: 'Enlucido cemento-arena', group: 'ISO 10456 — Tabla 3', hatch: 'cement', defaultThicknessMm: 20, typicalThicknessesMm: MORTAR_THICKNESSES, lambdaWmK: 1.0, vaporMu: 10, vaporMuWet: 6 },
  { id: 'iso3-suelo-arcilla', label: 'Arcilla o sedimentos (1200-1800 kg/m³)', defaultName: 'Arcilla / sedimentos', group: 'ISO 10456 — Tabla 3', hatch: 'brick', defaultThicknessMm: 100, typicalThicknessesMm: [50, 100, 150, 200], lambdaWmK: 1.5, vaporMu: 50, vaporMuWet: 50 },
  { id: 'iso3-suelo-arena-grava', label: 'Arena y grava (1700-2200 kg/m³)', defaultName: 'Arena y grava', group: 'ISO 10456 — Tabla 3', hatch: 'cement', defaultThicknessMm: 100, typicalThicknessesMm: [50, 100, 150, 200], lambdaWmK: 2.0, vaporMu: 50, vaporMuWet: 50 },
  { id: 'iso3-granito', label: 'Granito (2500-2700 kg/m³)', defaultName: 'Granito', group: 'ISO 10456 — Tabla 3', hatch: 'ceramic', defaultThicknessMm: 20, typicalThicknessesMm: [15, 20, 30, 50], lambdaWmK: 2.8, vaporMu: 10000, vaporMuWet: 10000 },
  { id: 'iso3-marmol', label: 'Mármol (2800 kg/m³)', defaultName: 'Mármol', group: 'ISO 10456 — Tabla 3', hatch: 'ceramic', defaultThicknessMm: 20, typicalThicknessesMm: [15, 20, 30], lambdaWmK: 3.5, vaporMu: 10000, vaporMuWet: 10000 },
  { id: 'iso3-pizarra', label: 'Pizarra (2000-2800 kg/m³)', defaultName: 'Pizarra', group: 'ISO 10456 — Tabla 3', hatch: 'ceramic', defaultThicknessMm: 15, typicalThicknessesMm: [10, 15, 20, 30], lambdaWmK: 2.2, vaporMu: 1000, vaporMuWet: 800 },
  { id: 'iso3-piedra-pomez', label: 'Piedra pómez natural (400 kg/m³)', defaultName: 'Piedra pómez', group: 'ISO 10456 — Tabla 3', hatch: 'ceramic', defaultThicknessMm: 100, typicalThicknessesMm: [50, 100, 140], lambdaWmK: 0.12, vaporMu: 8, vaporMuWet: 6 },
  { id: 'iso3-teja-arcilla', label: 'Teja arcilla (2000 kg/m³)', defaultName: 'Teja arcilla', group: 'ISO 10456 — Tabla 3', hatch: 'brick', defaultThicknessMm: 15, typicalThicknessesMm: [12, 15, 20], lambdaWmK: 1.0, vaporMu: 40, vaporMuWet: 30 },
  { id: 'iso3-teja-concreto', label: 'Teja concreto (2100 kg/m³)', defaultName: 'Teja concreto', group: 'ISO 10456 — Tabla 3', hatch: 'cement', defaultThicknessMm: 15, typicalThicknessesMm: [12, 15, 20], lambdaWmK: 1.5, vaporMu: 100, vaporMuWet: 60 },
  { id: 'iso3-baldosa-ceramica', label: 'Baldosa cerámica / porcelana (2300 kg/m³)', defaultName: 'Cerámica / porcelana', group: 'ISO 10456 — Tabla 3', hatch: 'ceramic', defaultThicknessMm: 10, typicalThicknessesMm: CERAMIC_THICKNESSES, lambdaWmK: 1.3, vaporMu: 'inf', vaporMuWet: 'inf' },
  { id: 'iso3-pino-450', label: 'Madera pino (450 kg/m³)', defaultName: 'Pino 450 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 45, typicalThicknessesMm: TIMBER_THICKNESSES, lambdaWmK: 0.12, vaporMu: 50, vaporMuWet: 20 },
  { id: 'iso3-pino-500', label: 'Madera pino (500 kg/m³)', defaultName: 'Pino 500 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 45, typicalThicknessesMm: TIMBER_THICKNESSES, lambdaWmK: 0.13, vaporMu: 50, vaporMuWet: 20 },
  { id: 'iso3-pino-700', label: 'Madera pino (700 kg/m³)', defaultName: 'Pino 700 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 45, typicalThicknessesMm: TIMBER_THICKNESSES, lambdaWmK: 0.18, vaporMu: 200, vaporMuWet: 50 },
  { id: 'iso3-contrachapada-300', label: 'Contrachapada (300 kg/m³)', defaultName: 'Contrachapada 300', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 12, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.09, vaporMu: 150, vaporMuWet: 50 },
  { id: 'iso3-contrachapada-500', label: 'Contrachapada (500 kg/m³)', defaultName: 'Contrachapada 500', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 12, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.13, vaporMu: 200, vaporMuWet: 70 },
  { id: 'iso3-contrachapada-700', label: 'Contrachapada (700 kg/m³)', defaultName: 'Contrachapada 700', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 15, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.17, vaporMu: 220, vaporMuWet: 90 },
  { id: 'iso3-particulas-cemento', label: 'Partículas aglomeradas con cemento (1200 kg/m³)', defaultName: 'Tablero madera-cemento', group: 'ISO 10456 — Tabla 3', hatch: 'cement', defaultThicknessMm: 12, typicalThicknessesMm: [10, 12, 16, 18], lambdaWmK: 0.23, vaporMu: 50, vaporMuWet: 30 },
  { id: 'iso3-aglomerada-600', label: 'Tablero aglomerado (600 kg/m³)', defaultName: 'Aglomerado 600', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 15, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.14, vaporMu: 50, vaporMuWet: 15 },
  { id: 'iso3-osb-650', label: 'OSB (650 kg/m³)', defaultName: 'OSB 650 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 11.1, typicalThicknessesMm: BOARD_OSB_THICKNESSES, lambdaWmK: 0.13, vaporMu: 50, vaporMuWet: 30 },
  { id: 'iso3-mdf-250', label: 'Fibras / MDF baja densidad (250 kg/m³)', defaultName: 'MDF 250 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 12, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.07, vaporMu: 5, vaporMuWet: 3 },
  { id: 'iso3-mdf-600', label: 'Fibras / MDF (600 kg/m³)', defaultName: 'MDF 600 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 12, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.14, vaporMu: 20, vaporMuWet: 12 },
  { id: 'iso3-mdf-800', label: 'Fibras / MDF alta densidad (800 kg/m³)', defaultName: 'MDF 800 kg/m³', group: 'ISO 10456 — Tabla 3', hatch: 'wood', defaultThicknessMm: 12, typicalThicknessesMm: BOARD_WOOD_THICKNESSES, lambdaWmK: 0.18, vaporMu: 30, vaporMuWet: 20 },

  // ISO 10456 — Tabla 5 (difusión de vapor — espesor de aire equivalente Sd [m])
  { id: 'iso5-pe-015', label: 'Polietileno 0,15 mm (Sd = 50 m)', defaultName: 'Polietileno 0,15 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.15, lambdaWmK: null, thermalR: 0, vaporSdM: 50, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-pe-025', label: 'Polietileno 0,25 mm (Sd = 100 m)', defaultName: 'Polietileno 0,25 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.25, lambdaWmK: null, thermalR: 0, vaporSdM: 100, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-poliester-02', label: 'Lámina de poliéster 0,2 mm (Sd = 50 m)', defaultName: 'Lámina poliéster 0,2 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.2, lambdaWmK: null, thermalR: 0, vaporSdM: 50, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-pvc', label: 'Lámina de PVC (Sd = 30 m)', defaultName: 'Lámina PVC', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.2, lambdaWmK: null, thermalR: 0, vaporSdM: 30, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-aluminio-005', label: 'Lámina de aluminio 0,05 mm (Sd = 1500 m)', defaultName: 'Lámina aluminio 0,05 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.05, lambdaWmK: null, thermalR: 0, vaporSdM: 1500, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-pe-015-b', label: 'Lámina de PE 0,15 mm (Sd = 8 m)', defaultName: 'Lámina PE 0,15 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.15, lambdaWmK: null, thermalR: 0, vaporSdM: 8, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-papel-bituminoso', label: 'Papel bituminoso 0,1 mm (Sd = 2 m)', defaultName: 'Papel bituminoso 0,1 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.1, lambdaWmK: null, thermalR: 0, vaporSdM: 2, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-papel-aluminio', label: 'Papel de aluminio 0,4 mm (Sd = 10 m)', defaultName: 'Papel aluminio 0,4 mm', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.4, lambdaWmK: null, thermalR: 0, vaporSdM: 10, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-membrana-resp', label: 'Membrana respirable (Sd = 0,2 m)', defaultName: 'Membrana respirable', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.2, lambdaWmK: null, thermalR: 0, vaporSdM: 0.2, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-pintura-emulsion', label: 'Pintura - emulsión (Sd = 0,1 m)', defaultName: 'Pintura emulsión', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.05, lambdaWmK: null, thermalR: 0, vaporSdM: 0.1, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-pintura-gloss', label: 'Pintura - gloss (Sd = 3 m)', defaultName: 'Pintura gloss', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'metal', defaultThicknessMm: 0.05, lambdaWmK: null, thermalR: 0, vaporSdM: 3, note: 'ISO 10456 Tabla 5' },
  { id: 'iso5-papel-mural', label: 'Papel mural vinílico (Sd = 2 m)', defaultName: 'Papel mural vinílico', group: 'ISO 10456 — Tabla 5 (Sd)', hatch: 'silicate', defaultThicknessMm: 0.5, lambdaWmK: null, thermalR: 0, vaporSdM: 2, note: 'ISO 10456 Tabla 5' },
];

export const FREE_MATERIAL_GROUPS: MaterialLibraryGroup[] = [
  'Materiales propios',
  'Estructuras con cavidad',
  'Cámara de aire (NCh 853 / NCh 1973)',
  'DITEC (nov. 2025)',
  'Biblioteca de usuario',
  'ISO 10456 — Tabla 3',
  'ISO 10456 — Tabla 5 (Sd)',
];

const BUILTIN_MATERIAL_MAP: Record<string, DitecMaterialEntry> = Object.fromEntries(
  FREE_MATERIALS_LIBRARY.map((m) => [m.id, m])
);

export const FREE_MATERIAL_MAP: Record<string, DitecMaterialEntry> = {
  ...BUILTIN_MATERIAL_MAP,
};

let customMaterialsRegistry: DitecMaterialEntry[] = [];

export function syncCustomMaterials(items: DitecMaterialEntry[]): void {
  customMaterialsRegistry = items.slice();
  for (const key of Object.keys(FREE_MATERIAL_MAP)) {
    if (!BUILTIN_MATERIAL_MAP[key]) {
      delete FREE_MATERIAL_MAP[key];
    }
  }
  for (const item of customMaterialsRegistry) {
    FREE_MATERIAL_MAP[item.id] = item;
  }
}

export function getCustomMaterialsRegistry(): DitecMaterialEntry[] {
  return customMaterialsRegistry;
}

export function getCombinedMaterials(customItems?: DitecMaterialEntry[]): DitecMaterialEntry[] {
  const custom = customItems ?? customMaterialsRegistry;
  return custom.length > 0 ? [...custom, ...FREE_MATERIALS_LIBRARY] : FREE_MATERIALS_LIBRARY;
}

export function getMaterialGroups(customItems?: DitecMaterialEntry[]): MaterialLibraryGroup[] {
  const custom = customItems ?? customMaterialsRegistry;
  return custom.length > 0
    ? FREE_MATERIAL_GROUPS
    : FREE_MATERIAL_GROUPS.filter((g) => g !== 'Materiales propios');
}

const BASE_ASSET_URL = import.meta.env.BASE_URL;

export const MATERIAL_SOURCE_PDFS = {
  ditec: `${BASE_ASSET_URL}assets/aistudio/materiales_planilla_ditec_38421e21.pdf`,
  res1802: `${BASE_ASSET_URL}assets/aistudio/Condiciones-de-Calculos-Condensacion_Res.-Ex.-1802_b647e515.pdf`,
  cieloOmega: `${BASE_ASSET_URL}assets/aistudio/cielo_omega_35-40_58439a12.pdf`,
} as const;

export interface MaterialSourceInfo {
  label: string;
  url?: string;
}

export function sanitizeSourceUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function getMaterialSourceInfo(mat: DitecMaterialEntry): MaterialSourceInfo {
  if (mat.isCustom || mat.group === 'Materiales propios') {
    return {
      label: mat.source?.trim() || 'Material propio (ingresado por usuario)',
      url: sanitizeSourceUrl(mat.sourceUrl),
    };
  }
  if (mat.source) {
    return {
      label: mat.source,
      url: sanitizeSourceUrl(mat.sourceUrl) ?? mat.sourceUrl,
    };
  }
  if (mat.id === 'struct-steel-r40' || mat.id === 'struct-steel-r35') {
    return {
      label: 'Ficha técnica perfiles cielo omega 35R / 40R',
      url: MATERIAL_SOURCE_PDFS.cieloOmega,
    };
  }
  if (mat.id === 'struct-steel-stud') {
    return {
      label: 'ISO 10456 (λ acero = 50 W/mK) · Perfil C estándar',
      url: MATERIAL_SOURCE_PDFS.res1802,
    };
  }
  if (mat.id === 'struct-wood-stud') {
    return {
      label: 'Planilla DITEC (nov. 2025) · NCh 853.2021',
      url: MATERIAL_SOURCE_PDFS.ditec,
    };
  }
  if (mat.group === 'Cámara de aire (NCh 853 / NCh 1973)') {
    return {
      label: 'NCh 853 / NCh 1973 · Res. Ex. 1802 MINVU',
      url: MATERIAL_SOURCE_PDFS.res1802,
    };
  }
  if (mat.group === 'DITEC (nov. 2025)') {
    return {
      label: 'Planilla DITEC (nov. 2025)',
      url: MATERIAL_SOURCE_PDFS.ditec,
    };
  }
  if (mat.group === 'Biblioteca de usuario') {
    if (mat.id === 'usr-quadro-40x25-pol-foil') {
      return {
        label: 'Res. Ex. 1802 §1.3 (exento condensación)',
        url: MATERIAL_SOURCE_PDFS.res1802,
      };
    }
    return {
      label: 'Ficha técnica (planilla DITEC)',
      url: MATERIAL_SOURCE_PDFS.ditec,
    };
  }
  if (mat.group === 'ISO 10456 — Tabla 3') {
    return {
      label: 'ISO 10456 — Tabla 3 · Res. Ex. 1802 MINVU',
      url: MATERIAL_SOURCE_PDFS.res1802,
    };
  }
  if (mat.group === 'ISO 10456 — Tabla 5 (Sd)') {
    return {
      label: 'ISO 10456 — Tabla 5 · Res. Ex. 1802 MINVU',
      url: MATERIAL_SOURCE_PDFS.res1802,
    };
  }
  return { label: mat.group };
}

/**
 * Unventilated vertical air cavity thermal resistance [m²·K/W] for horizontal heat flow
 * per NCh 853 / NCh 1973.
 */
export function getAirCavityResistance(
  thicknessMm: number,
  heatFlow: 'horizontal' | 'ascendente' | 'descendente' = 'horizontal'
): number {
  const e = Math.max(0, Number(thicknessMm) || 0);
  if (e < 5) return 0;
  if (e < 7) return 0.11;
  if (e < 10) return 0.13;
  if (e < 15) return 0.15;
  if (e < 20) return heatFlow === 'ascendente' ? 0.16 : 0.17;
  if (heatFlow === 'ascendente') return 0.16;
  if (heatFlow === 'descendente') return e < 25 ? 0.19 : 0.21;
  return 0.18;
}

/**
 * Equivalent air layer thickness Sd [m] for a single free layer.
 * Uses direct Sd when present, otherwise Sd = e[m] * μ.
 */
export function getLayerSdM(layer: FreeLayer): number | 'inf' | null {
  if (layer.vaporSdM !== undefined && layer.vaporSdM !== null) {
    return layer.vaporSdM;
  }
  if (layer.vaporMu === 'inf') return 'inf';
  if (typeof layer.vaporMu === 'number' && layer.vaporMu >= 0) {
    const eMeters = Math.max(0, Number(layer.thicknessMm) || 0) / 1000;
    return Math.round(eMeters * layer.vaporMu * 10000) / 10000;
  }
  return null;
}

export function formatVaporMu(value: VaporValue | undefined): string {
  if (value === 'inf') return '∞';
  if (value === null || value === undefined) return '—';
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
}

export function formatSdM(value: number | 'inf' | null | undefined): string {
  if (value === 'inf') return '∞';
  if (value === null || value === undefined) return '—';
  if (value === 0) return '0';
  if (value < 0.01) return value.toFixed(4);
  if (value < 1) return value.toFixed(3);
  if (value < 100) return value.toFixed(2);
  return value.toFixed(1);
}

export function getDefaultMaterialForHatch(hatch: FreeLayerHatch): DitecMaterialEntry {
  const map: Record<FreeLayerHatch, string> = {
    gypsum: 'ditec-60-yc-st',
    gypsum_rf: 'ditec-58-yc-rf',
    gypsum_rh: 'ditec-59-yc-rh',
    cement: 'ditec-16-fibrocemento-1250',
    silicate: 'ditec-34-papel-decomural',
    wood: 'ditec-32-osb',
    ceramic: 'ditec-04-enchape-ceramico',
    concrete: 'ditec-21-hormigon-h20',
    brick: 'ditec-24-ladrillo-fiscal',
    batting: 'ditec-26-lana-vidrio-11',
    eps: 'ditec-09-eps-20',
    steel_stud: 'struct-steel-stud',
    steel_r35: 'struct-steel-r35',
    steel_r40: 'struct-steel-r40',
    wood_stud: 'struct-wood-stud',
    air: 'air-unventilated',
    metal: 'iso3-acero',
    quadro_40x25: 'usr-quadro-40x25-pol-foil',
    adhesive: 'iso3-adhesivo-pu',
  };
  return FREE_MATERIAL_MAP[map[hatch]] ?? FREE_MATERIAL_MAP['ditec-60-yc-st'];
}

export function resolveLayerMaterial(layer: FreeLayer): DitecMaterialEntry | null {
  if (layer.materialId && FREE_MATERIAL_MAP[layer.materialId]) {
    return FREE_MATERIAL_MAP[layer.materialId];
  }
  return getDefaultMaterialForHatch(layer.hatch);
}

export function applyMaterialToLayer(
  layer: FreeLayer,
  material: DitecMaterialEntry,
  keepThickness = false
): FreeLayer {
  const isFraming =
    material.hatch === 'steel_stud' ||
    material.hatch === 'steel_r35' ||
    material.hatch === 'steel_r40' ||
    material.hatch === 'wood_stud';
  const isCav = isFraming || material.hatch === 'air';
  const defaultSpacing =
    material.hatch === 'steel_r35' ||
    material.hatch === 'steel_r40' ||
    material.hatch === 'wood_stud'
      ? 40
      : 60;
  return {
    ...layer,
    materialId: material.id,
    name: material.defaultName,
    hatch: material.hatch,
    thicknessMm:
      material.fixedThicknessMm !== undefined
        ? material.fixedThicknessMm
        : keepThickness
        ? layer.thicknessMm
        : material.defaultThicknessMm,
    lambdaWmK: material.lambdaWmK,
    thermalR: material.thermalR ?? null,
    vaporMu: material.vaporMu ?? null,
    vaporMuWet: material.vaporMuWet ?? null,
    vaporSdM: material.vaporSdM ?? null,
    hygroExempt: material.hygroExempt ?? false,
    ...(isFraming
      ? { spacingCm: layer.spacingCm && layer.spacingCm > 0 ? layer.spacingCm : defaultSpacing }
      : { spacingCm: undefined }),
    ...(isCav ? {} : { allowCavity: false, children: [] }),
  };
}
