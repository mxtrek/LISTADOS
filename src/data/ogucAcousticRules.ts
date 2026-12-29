// Reglas oficiales de condiciones acústicas — OGUC Título 4, Capítulo 1
// Artículos 4.1.5 y 4.1.6 (PDF adjunto oguc_acustico_47d3c1a5.pdf)

export const OGUC_ACOUSTIC_PDF_PATH = '/assets/aistudio/oguc_acustico_47d3c1a5.pdf';

export type AcousticGroupNumber = 1 | 2 | 3 | 4;

export type HousingAcousticCase =
  | 'colectivo'
  | 'pareada_continua'
  | 'recinto_no_habitable'
  | 'aislada';

export interface HousingAcousticCaseOption {
  id: HousingAcousticCase;
  label: string;
  applies416: boolean;
  appliesHorizontal: boolean;
  appliesVertical: boolean;
  scopeDescription: string;
}

export const HOUSING_ACOUSTIC_CASES: HousingAcousticCaseOption[] = [
  {
    id: 'colectivo',
    label: 'Edificio colectivo (departamentos)',
    applies416: true,
    appliesHorizontal: true,
    appliesVertical: true,
    scopeDescription:
      'Elementos horizontales, verticales o inclinados que separen o dividan unidades de vivienda entre sí o respecto de recintos no habitables.',
  },
  {
    id: 'pareada_continua',
    label: 'Edificación pareada o continua',
    applies416: true,
    appliesHorizontal: false,
    appliesVertical: true,
    scopeDescription:
      'Muros divisorios o medianeros (y elementos horizontales si existen entre unidades) que separen unidades de vivienda.',
  },
  {
    id: 'recinto_no_habitable',
    label: 'Vivienda contigua a recinto no habitable',
    applies416: true,
    appliesHorizontal: true,
    appliesVertical: true,
    scopeDescription:
      'Elementos constructivos horizontales, verticales o inclinados que separen la unidad de vivienda de recintos no habitables contiguos.',
  },
  {
    id: 'aislada',
    label: 'Vivienda aislada (sin unidades ni recintos no habitables contiguos)',
    applies416: false,
    appliesHorizontal: false,
    appliesVertical: false,
    scopeDescription:
      'El Art. 4.1.6 aplica sólo a elementos que separen o dividan unidades de vivienda (colectivo, continuas, pareadas) o contiguas a recintos no habitables.',
  },
];

export interface AcousticDestinoRule {
  appliesArt416: boolean;
  group415: AcousticGroupNumber;
  groupTitle: string;
  groupSummary: string;
  normativeObligation: string;
  extraNote?: string;
}

const GROUP_META: Record<
  AcousticGroupNumber,
  { title: string; summary: string; obligation: string }
> = {
  1: {
    title: 'Grupo 1 — Totalmente aislados (Art. 4.1.5 N° 1)',
    summary:
      'Locales que por su naturaleza deben ser totalmente aislados de ondas sonoras exteriores y en los cuales los sonidos interiores deben extinguirse dentro de las salas en que son producidos.',
    obligation:
      'Sometidos en su totalidad a las exigencias establecidas en las Normas Oficiales sobre condiciones acústicas de los locales. No se permiten edificios del Grupo 4 a menos de 100 m.',
  },
  2: {
    title: 'Grupo 2 — Parcialmente aislados (Art. 4.1.5 N° 2)',
    summary:
      'Locales que pueden recibir ondas sonoras del exterior de forma limitada, sin que tomen forma inteligible capaz de provocar desviaciones de la atención.',
    obligation:
      'Si se ubican en barrios con alto nivel sonoro medio (según clasificación de la Dirección de Obras Municipales), deberán someterse a las Normas Oficiales sobre condiciones acústicas.',
  },
  3: {
    title: 'Grupo 3 — Sin exigencias acústicas generales (Art. 4.1.5 N° 3)',
    summary:
      'Locales en que es indiferente que se propaguen ondas sonoras en uno u otro sentido (tales como estadios, mercados, restaurantes).',
    obligation:
      'Sin exigencias constructivas de aislamiento acústico bajo Art. 4.1.5 ni Art. 4.1.6.',
  },
  4: {
    title: 'Grupo 4 — Locales ruidosos (Art. 4.1.5 N° 4)',
    summary:
      'Locales cuyo nivel sonoro interior es superior al del exterior y deben ser tratados en forma recíproca a los Grupos 1 y 2.',
    obligation:
      'No pueden construirse en sectores habitacionales ni a distancias menores de 100 m de edificios del Grupo 1. Deben cumplir las Normas Oficiales de aislamiento antisonórico.',
  },
};

function makeRule(
  group415: AcousticGroupNumber,
  appliesArt416: boolean,
  extraNote?: string
): AcousticDestinoRule {
  const g = GROUP_META[group415];
  return {
    appliesArt416,
    group415,
    groupTitle: g.title,
    groupSummary: g.summary,
    normativeObligation: g.obligation,
    extraNote,
  };
}

export const OGUC_ACOUSTIC_BY_DESTINO_ID: Record<string, AcousticDestinoRule> = {
  // Tabla 1
  t1_habitacional: makeRule(
    2,
    true,
    'Departamentos y casas habitación pertenecen al Grupo 2 del Art. 4.1.5 y están afectos al Art. 4.1.6 cuando separan unidades de vivienda o recintos no habitables.'
  ),
  t1_hoteles: makeRule(
    2,
    false,
    'El Art. 4.1.6 aplica exclusivamente a unidades de vivienda; para hoteles rige Art. 4.1.5 N° 2 (Grupo 2).'
  ),
  t1_oficinas: makeRule(
    2,
    false,
    'Oficinas profesionales o comerciales clasifican en Grupo 2 (Art. 4.1.5 N° 2). Art. 4.1.6 no aplica.'
  ),
  t1_museos: makeRule(
    2,
    false,
    'Asimilable a Grupo 2 (recinto parcialmente aislado). Si incluye salas de audición de alta calidad, estas clasifican en Grupo 1.'
  ),
  t1_salud_hospital: makeRule(
    1,
    false,
    'Salas de hospitales pertenecen expresamente al Grupo 1 (Art. 4.1.5 N° 1): aislamiento total obligatorio según Normas Oficiales.'
  ),
  t1_salud_policlinicos: makeRule(
    1,
    false,
    'Recintos de salud con salas clínicas se asimilan al Grupo 1 (Art. 4.1.5 N° 1) respecto de aislamiento acústico.'
  ),
  t1_restaurantes: makeRule(
    3,
    false,
    'Restaurantes están listados expresamente en el Grupo 3 (Art. 4.1.5 N° 3). Si incluye sala de baile, esta pasa al Grupo 4.'
  ),
  t1_locales_comerciales: makeRule(
    3,
    false,
    'Mercados/comercio general clasifican en Grupo 3. Si corresponde a oficinas comerciales clasifica en Grupo 2; si colinda con viviendas, el elemento separador debe cumplir Art. 4.1.6 (45 dB(A)).'
  ),
  t1_bibliotecas: makeRule(
    1,
    false,
    'Bibliotecas están listadas expresamente en el Grupo 1 (Art. 4.1.5 N° 1): aislamiento total obligatorio.'
  ),
  t1_reparacion_automotor: makeRule(
    4,
    false,
    'Talleres mecánicos y recintos ruidosos clasifican en Grupo 4 (Art. 4.1.5 N° 4): prohibidos en sectores habitacionales y a menos de 100 m de Grupo 1.'
  ),
  t1_estacionamiento: makeRule(
    3,
    false,
    'Sin exigencia acústica propia bajo Art. 4.1.6; no obstante, si es contiguo a unidades de vivienda (recinto no habitable), el elemento separador debe cumplir Art. 4.1.6 (≥ 45 dB(A) y ≤ 75 dB impacto).'
  ),

  // Tabla 2
  t2_teatros: makeRule(
    1,
    false,
    'Salas de audición de alta calidad clasifican en Grupo 1 (Art. 4.1.5 N° 1); otras salas de audición o espectáculos no comprendidas en esa categoría clasifican en Grupo 2.'
  ),
  t2_reuniones: makeRule(
    2,
    false,
    'Locales destinados al culto y salas de audición generales clasifican en Grupo 2 (Art. 4.1.5 N° 2). Si corresponde a sala de baile, clasifica en Grupo 4.'
  ),
  t2_docentes: makeRule(
    1,
    false,
    'Escuelas y locales docentes están listados expresamente en el Grupo 1 (Art. 4.1.5 N° 1): aislamiento total obligatorio según Normas Oficiales.'
  ),

  // Tabla 3
  t3_combustibles: makeRule(
    4,
    false,
    'Establecimientos industriales o de alto ruido clasifican en Grupo 4 (Art. 4.1.5 N° 4).'
  ),
  t3_industriales: makeRule(
    4,
    false,
    'Fábricas e industrias están listadas expresamente en el Grupo 4 (Art. 4.1.5 N° 4): aislamiento antisonórico obligatorio y restricción de localización.'
  ),
  t3_supermercados: makeRule(
    3,
    false,
    'Mercados y grandes recintos comerciales clasifican en Grupo 3 (Art. 4.1.5 N° 3), salvo recintos de oficinas integradas (Grupo 2) o áreas ruidosas (Grupo 4).'
  ),
  t3_bodegaje: makeRule(
    4,
    false,
    'Bodegaje industrial se asimila a Grupo 4 si genera ruido operativo; si colinda con unidades de vivienda, el elemento separador debe cumplir Art. 4.1.6 como recinto no habitable.'
  ),
};

export function getAcousticRuleForDestino(destinoId: string): AcousticDestinoRule {
  return OGUC_ACOUSTIC_BY_DESTINO_ID[destinoId] ?? makeRule(2, false);
}
