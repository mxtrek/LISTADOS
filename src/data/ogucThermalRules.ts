// Exigencias térmicas oficiales:
// - Art. 4.1.10 OGUC (D.S. N° 15, Diario Oficial 27.05.2024, vigente desde 28.11.2025)
// - Proyecto PPDA Puerto Aysén (Art. 18, Tablas N° 11, 12, 13, 16, 17 y 19 — Folios 1263–1274)

import {
  PPDA_AYSEN_REQUIREMENT,
  type ClimateCityPreset,
  type ThermalZoneCode,
} from './res1802Cities';

export const OGUC_THERMAL_PDF_PATH = `${import.meta.env.BASE_URL}assets/aistudio/Modificacion-art-4110-OGUC_Reglamentacion-Termica_7381a9a5.pdf`;
export const PPDA_AYSEN_PDF_PATH = `${import.meta.env.BASE_URL}assets/aistudio/Folio_1263-1274_331d6b05.pdf`;

export type ThermalDestinoCategory =
  | 'residencial'
  | 'hoteles'
  | 'educacion'
  | 'salud'
  | 'exento';

export interface ThermalDestinoMapping {
  category: ThermalDestinoCategory;
  appliesArt4110: boolean;
  numeralLabel: string;
  scopeNote: string;
}

export function getThermalDestinoMapping(destinoId: string): ThermalDestinoMapping {
  if (destinoId === 't1_habitacional') {
    return {
      category: 'residencial',
      appliesArt4110: true,
      numeralLabel: 'Art. 4.1.10 N° 1 — Uso Residencial (Tablas 1, 2, 3 y 6)',
      scopeNote: 'Edificaciones de uso residencial (Art. 2.1.25 OGUC).',
    };
  }
  if (destinoId === 't1_hoteles') {
    return {
      category: 'hoteles',
      appliesArt4110: true,
      numeralLabel: 'Art. 4.1.10 N° 1 y N° 2 A.5 — Residencial Hoteles (Tablas 1, 2, 6 y 12)',
      scopeNote:
        'Aplica envolvente térmica (Tablas 1, 2 y 6) y complejo de ventanas según Tabla 12. Exento de condensación, infiltración, permeabilidad y ventilación.',
    };
  }
  if (destinoId === 't2_docentes') {
    return {
      category: 'educacion',
      appliesArt4110: true,
      numeralLabel: 'Art. 4.1.10 N° 2 — Equipamiento Educación (Tablas 10, 11, 12 y 13)',
      scopeNote: 'Edificaciones de uso equipamiento clase Educación (Art. 2.1.33 OGUC).',
    };
  }
  if (destinoId === 't1_salud_hospital' || destinoId === 't1_salud_policlinicos') {
    return {
      category: 'salud',
      appliesArt4110: true,
      numeralLabel: 'Art. 4.1.10 N° 2 — Equipamiento Salud (Tablas 10, 11, 12 y 13)',
      scopeNote:
        'Edificaciones de uso equipamiento clase Salud (excepto cementerios y crematorios). Exento de exigencia de ventilación (N° 2 letra D).',
    };
  }
  return {
    category: 'exento',
    appliesArt4110: false,
    numeralLabel: 'Art. 4.1.10 OGUC — Destino no afecto',
    scopeNote:
      'El Art. 4.1.10 OGUC rige exclusivamente para edificaciones de uso Residencial y de Equipamiento clases Educación y Salud (exceptuados cementerios y crematorios).',
  };
}

export interface ThermalComplexRequirement {
  id: string;
  label: string;
  sublabel?: string;
  uMax: number | null; // W/(m²K)
  rtMin: number | null; // (m²K)/W
  r100Min: number | null; // [(m²K)/W] x 100 (NCh 2251)
  tableRef: string;
}

interface ZoneEnvelopeValues {
  techU: number;
  techRt: number;
  techR100: number;
  muroResU: number;
  muroResRt: number;
  muroResR100: number;
  muroEquipU: number;
  muroEquipRt: number;
  muroEquipR100: number;
  pisoVentU: number;
  pisoVentRt: number;
  pisoVentR100: number;
  puertaU: number | null;
  puertaRt: number | null;
  sobrecimientoR100: number | null;
  permeabilidad100Pa: string | null;
  ventanaEquipU: number;
  ventanaEquipRt: number;
}

// Valores exactos de Tablas 1, 2, 6, 9, 10, 11, 12, 13 y 16 del D.S. N° 15 (Art. 4.1.10 OGUC)
const ZONE_ENVELOPE_TABLE: Record<ThermalZoneCode, ZoneEnvelopeValues> = {
  A: {
    techU: 0.84,
    techRt: 1.19,
    techR100: 119,
    muroResU: 2.1,
    muroResRt: 0.48,
    muroResR100: 48,
    muroEquipU: 2.0,
    muroEquipRt: 0.5,
    muroEquipR100: 50,
    pisoVentU: 3.6,
    pisoVentRt: 0.28,
    pisoVentR100: 28,
    puertaU: null,
    puertaRt: null,
    sobrecimientoR100: null,
    permeabilidad100Pa: null,
    ventanaEquipU: 5.8,
    ventanaEquipRt: 0.17,
  },
  B: {
    techU: 0.47,
    techRt: 2.13,
    techR100: 213,
    muroResU: 0.8,
    muroResRt: 1.25,
    muroResR100: 125,
    muroEquipU: 0.8,
    muroEquipRt: 1.25,
    muroEquipR100: 125,
    pisoVentU: 0.7,
    pisoVentRt: 1.43,
    pisoVentR100: 143,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 45,
    permeabilidad100Pa: 'Clase 1',
    ventanaEquipU: 3.6,
    ventanaEquipRt: 0.28,
  },
  C: {
    techU: 0.47,
    techRt: 2.13,
    techR100: 213,
    muroResU: 0.8,
    muroResRt: 1.25,
    muroResR100: 125,
    muroEquipU: 0.8,
    muroEquipRt: 1.25,
    muroEquipR100: 125,
    pisoVentU: 0.87,
    pisoVentRt: 1.15,
    pisoVentR100: 115,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 45,
    permeabilidad100Pa: 'Clase 1',
    ventanaEquipU: 3.6,
    ventanaEquipRt: 0.28,
  },
  D: {
    techU: 0.38,
    techRt: 2.63,
    techR100: 263,
    muroResU: 0.8,
    muroResRt: 1.25,
    muroResR100: 125,
    muroEquipU: 0.6,
    muroEquipRt: 1.67,
    muroEquipR100: 167,
    pisoVentU: 0.6,
    pisoVentRt: 1.67,
    pisoVentR100: 167,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 45,
    permeabilidad100Pa: 'Clase 2',
    ventanaEquipU: 3.6,
    ventanaEquipRt: 0.28,
  },
  E: {
    techU: 0.33,
    techRt: 3.03,
    techR100: 303,
    muroResU: 0.6,
    muroResRt: 1.67,
    muroResR100: 167,
    muroEquipU: 0.6,
    muroEquipRt: 1.67,
    muroEquipR100: 167,
    pisoVentU: 0.6,
    pisoVentRt: 1.67,
    pisoVentR100: 167,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 45,
    permeabilidad100Pa: 'Clase 2',
    ventanaEquipU: 3.0,
    ventanaEquipRt: 0.33,
  },
  F: {
    techU: 0.28,
    techRt: 3.57,
    techR100: 357,
    muroResU: 0.45,
    muroResRt: 2.22,
    muroResR100: 222,
    muroEquipU: 0.45,
    muroEquipRt: 2.22,
    muroEquipR100: 222,
    pisoVentU: 0.5,
    pisoVentRt: 2.0,
    pisoVentR100: 200,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 91,
    permeabilidad100Pa: 'Clase 2',
    ventanaEquipU: 3.0,
    ventanaEquipRt: 0.33,
  },
  G: {
    techU: 0.28,
    techRt: 3.57,
    techR100: 357,
    muroResU: 0.4,
    muroResRt: 2.5,
    muroResR100: 250,
    muroEquipU: 0.4,
    muroEquipRt: 2.5,
    muroEquipR100: 250,
    pisoVentU: 0.39,
    pisoVentRt: 2.56,
    pisoVentR100: 256,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 91,
    permeabilidad100Pa: 'Clase 3',
    ventanaEquipU: 3.0,
    ventanaEquipRt: 0.33,
  },
  H: {
    techU: 0.25,
    techRt: 4.0,
    techR100: 400,
    muroResU: 0.3,
    muroResRt: 3.33,
    muroResR100: 333,
    muroEquipU: 0.3,
    muroEquipRt: 3.33,
    muroEquipR100: 333,
    pisoVentU: 0.32,
    pisoVentRt: 3.13,
    pisoVentR100: 313,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 91,
    permeabilidad100Pa: 'Clase 3',
    ventanaEquipU: 2.4,
    ventanaEquipRt: 0.42,
  },
  I: {
    techU: 0.25,
    techRt: 4.0,
    techR100: 400,
    muroResU: 0.35,
    muroResRt: 2.86,
    muroResR100: 286,
    muroEquipU: 0.35,
    muroEquipRt: 2.86,
    muroEquipR100: 286,
    pisoVentU: 0.32,
    pisoVentRt: 3.13,
    pisoVentR100: 313,
    puertaU: 1.7,
    puertaRt: 0.59,
    sobrecimientoR100: 91,
    permeabilidad100Pa: 'Clase 3',
    ventanaEquipU: 3.0,
    ventanaEquipRt: 0.33,
  },
};

// Tabla 3 Art. 4.1.10 OGUC — % máximo superficie de ventanas según orientación y U
// Columnas representativas (de las 12 oficiales: ≤0,6 a ≤5,8): ≤1,6 | ≤2,0 | ≤2,8 | ≤3,6 | ≤5,8
export const OGUC_WINDOW_U_COLUMNS = ['≤1,6', '≤2,0', '≤2,8', '≤3,6', '≤5,8'] as const;

export interface WindowOrientationPercentages {
  norte: string[];
  op: string[];
  sur: string[];
  ogt: string[];
}

export const TABLA_3_WINDOWS_OGUC: Record<ThermalZoneCode, WindowOrientationPercentages> = {
  A: {
    norte: ['100%', '100%', '97%', '94%', '50%'],
    op: ['96%', '94%', '87%', '80%', '30%'],
    sur: ['89%', '85%', '78%', '69%', '25%'],
    ogt: ['51%', '50%', '48%', '44%', '25%'],
  },
  B: {
    norte: ['97%', '96%', '92%', '88%', '30%'],
    op: ['87%', '84%', '78%', '71%', '20%'],
    sur: ['78%', '75%', '68%', '59%', '10%'],
    ogt: ['47%', '46%', '43%', '40%', '10%'],
  },
  C: {
    norte: ['93%', '91%', '88%', '83%', '40%'],
    op: ['77%', '75%', '69%', '62%', '35%'],
    sur: ['67%', '64%', '58%', '49%', '15%'],
    ogt: ['44%', '42%', '39%', '35%', '15%'],
  },
  D: {
    norte: ['89%', '87%', '83%', '77%', '25%'],
    op: ['68%', '65%', '60%', '53%', '15%'],
    sur: ['57%', '54%', '48%', '40%', '10%'],
    ogt: ['40%', '38%', '35%', '31%', '10%'],
  },
  E: {
    norte: ['85%', '83%', '78%', '71%', '10%'],
    op: ['58%', '56%', '51%', '45%', '8%'],
    sur: ['46%', '44%', '38%', '31%', '5%'],
    ogt: ['36%', '34%', '30%', '26%', '5%'],
  },
  F: {
    norte: ['80%', '78%', '73%', '65%', '0%'],
    op: ['49%', '47%', '42%', '36%', '0%'],
    sur: ['36%', '34%', '28%', '21%', '0%'],
    ogt: ['31%', '30%', '26%', '21%', '0%'],
  },
  G: {
    norte: ['76%', '74%', '67%', '59%', '0%'],
    op: ['40%', '38%', '34%', '28%', '0%'],
    sur: ['26%', '24%', '19%', '13%', '0%'],
    ogt: ['27%', '26%', '21%', '16%', '0%'],
  },
  H: {
    norte: ['72%', '69%', '62%', '53%', '0%'],
    op: ['31%', '29%', '25%', '20%', '0%'],
    sur: ['25%', '23%', '18%', '12%', '0%'],
    ogt: ['26%', '25%', '20%', '15%', '0%'],
  },
  I: {
    norte: ['67%', '64%', '57%', '46%', '0%'],
    op: ['40%', '38%', '34%', '28%', '0%'],
    sur: ['23%', '21%', '16%', '10%', '0%'],
    ogt: ['24%', '23%', '18%', '13%', '0%'],
  },
};

// Tabla N° 13 PPDA Puerto Aysén (Art. 18, Folio 1267) — % máx. superficie de ventanas (U ≤ 2,80 máx.)
export const PPDA_AYSEN_WINDOW_U_COLUMNS = ['≤0,8', '≤1,2', '≤1,6', '≤2,0', '≤2,4', '≤2,8'] as const;

export const PPDA_AYSEN_WINDOWS_TABLA_13: WindowOrientationPercentages = {
  norte: ['73%', '70%', '67%', '64%', '61%', '57%'],
  op: ['42%', '41%', '40%', '38%', '36%', '34%'],
  sur: ['27%', '25%', '23%', '21%', '18%', '16%'],
  ogt: ['28%', '26%', '24%', '23%', '21%', '18%'],
};

const normalizeName = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim();

// Tablas 7 y 14 Art. 4.1.10 OGUC — Clase de infiltración de aire máxima a 50 Pa (ach) por provincia
const NO_INFILTRATION_COMMUNES = new Set([
  'arica',
  'camarones',
  'iquique',
  'alto hospicio',
  'tocopilla',
  'maria elena',
  'chanaral',
  'diego de almagro',
  'isla de pascua',
]);

const ACH_4_COMMUNES = new Set([
  // Parinacota
  'putre',
  'general lagos',
  // Tamarugal
  'pozo almonte',
  'camina',
  'colchane',
  'huara',
  'pica',
  // El Loa
  'calama',
  'ollague',
  'san pedro de atacama',
  // Coyhaique, Aysén, General Carrera, Capitán Prat
  'coihaique',
  'coyhaique',
  'lago verde',
  'aysen',
  'cisnes',
  'guaitecas',
  'chile chico',
  'rio ibanez',
  'cochrane',
  "o'higgins",
  'tortel',
  // Última Esperanza, Magallanes, Tierra del Fuego, Antártica Chilena
  'natales',
  'torres del paine',
  'punta arenas',
  'laguna blanca',
  'rio verde',
  'san gregorio',
  'porvenir',
  'primavera',
  'timaukel',
  'cabo de hornos',
  'antartica chilena',
]);

const ACH_8_COMMUNES = new Set([
  // Antofagasta
  'antofagasta',
  'mejillones',
  'sierra gorda',
  'taltal',
  // Huasco
  'vallenar',
  'alto del carmen',
  'freirina',
  'huasco',
  // Elqui
  'la serena',
  'coquimbo',
  'andacollo',
  'la higuera',
  'paiguano',
  'vicuna',
  // Choapa
  'illapel',
  'canela',
  'los vilos',
  'salamanca',
  // Petorca
  'la ligua',
  'cabildo',
  'papudo',
  'petorca',
  'zapallar',
  // Quillota
  'quillota',
  'calera',
  'hijuelas',
  'la cruz',
  'nogales',
  // San Felipe de Aconcagua
  'san felipe',
  'catemu',
  'llaillay',
  'panquehue',
  'putaendo',
  'santa maria',
  // San Antonio
  'san antonio',
  'algarrobo',
  'cartagena',
  'el quisco',
  'el tabo',
  'santo domingo',
  // Marga Marga
  'quilpue',
  'limache',
  'olmue',
  'villa alemana',
  // Chacabuco
  'colina',
  'lampa',
  'tiltil',
  // Curicó
  'curico',
  'hualane',
  'licanten',
  'molina',
  'rauco',
  'romeral',
  'sagrada familia',
  'teno',
  'vichuquen',
  // Linares
  'linares',
  'colbun',
  'longavi',
  'parral',
  'retiro',
  'san javier',
  'villa alegre',
  'yerbas buenas',
  // Cauquenes
  'cauquenes',
  'chanco',
  'pelluhue',
  // Diguillín, Punilla, Itata (Ñuble)
  'chillan',
  'bulnes',
  'chillan viejo',
  'el carmen',
  'pemuco',
  'pinto',
  'quillon',
  'san ignacio',
  'yungay',
  'san carlos',
  'coihueco',
  'niquen',
  'san fabian',
  'san nicolas',
  'quirihue',
  'cobquecura',
  'coelemu',
  'ninhue',
  'portezuelo',
  'ranquil',
  'treguaco',
  // Biobío
  'los angeles',
  'alto biobio',
  'antuco',
  'cabrero',
  'laja',
  'mulchen',
  'nacimiento',
  'negrete',
  'quilaco',
  'quilleco',
  'san rosendo',
  'santa barbara',
  'tucapel',
  'yumbel',
]);

export function getInfiltracion50Pa(city: ClimateCityPreset): string | null {
  const base = normalizeName(city.label);
  if (NO_INFILTRATION_COMMUNES.has(base)) return null;
  if (ACH_4_COMMUNES.has(base)) return '≤ 4,00 ach';
  if (ACH_8_COMMUNES.has(base)) return '≤ 8,00 ach';
  return '≤ 5,00 ach';
}

export interface EvaluatedThermalRequirements {
  city: ClimateCityPreset;
  mapping: ThermalDestinoMapping;
  isPpdaAysenActive: boolean;
  isAysenCity: boolean;
  complexes: ThermalComplexRequirement[];
  windowMode: 'oguc_tabla3' | 'ppda_tabla13' | 'oguc_tabla12' | 'none';
  windowColumns?: readonly string[];
  windowPercentages?: WindowOrientationPercentages;
  windowFixedU?: number;
  windowFixedRt?: number;
  windowRoofMaxU?: number | null;
  condensationLabel: string;
  infiltrationLabel: string;
  permeabilityLabel: string;
  ventilationLabel: string;
  sourcePdfPath: string;
  sourcePdfLabel: string;
}

export function evaluateThermalRequirements(
  city: ClimateCityPreset,
  destinoId: string
): EvaluatedThermalRequirements {
  const mapping = getThermalDestinoMapping(destinoId);
  const isAysenCity = PPDA_AYSEN_REQUIREMENT.cityIds.includes(city.id);
  const isPpdaAysenActive = isAysenCity && mapping.category === 'residencial';
  const z = ZONE_ENVELOPE_TABLE[city.zone];

  if (!mapping.appliesArt4110) {
    return {
      city,
      mapping,
      isPpdaAysenActive: false,
      isAysenCity,
      complexes: [],
      windowMode: 'none',
      condensationLabel: 'No exigible',
      infiltrationLabel: 'No exigible',
      permeabilityLabel: 'No exigible',
      ventilationLabel: 'No exigible',
      sourcePdfPath: `${OGUC_THERMAL_PDF_PATH}#page=3`,
      sourcePdfLabel: 'OGUC Art. 4.1.10',
    };
  }

  if (isPpdaAysenActive) {
    const complexes: ThermalComplexRequirement[] = [
      {
        id: 'techo',
        label: 'Complejo de techumbre',
        uMax: PPDA_AYSEN_REQUIREMENT.techMaxU,
        rtMin: PPDA_AYSEN_REQUIREMENT.techMinRt,
        r100Min: PPDA_AYSEN_REQUIREMENT.techMinR100,
        tableRef: 'PPDA Tablas 11 y 12',
      },
      {
        id: 'muro_pesado',
        label: 'Muro perimetral pesado',
        sublabel: 'Hormigón armado, albañilerías y similares',
        uMax: PPDA_AYSEN_REQUIREMENT.heavyMaxU,
        rtMin: PPDA_AYSEN_REQUIREMENT.heavyMinRt,
        r100Min: PPDA_AYSEN_REQUIREMENT.heavyMinR100,
        tableRef: 'PPDA Tablas 11 y 12',
      },
      {
        id: 'muro_liviano',
        label: 'Muro perimetral liviano',
        sublabel: 'Tabiquería madera, perfiles metálicos, SIP y similares',
        uMax: PPDA_AYSEN_REQUIREMENT.lightMaxU,
        rtMin: PPDA_AYSEN_REQUIREMENT.lightMinRt,
        r100Min: PPDA_AYSEN_REQUIREMENT.lightMinR100,
        tableRef: 'PPDA Tablas 11 y 12',
      },
      {
        id: 'piso_ventilado',
        label: 'Complejo de piso ventilado',
        uMax: PPDA_AYSEN_REQUIREMENT.pisoVentMaxU,
        rtMin: PPDA_AYSEN_REQUIREMENT.pisoVentMinRt,
        r100Min: PPDA_AYSEN_REQUIREMENT.pisoVentMinR100,
        tableRef: 'PPDA Tablas 11 y 12',
      },
      {
        id: 'puertas',
        label: 'Complejo de puertas exteriores',
        uMax: 1.7,
        rtMin: 0.59,
        r100Min: null,
        tableRef: 'PPDA Tabla 11',
      },
      {
        id: 'sobrecimiento',
        label: 'Sobrecimiento (piso sobre terreno)',
        sublabel: 'Aislante exterior (NPT a hombro o −30 cm)',
        uMax: null,
        rtMin: null,
        r100Min: 91,
        tableRef: 'PPDA Tabla 16',
      },
    ];

    return {
      city,
      mapping,
      isPpdaAysenActive: true,
      isAysenCity: true,
      complexes,
      windowMode: 'ppda_tabla13',
      windowColumns: PPDA_AYSEN_WINDOW_U_COLUMNS,
      windowPercentages: PPDA_AYSEN_WINDOWS_TABLA_13,
      windowFixedU: 2.8,
      windowRoofMaxU: 3.6,
      condensationLabel: 'Obligatoria (NCh 1973 · julio, 19 °C / ≤ 75% HR)',
      infiltrationLabel: '≤ 4,00 ach @ 50 Pa (Tabla 17 · NCh 3295)',
      permeabilityLabel: 'Clase 3 @ 100 Pa (Tabla 19 · NCh 3296/3297)',
      ventilationLabel: 'Obligatoria (NCh 3308 / NCh 3309)',
      sourcePdfPath: `${PPDA_AYSEN_PDF_PATH}#page=3`,
      sourcePdfLabel: 'PPDA Aysén Art. 18',
    };
  }

  const isEquipamiento = mapping.category === 'educacion' || mapping.category === 'salud';
  const isHoteles = mapping.category === 'hoteles';
  const envTableLabel = isEquipamiento ? 'Tablas 10 y 11' : 'Tablas 1 y 2';
  const sobTableLabel = isEquipamiento ? 'Tabla 13' : 'Tabla 6';
  const muroU = isEquipamiento ? z.muroEquipU : z.muroResU;
  const muroRt = isEquipamiento ? z.muroEquipRt : z.muroResRt;
  const muroR100 = isEquipamiento ? z.muroEquipR100 : z.muroResR100;

  const complexes: ThermalComplexRequirement[] = [
    {
      id: 'techumbre',
      label: 'Complejo de techumbre',
      sublabel: 'Inclinación interior ≤ 60°',
      uMax: z.techU,
      rtMin: z.techRt,
      r100Min: z.techR100,
      tableRef: envTableLabel,
    },
    {
      id: 'muros',
      label: 'Complejo de muros perimetrales',
      sublabel: 'Inclinación interior > 60°',
      uMax: muroU,
      rtMin: muroRt,
      r100Min: muroR100,
      tableRef: envTableLabel,
    },
    {
      id: 'piso_ventilado',
      label: 'Complejo de piso ventilado',
      sublabel: 'Sin contacto directo con terreno',
      uMax: z.pisoVentU,
      rtMin: z.pisoVentRt,
      r100Min: z.pisoVentR100,
      tableRef: envTableLabel,
    },
    {
      id: 'puertas',
      label: 'Complejo de puertas opacas',
      sublabel: 'Marco y parte opaca hacia exterior / no acond.',
      uMax: z.puertaU,
      rtMin: z.puertaRt,
      r100Min: null,
      tableRef: isEquipamiento ? 'Tabla 10' : 'Tabla 1',
    },
    {
      id: 'sobrecimiento',
      label: 'Sobrecimiento (piso sobre terreno)',
      sublabel: 'Aislante exterior (NPT a hombro o −30 cm)',
      uMax: null,
      rtMin: null,
      r100Min: z.sobrecimientoR100,
      tableRef: sobTableLabel,
    },
  ];

  const inf50 = getInfiltracion50Pa(city);
  const infTable = isEquipamiento ? 'Tabla 14' : 'Tabla 7';
  const permTable = isEquipamiento ? 'Tabla 16' : 'Tabla 9';

  return {
    city,
    mapping,
    isPpdaAysenActive: false,
    isAysenCity,
    complexes,
    windowMode: mapping.category === 'residencial' ? 'oguc_tabla3' : 'oguc_tabla12',
    windowColumns: mapping.category === 'residencial' ? OGUC_WINDOW_U_COLUMNS : undefined,
    windowPercentages:
      mapping.category === 'residencial' ? TABLA_3_WINDOWS_OGUC[city.zone] : undefined,
    windowFixedU: mapping.category !== 'residencial' ? z.ventanaEquipU : undefined,
    windowFixedRt: mapping.category !== 'residencial' ? z.ventanaEquipRt : undefined,
    windowRoofMaxU: city.zone === 'A' ? null : 3.6,
    condensationLabel: isHoteles
      ? 'Exento (Art. 4.1.10 N° 1 B)'
      : 'Obligatoria (NCh 1973 · incluye puentes térmicos)',
    infiltrationLabel: isHoteles
      ? 'Exento (Art. 4.1.10 N° 1 C)'
      : inf50
      ? `${inf50} @ 50 Pa (${infTable} · NCh 3295)`
      : `Sin exigencia (${infTable})`,
    permeabilityLabel: isHoteles
      ? 'Exento (Art. 4.1.10 N° 1 C)'
      : z.permeabilidad100Pa
      ? `${z.permeabilidad100Pa} @ 100 Pa (${permTable} · NCh 3296/3297)`
      : `Sin exigencia (${permTable})`,
    ventilationLabel:
      mapping.category === 'residencial'
        ? 'Obligatoria (NCh 3308 / NCh 3309)'
        : mapping.category === 'educacion'
        ? 'Obligatoria (NCh 3308)'
        : isHoteles
        ? 'Exento (Art. 4.1.10 N° 1 D)'
        : 'Exento en Salud (Art. 4.1.10 N° 2 D)',
    sourcePdfPath: `${OGUC_THERMAL_PDF_PATH}#page=${isEquipamiento ? 13 : 4}`,
    sourcePdfLabel: isEquipamiento ? 'OGUC Tablas 10–13' : 'OGUC Tablas 1–6',
  };
}
