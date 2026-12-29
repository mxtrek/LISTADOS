import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Flame,
  Info,
  Layers,
  MapPin,
  Search,
  Thermometer,
  Volume2,
} from 'lucide-react';
import {
  OGUC_ZONE_MAP,
  PPDA_AYSEN_REQUIREMENT,
  RES_1802_CITIES,
  RES_1802_CITY_MAP,
  ThermalZoneCode,
} from '../data/res1802Cities';

export type OgucDestinoId =
  | 'habitacional'
  | 'hoteles'
  | 'oficinas'
  | 'salud'
  | 'comercio'
  | 'educacion'
  | 'culto_cultura'
  | 'deporte'
  | 'industria';

export interface BuildingRequirements {
  cityId: string;
  floors: number;
  destino: OgucDestinoId;
}

export const REQUIREMENTS_STORAGE_KEY = 'oguc_building_requirements';

const DEFAULT_CITY_ID =
  RES_1802_CITIES.find((c) => c.label === 'Santiago')?.id ??
  RES_1802_CITIES[0]?.id ??
  'd_santiago';

export const DEFAULT_BUILDING_REQUIREMENTS: BuildingRequirements = {
  cityId: DEFAULT_CITY_ID,
  floors: 1,
  destino: 'habitacional',
};

interface DestinoMeta {
  id: OgucDestinoId;
  label: string;
  shortLabel: string;
  ogucRef: string;
  description: string;
}

const OGUC_DESTINOS: DestinoMeta[] = [
  {
    id: 'habitacional',
    label: 'Habitacional / Vivienda',
    shortLabel: 'Habitacional',
    ogucRef: 'Art. 2.1.25 · Título 4 Cap. 1',
    description: 'Viviendas unifamiliares o edificios colectivos residenciales (excluye hoteles).',
  },
  {
    id: 'hoteles',
    label: 'Hoteles y Hospedería',
    shortLabel: 'Hoteles',
    ogucRef: 'Título 4 Cap. 9 · Art. 4.1.10 N°2',
    description: 'Hoteles, apart-hoteles, residenciales, hogares y hospederías.',
  },
  {
    id: 'oficinas',
    label: 'Oficinas y Servicios',
    shortLabel: 'Oficinas',
    ogucRef: 'Art. 2.1.33 Servicios',
    description: 'Edificios de oficinas, servicios profesionales, financieros o públicos.',
  },
  {
    id: 'salud',
    label: 'Salud / Asistencia Hospitalaria',
    shortLabel: 'Salud',
    ogucRef: 'Título 4 Cap. 4 · Art. 4.1.10 N°2',
    description: 'Hospitales, clínicas, policlínicos, consultorios y postas (excl. cementerios).',
  },
  {
    id: 'comercio',
    label: 'Comercio y Restaurantes',
    shortLabel: 'Comercio',
    ogucRef: 'Título 4 Cap. 10 · Art. 2.1.33',
    description: 'Locales comerciales, malls, supermercados, restaurantes y fuentes de soda.',
  },
  {
    id: 'educacion',
    label: 'Educación / Locales Escolares',
    shortLabel: 'Educación',
    ogucRef: 'Título 4 Cap. 5 · Art. 4.1.10 N°2',
    description: 'Salas cuna, jardines, educación básica, media, superior y hogares estudiantiles.',
  },
  {
    id: 'culto_cultura',
    label: 'Culto y Cultura',
    shortLabel: 'Culto / Cultura',
    ogucRef: 'Título 4 Cap. 6 y 7 · Art. 2.1.33',
    description: 'Templos, museos, bibliotecas, centros culturales, teatros y auditorios.',
  },
  {
    id: 'deporte',
    label: 'Deporte y Recreación',
    shortLabel: 'Deporte',
    ogucRef: 'Título 4 Cap. 8 · Art. 2.1.33',
    description: 'Estadios, gimnasios, multicanchas, piscinas y recintos deportivos.',
  },
  {
    id: 'industria',
    label: 'Industria, Bodegaje y Automotriz',
    shortLabel: 'Industria',
    ogucRef: 'Título 4 Cap. 11 y 14',
    description: 'Establecimientos industriales, bodegaje, talleres y estacionamientos.',
  },
];

// Tabla 3 Art. 4.1.10 (D.S. N° 15): % máx. superficie vidriada [U <= 2.0, U <= 3.6, U <= 5.8]
const TABLA_3_VENTANAS_RESIDENCIAL: Record<
  ThermalZoneCode,
  {
    norte: [string, string, string];
    op: [string, string, string];
    sur: [string, string, string];
    ogt: [string, string, string];
  }
> = {
  A: {
    norte: ['100%', '94%', '50%'],
    op: ['94%', '80%', '30%'],
    sur: ['85%', '69%', '25%'],
    ogt: ['50%', '44%', '25%'],
  },
  B: {
    norte: ['96%', '88%', '30%'],
    op: ['84%', '71%', '20%'],
    sur: ['75%', '59%', '10%'],
    ogt: ['46%', '40%', '10%'],
  },
  C: {
    norte: ['91%', '83%', '40%'],
    op: ['75%', '62%', '35%'],
    sur: ['64%', '49%', '15%'],
    ogt: ['42%', '35%', '15%'],
  },
  D: {
    norte: ['87%', '77%', '25%'],
    op: ['65%', '53%', '15%'],
    sur: ['54%', '40%', '10%'],
    ogt: ['38%', '31%', '10%'],
  },
  E: {
    norte: ['83%', '71%', '10%'],
    op: ['56%', '45%', '8%'],
    sur: ['44%', '31%', '5%'],
    ogt: ['34%', '26%', '5%'],
  },
  F: {
    norte: ['78%', '65%', '0%'],
    op: ['47%', '36%', '0%'],
    sur: ['34%', '21%', '0%'],
    ogt: ['30%', '21%', '0%'],
  },
  G: {
    norte: ['74%', '59%', '0%'],
    op: ['38%', '28%', '0%'],
    sur: ['24%', '13%', '0%'],
    ogt: ['26%', '16%', '0%'],
  },
  H: {
    norte: ['69%', '53%', '0%'],
    op: ['29%', '20%', '0%'],
    sur: ['23%', '12%', '0%'],
    ogt: ['25%', '15%', '0%'],
  },
  I: {
    norte: ['64%', '46%', '0%'],
    op: ['38%', '28%', '0%'],
    sur: ['21%', '10%', '0%'],
    ogt: ['23%', '13%', '0%'],
  },
};

// Tabla 12 Art. 4.1.10 N° 2 (Educación, Salud y Hoteles)
const TABLA_12_VENTANAS_EQUIP: Record<ThermalZoneCode, { uMax: number; rtMin: number }> = {
  A: { uMax: 5.8, rtMin: 0.17 },
  B: { uMax: 3.6, rtMin: 0.28 },
  C: { uMax: 3.6, rtMin: 0.28 },
  D: { uMax: 3.6, rtMin: 0.28 },
  E: { uMax: 3.0, rtMin: 0.33 },
  F: { uMax: 3.0, rtMin: 0.33 },
  G: { uMax: 3.0, rtMin: 0.33 },
  H: { uMax: 2.4, rtMin: 0.42 },
  I: { uMax: 3.0, rtMin: 0.33 },
};

// Tabla 9 y 16 Art. 4.1.10
const PERMEABILIDAD_CLASE: Record<ThermalZoneCode, string> = {
  A: '—',
  B: 'Clase 1',
  C: 'Clase 1',
  D: 'Clase 2',
  E: 'Clase 2',
  F: 'Clase 2',
  G: 'Clase 3',
  H: 'Clase 3',
  I: 'Clase 3',
};

const SOBRECIMIENTO_R100: Record<ThermalZoneCode, string> = {
  A: '—',
  B: '45',
  C: '45',
  D: '45',
  E: '45',
  F: '91',
  G: '91',
  H: '91',
  I: '91',
};

// Tabla Art. 4.3.3 — Resistencia al fuego por tipo ('a' | 'b' | 'c' | 'd')
type FireClass = 'a' | 'b' | 'c' | 'd';

const FIRE_ELEMENT_NAMES = [
  '(1) Muros cortafuego',
  '(2) Muros zona vertical de seguridad y caja de escalera',
  '(3) Muros caja ascensores',
  '(4) Muros divisorios entre unidades (hasta cubierta)',
  '(5) Elementos soportantes verticales',
  '(6) Muros no soportantes y tabiques',
  '(7) Escaleras',
  '(8) Elementos soportantes horizontales',
  '(9) Techumbre incluido cielo falso',
];

const FIRE_TABLE_433: Record<FireClass, string[]> = {
  a: ['F-180', 'F-120', 'F-120', 'F-120', 'F-120', 'F-30', 'F-60', 'F-120', 'F-60'],
  b: ['F-150', 'F-120', 'F-90', 'F-90', 'F-90', 'F-15', 'F-30', 'F-90', 'F-60'],
  c: ['F-120', 'F-90', 'F-60', 'F-60', 'F-60', '—', 'F-15', 'F-60', 'F-30'],
  d: ['F-120', 'F-60', 'F-60', 'F-60', 'F-30', '—', '—', 'F-30', 'F-15'],
};

interface FireSubOption {
  id: string;
  label: string;
  tableRef: string;
  rows: { label: string; classes: FireClass[] }[];
}

const FIRE_OPTIONS_BY_DESTINO: Record<OgucDestinoId, FireSubOption[]> = {
  habitacional: [
    {
      id: 'hab_general',
      label: 'Habitacional (cualquier superficie)',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [{ label: 'Cualquiera', classes: ['d', 'd', 'c', 'c', 'b', 'a', 'a'] }],
    },
  ],
  hoteles: [
    {
      id: 'hoteles_general',
      label: 'Hoteles o similares',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 5.000 m²', classes: ['c', 'b', 'a', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 1.500 y hasta 5.000 m²', classes: ['c', 'b', 'b', 'b', 'a', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.500 m²', classes: ['c', 'c', 'b', 'b', 'a', 'a', 'a'] },
        { label: 'Hasta 500 m²', classes: ['d', 'c', 'b', 'b', 'a', 'a', 'a'] },
      ],
    },
  ],
  oficinas: [
    {
      id: 'oficinas_general',
      label: 'Oficinas',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 1.500 m²', classes: ['c', 'c', 'b', 'b', 'b', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.500 m²', classes: ['c', 'c', 'c', 'b', 'b', 'b', 'a'] },
        { label: 'Hasta 500 m²', classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'] },
      ],
    },
  ],
  salud: [
    {
      id: 'salud_hospital',
      label: 'Clínicas, hospitales y laboratorios',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 1.000 m²', classes: ['c', 'b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Hasta 1.000 m²', classes: ['c', 'c', 'b', 'b', 'a', 'a', 'a'] },
      ],
    },
    {
      id: 'salud_policlinico',
      label: 'Policlínicos / Consultorios',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 400 m²', classes: ['c', 'c', 'b', 'b', 'b', 'b', 'a'] },
        { label: 'Hasta 400 m²', classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'] },
      ],
    },
  ],
  comercio: [
    {
      id: 'com_locales',
      label: 'Locales comerciales',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 500 m²', classes: ['c', 'b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 200 y hasta 500 m²', classes: ['c', 'c', 'b', 'b', 'a', 'a', 'a'] },
        { label: 'Hasta 200 m²', classes: ['d', 'c', 'b', 'b', 'b', 'a', 'a'] },
      ],
    },
    {
      id: 'com_restaurantes',
      label: 'Restaurantes y fuentes de soda',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 500 m²', classes: ['b', 'a', 'a', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 250 y hasta 500 m²', classes: ['c', 'b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Hasta 250 m²', classes: ['d', 'c', 'c', 'b', 'b', 'a', 'a'] },
      ],
    },
    {
      id: 'com_malls',
      label: 'Supermercados y Centros Comerciales',
      tableRef: 'Art. 4.3.4 Tabla 3 (Carga combustible)',
      rows: [
        { label: 'Sin Estudio de Carga Combustible (Art. 4.3.4)', classes: ['a', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 16.000 o Puntual > 32.000 MJ/m²', classes: ['b', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 8.000–16.000 o Puntual > 24.000–32.000 MJ/m²', classes: ['b', 'b', 'a', 'a', 'a'] },
        { label: 'Media > 4.000–8.000 o Puntual > 16.000–24.000 MJ/m²', classes: ['c', 'b', 'b', 'a', 'a'] },
        { label: 'Media > 2.000–4.000 o Puntual > 10.000–16.000 MJ/m²', classes: ['c', 'c', 'b', 'b', 'a'] },
        { label: 'Media > 1.000–2.000 o Puntual > 6.000–10.000 MJ/m²', classes: ['d', 'c', 'c', 'b', 'b'] },
        { label: 'Media <= 1.000 y Puntual <= 6.000 MJ/m²', classes: ['d', 'd', 'c', 'c', 'b'] },
      ],
    },
  ],
  educacion: [
    {
      id: 'edu_docentes',
      label: 'Locales docentes (por máx. ocupantes)',
      tableRef: 'Art. 4.3.4 Tabla 2',
      rows: [
        { label: 'Sobre 500 ocupantes', classes: ['b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 250 y hasta 500 ocupantes', classes: ['c', 'c', 'b', 'b', 'a', 'a'] },
        { label: 'Hasta 250 ocupantes', classes: ['d', 'c', 'c', 'b', 'b', 'a'] },
      ],
    },
  ],
  culto_cultura: [
    {
      id: 'cul_reuniones',
      label: 'Reuniones / Culto (por máx. ocupantes)',
      tableRef: 'Art. 4.3.4 Tabla 2',
      rows: [
        { label: 'Sobre 1.000 ocupantes', classes: ['b', 'a', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.000 ocupantes', classes: ['b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 250 y hasta 500 ocupantes', classes: ['c', 'c', 'b', 'b', 'a', 'a'] },
        { label: 'Hasta 250 ocupantes', classes: ['d', 'c', 'c', 'b', 'b', 'a'] },
      ],
    },
    {
      id: 'cul_teatros',
      label: 'Teatros y espectáculos (por máx. ocupantes)',
      tableRef: 'Art. 4.3.4 Tabla 2',
      rows: [
        { label: 'Sobre 1.000 ocupantes', classes: ['b', 'a', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.000 ocupantes', classes: ['b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 250 y hasta 500 ocupantes', classes: ['c', 'c', 'b', 'b', 'a', 'a'] },
        { label: 'Hasta 250 ocupantes', classes: ['d', 'd', 'c', 'c', 'b', 'a'] },
      ],
    },
    {
      id: 'cul_museos',
      label: 'Museos (por superficie)',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 1.500 m²', classes: ['c', 'c', 'b', 'b', 'b', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.500 m²', classes: ['c', 'c', 'c', 'b', 'b', 'b', 'a'] },
        { label: 'Hasta 500 m²', classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'] },
      ],
    },
    {
      id: 'cul_bibliotecas',
      label: 'Bibliotecas (por superficie)',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [
        { label: 'Sobre 1.500 m²', classes: ['b', 'b', 'a', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.500 m²', classes: ['b', 'b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 250 y hasta 500 m²', classes: ['c', 'b', 'b', 'b', 'a', 'a', 'a'] },
        { label: 'Hasta 250 m²', classes: ['d', 'c', 'b', 'b', 'a', 'a', 'a'] },
      ],
    },
  ],
  deporte: [
    {
      id: 'dep_reuniones',
      label: 'Recintos deportivos / Reuniones (por ocupantes)',
      tableRef: 'Art. 4.3.4 Tabla 2 (Asimilación Reuniones)',
      rows: [
        { label: 'Sobre 1.000 ocupantes', classes: ['b', 'a', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 500 y hasta 1.000 ocupantes', classes: ['b', 'b', 'a', 'a', 'a', 'a'] },
        { label: 'Sobre 250 y hasta 500 ocupantes', classes: ['c', 'c', 'b', 'b', 'a', 'a'] },
        { label: 'Hasta 250 ocupantes', classes: ['d', 'c', 'c', 'b', 'b', 'a'] },
      ],
    },
  ],
  industria: [
    {
      id: 'ind_industrial',
      label: 'Establecimientos industriales',
      tableRef: 'Art. 4.3.4 Tabla 3 (Carga combustible)',
      rows: [
        { label: 'Sin Estudio de Carga Combustible (Art. 4.3.4)', classes: ['a', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 16.000 o Puntual > 32.000 MJ/m²', classes: ['a', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 8.000–16.000 o Puntual > 24.000–32.000 MJ/m²', classes: ['b', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 4.000–8.000 o Puntual > 16.000–24.000 MJ/m²', classes: ['c', 'b', 'a', 'a', 'a'] },
        { label: 'Media > 2.000–4.000 o Puntual > 10.000–16.000 MJ/m²', classes: ['c', 'c', 'b', 'a', 'a'] },
        { label: 'Media > 1.000–2.000 o Puntual > 6.000–10.000 MJ/m²', classes: ['d', 'c', 'c', 'b', 'a'] },
        { label: 'Media > 500–1.000 o Puntual > 3.500–6.000 MJ/m²', classes: ['d', 'd', 'c', 'c', 'b'] },
        { label: 'Media <= 500 y Puntual <= 3.500 MJ/m²', classes: ['d', 'd', 'd', 'c', 'c'] },
      ],
    },
    {
      id: 'ind_bodegaje',
      label: 'Establecimientos de bodegaje',
      tableRef: 'Art. 4.3.4 Tabla 3 (Carga combustible)',
      rows: [
        { label: 'Sin Estudio de Carga Combustible (Art. 4.3.4)', classes: ['a', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 16.000 o Puntual > 32.000 MJ/m²', classes: ['b', 'b', 'a', 'a', 'a'] },
        { label: 'Media > 8.000–16.000 o Puntual > 24.000–32.000 MJ/m²', classes: ['c', 'b', 'b', 'a', 'a'] },
        { label: 'Media > 4.000–8.000 o Puntual > 16.000–24.000 MJ/m²', classes: ['c', 'c', 'b', 'b', 'a'] },
        { label: 'Media > 2.000–4.000 o Puntual > 10.000–16.000 MJ/m²', classes: ['d', 'c', 'c', 'b', 'b'] },
        { label: 'Media > 1.000–2.000 o Puntual > 6.000–10.000 MJ/m²', classes: ['d', 'd', 'c', 'c', 'b'] },
        { label: 'Media > 500–1.000 o Puntual > 3.500–6.000 MJ/m²', classes: ['d', 'd', 'd', 'c', 'c'] },
        { label: 'Media <= 500 y Puntual <= 3.500 MJ/m²', classes: ['d', 'd', 'd', 'd', 'c'] },
      ],
    },
    {
      id: 'ind_combustibles',
      label: 'Combustibles, lubricantes y aceites',
      tableRef: 'Art. 4.3.4 Tabla 3 (Carga combustible)',
      rows: [
        { label: 'Sin Estudio de Carga Combustible (Art. 4.3.4)', classes: ['a', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 8.000 o Puntual > 24.000 MJ/m²', classes: ['a', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 4.000–8.000 o Puntual > 16.000–24.000 MJ/m²', classes: ['b', 'a', 'a', 'a', 'a'] },
        { label: 'Media > 2.000–4.000 o Puntual > 10.000–16.000 MJ/m²', classes: ['c', 'b', 'a', 'a', 'a'] },
        { label: 'Media <= 2.000 y Puntual <= 10.000 MJ/m²', classes: ['d', 'c', 'b', 'a', 'a'] },
      ],
    },
    {
      id: 'ind_reparacion',
      label: 'Centro de reparación automotor',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [{ label: 'Cualquiera', classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'] }],
    },
    {
      id: 'ind_estacionamiento',
      label: 'Edificios de estacionamiento',
      tableRef: 'Art. 4.3.4 Tabla 1',
      rows: [{ label: 'Cualquiera', classes: ['d', 'c', 'c', 'c', 'b', 'b', 'a'] }],
    },
  ],
};

function getInfiltracion50Pa(zone: ThermalZoneCode, cityLabel: string): string {
  const lower = cityLabel.toLowerCase();
  if (
    lower.includes('arica') ||
    lower.includes('iquique') ||
    lower.includes('pozo almonte') ||
    lower.includes('tocopilla') ||
    lower.includes('chañaral') ||
    lower.includes('isla de pascua')
  ) {
    if (lower.includes('putre') || zone === 'I' || zone === 'H') return '4,00 ach (Parinacota)';
    return '— (Arica / Iquique / Tocopilla / Chañaral)';
  }
  if (
    lower.includes('calama') ||
    lower.includes('san pedro') ||
    lower.includes('putre') ||
    lower.includes('coyhaique') ||
    lower.includes('aysén') ||
    lower.includes('cochrane') ||
    lower.includes('chile chico') ||
    lower.includes('punta arenas') ||
    lower.includes('natales') ||
    lower.includes('porvenir') ||
    lower.includes('williams') ||
    zone === 'H' ||
    zone === 'I'
  ) {
    return '4,00 ach (Tabla 7 / 14)';
  }
  if (
    lower.includes('antofagasta') ||
    lower.includes('mejillones') ||
    lower.includes('taltal') ||
    lower.includes('vallenar') ||
    lower.includes('huasco') ||
    lower.includes('serena') ||
    lower.includes('coquimbo') ||
    lower.includes('illapel') ||
    lower.includes('la ligua') ||
    lower.includes('quillota') ||
    lower.includes('san felipe') ||
    lower.includes('san antonio') ||
    lower.includes('quilpué') ||
    lower.includes('villa alemana') ||
    lower.includes('colina') ||
    lower.includes('curicó') ||
    lower.includes('linares') ||
    lower.includes('cauquenes') ||
    lower.includes('chillán') ||
    lower.includes('san carlos') ||
    lower.includes('los ángeles')
  ) {
    return '8,00 ach (Tabla 7 / 14)';
  }
  return '5,00 ach (Tabla 7 / 14)';
}

function getAcousticSummary(destino: OgucDestinoId): {
  grupo: string;
  title: string;
  requirements: string[];
  note?: string;
} {
  switch (destino) {
    case 'habitacional':
      return {
        grupo: 'Grupo 2 · Art. 4.1.5 y Art. 4.1.6',
        title: 'Exigencias obligatorias entre unidades de vivienda',
        requirements: [
          'Elementos horizontales o inclinados (pisos, rampas): Índice de reducción acústica mínimo R_A >= 45 dB(A) y presión de impacto normalizado máximo L_nT,w <= 75 dB.',
          'Elementos verticales o inclinados (muros divisorios o medianeros, incluyendo contiguos a recintos no habitables): R_A >= 45 dB(A).',
          'Uniones y encuentros entre elementos de distinta materialidad deben mantener los estándares de 45 dB(A) y 75 dB.',
          'Acreditación: Listado Oficial MINVU o Informe de Ensayo (NCh 2786 / ISO 140-6) o Informe de Inspección (NCh 2785 / ISO 140-7).',
        ],
        note: 'Ventanas, puertas y estructura de techumbre no habitable quedan exentas de Art. 4.1.6; en techumbre habitable aplica solo a muros medianeros/divisorios entre unidades.',
      };
    case 'educacion':
    case 'salud':
      return {
        grupo: 'Grupo 1 · Art. 4.1.5 N° 1',
        title: 'Locales totalmente aislados de ondas sonoras exteriores',
        requirements: [
          'Aislamiento total respecto de ruidos exteriores y extinción de sonidos interiores dentro de cada sala (salas de hospitales, escuelas, bibliotecas).',
          'Sometido en su totalidad a las exigencias establecidas en las Normas Oficiales sobre condiciones acústicas de los locales.',
          'Distancia mínima de protección: no pueden emplazarse establecimientos del Grupo 4 (locales ruidosos) a menos de 100 m.',
        ],
      };
    case 'hoteles':
    case 'oficinas':
    case 'culto_cultura':
      return {
        grupo: 'Grupo 2 · Art. 4.1.5 N° 2',
        title: 'Locales parcialmente aislados',
        requirements: [
          'Recepción limitada de ondas sonoras del exterior, evitando niveles inteligibles que provoquen desviaciones de la atención (hoteles, oficinas, culto, salas de audición).',
          'Si el edificio se ubica en barrios con alto nivel sonoro medio (según clasificación DOM), queda sometido a las Normas Oficiales sobre condiciones acústicas.',
        ],
        note:
          destino === 'culto_cultura'
            ? 'Bibliotecas y salas de audición de alta calidad clasifican en Grupo 1 (aislamiento total según Art. 4.1.5 N° 1).'
            : undefined,
      };
    case 'comercio':
      return {
        grupo: 'Grupo 3 · Art. 4.1.5 N° 3',
        title: 'Locales sin exigencias acústicas generales',
        requirements: [
          'Mercados y restaurantes corresponden al Grupo 3 (indiferente a propagación sonora en uno u otro sentido).',
          'Locales con oficinas profesionales o comerciales integradas clasifican en Grupo 2 (parcialmente aislados).',
        ],
        note: 'Excepción: discotecas o salas de baile pertenecen al Grupo 4 (locales ruidosos).',
      };
    case 'deporte':
      return {
        grupo: 'Grupo 3 · Art. 4.1.5 N° 3 y Art. 4.8.2 letra g)',
        title: 'Recintos deportivos abiertos o cerrados',
        requirements: [
          'Estadios y recintos abiertos pertenecen al Grupo 3 de Art. 4.1.5 sin exigencias acústicas constructivas generales.',
          'En locales deportivos cerrados deberá consultarse la aislación acústica necesaria conforme al D.S. N° 38/2011 del Ministerio del Medio Ambiente (Art. 4.8.2 g).',
        ],
      };
    case 'industria':
      return {
        grupo: 'Grupo 4 · Art. 4.1.5 N° 4',
        title: 'Locales ruidosos (nivel interior superior al exterior)',
        requirements: [
          'Tratamiento acústico recíproco respecto de los Grupos 1 y 2 conforme a Normas Oficiales de aislamiento antisonórico (fábricas, talleres, centrales, estaciones).',
          'Prohibida su construcción en sectores habitacionales y a distancias menores de 100 m de edificios del Grupo 1 (hospitales, escuelas, bibliotecas).',
        ],
      };
  }
}

export function loadStoredBuildingRequirements(): BuildingRequirements {
  try {
    const raw = localStorage.getItem(REQUIREMENTS_STORAGE_KEY);
    if (!raw) return DEFAULT_BUILDING_REQUIREMENTS;
    const parsed = JSON.parse(raw) as Partial<BuildingRequirements>;
    const validCity =
      parsed.cityId && RES_1802_CITY_MAP[parsed.cityId] ? parsed.cityId : DEFAULT_CITY_ID;
    const validFloors =
      typeof parsed.floors === 'number' && Number.isFinite(parsed.floors)
        ? Math.max(1, Math.min(60, Math.round(parsed.floors)))
        : 1;
    const validDestino = OGUC_DESTINOS.some((d) => d.id === parsed.destino)
      ? (parsed.destino as OgucDestinoId)
      : 'habitacional';
    return {
      cityId: validCity,
      floors: validFloors,
      destino: validDestino,
    };
  } catch {
    return DEFAULT_BUILDING_REQUIREMENTS;
  }
}

interface RequirementsSelectorProps {
  onContinue?: () => void;
}

export const RequirementsSelector: React.FC<RequirementsSelectorProps> = ({ onContinue }) => {
  const [requirements, setRequirements] = useState<BuildingRequirements>(() =>
    loadStoredBuildingRequirements()
  );
  const [citySearch, setCitySearch] = useState('');
  const [subOptionIdx, setSubOptionIdx] = useState(0);
  const [bracketIdx, setBracketIdx] = useState(0);

  // Persist ONLY cityId, floors, destino (isolated from any other app state)
  useEffect(() => {
    try {
      localStorage.setItem(REQUIREMENTS_STORAGE_KEY, JSON.stringify(requirements));
    } catch {
      // ignore storage quota errors
    }
  }, [requirements]);

  // Reset local fire bracket view when destino changes
  useEffect(() => {
    setSubOptionIdx(0);
    setBracketIdx(0);
  }, [requirements.destino]);

  const selectedCity = useMemo(
    () => RES_1802_CITY_MAP[requirements.cityId] ?? RES_1802_CITIES[0],
    [requirements.cityId]
  );

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return RES_1802_CITIES;
    return RES_1802_CITIES.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.zoneLabel.toLowerCase().includes(q) ||
        c.zone.toLowerCase() === q
    );
  }, [citySearch]);

  const selectedDestinoMeta = useMemo(
    () => OGUC_DESTINOS.find((d) => d.id === requirements.destino) ?? OGUC_DESTINOS[0],
    [requirements.destino]
  );

  const zoneReq = OGUC_ZONE_MAP[selectedCity.zone];
  const isPpdaAysen = PPDA_AYSEN_REQUIREMENT.cityIds.includes(selectedCity.id);

  // Fire calculation
  const fireOptions = FIRE_OPTIONS_BY_DESTINO[requirements.destino];
  const activeFireOption = fireOptions[subOptionIdx] ?? fireOptions[0];
  const activeBracket = activeFireOption.rows[bracketIdx] ?? activeFireOption.rows[0];
  const floorIndex = Math.min(requirements.floors - 1, activeBracket.classes.length - 1);
  const fireClass: FireClass = activeBracket.classes[floorIndex];
  const fireElements = FIRE_TABLE_433[fireClass];

  const floorMilestones = useMemo(() => {
    const f = requirements.floors;
    const list: string[] = [];
    if (requirements.destino === 'salud' && f >= 2) {
      list.push('Art. 4.1.11 1.a.3: Edificios de asistencia hospitalaria de 2 o más pisos requieren ascensor apto para camillas (hasta 2 pisos admite rampa Art. 4.1.7).');
    }
    if (requirements.destino === 'habitacional' && f <= 2) {
      list.push('Art. 4.3.5 N° 14: Viviendas aisladas, pareadas o continuas de hasta 2 pisos y <= 140 m² requieren F-15 en elementos soportantes (muro adosamiento/divisorio según col. (4)).');
    }
    if (f >= 5) {
      list.push('Art. 4.3.8: En 5 o más pisos con carga de ocupación > 200 personas se exige sistema automático de detección y alarma de incendio.');
      if (requirements.destino !== 'habitacional') {
        list.push('Art. 4.1.11 1.a.2: Edificios con destino distinto a vivienda de 5 o más pisos (incl. subterráneos) requieren ascensores.');
      }
    }
    if (f >= 6 && requirements.destino === 'habitacional') {
      list.push('Art. 4.1.11 1.a.1: Edificios de vivienda de 6 o más pisos o niveles requieren ascensores (exc. pisos sup. dúplex a <= 4 niveles del acceso).');
    }
    if (f >= 7) {
      list.push('Art. 4.3.7 y 4.3.5 N° 7: Desde 7 pisos es obligatoria Zona Vertical de Seguridad (ZVS) presurizada con puertas F-60 e iluminación de emergencia.');
      list.push('Art. 4.3.10 y 4.3.20: Desde 7 pisos se exigen empalmes eléctricos F-120, alumbrado de emergencia F-60 y acceso expedito para carros bomba.');
    }
    if (f >= 10) {
      list.push('Art. 4.3.7 N° 7 y 4.2.15: Desde 10 pisos se exige vestíbulo previo presurizado para red seca y húmeda en cada piso, y terraza de evacuación si tiene una sola escalera.');
    }
    if (f >= 16) {
      list.push('Art. 4.3.11: Desde 16 pisos es obligatorio un sistema de alimentación eléctrica sin tensión F-120 para uso exclusivo de Bomberos.');
    }
    if (list.length === 0) {
      list.push('Altura estándar de piso <= 3,50 m (Art. 4.3.5 N° 1). Sin exigencias adicionales por gran altura.');
    }
    return list;
  }, [requirements.floors, requirements.destino]);

  const acousticSummary = useMemo(
    () => getAcousticSummary(requirements.destino),
    [requirements.destino]
  );

  const windowTable3 = TABLA_3_VENTANAS_RESIDENCIAL[selectedCity.zone];
  const windowTable12 = TABLA_12_VENTANAS_EQUIP[selectedCity.zone];
  const infiltracionStr = getInfiltracion50Pa(selectedCity.zone, selectedCity.label);
  const permeabilidadStr = PERMEABILIDAD_CLASE[selectedCity.zone];
  const sobrecimientoStr = SOBRECIMIENTO_R100[selectedCity.zone];

  const handleFloorChange = (next: number) => {
    const clamped = Math.max(1, Math.min(60, Math.round(next) || 1));
    setRequirements((prev) => ({ ...prev, floors: clamped }));
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            OGUC Marzo 2026 · Módulo Independiente
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Definir requisitos del proyecto
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Selecciona ciudad, número de pisos y destino para consultar las exigencias térmicas, de
            incendio y acústicas vigentes.
          </p>
        </div>
        {onContinue && (
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ir al configurador
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Standalone notice */}
      <div className="flex items-start gap-2.5 px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700">
        <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <span>
          Esta sección guarda tu selección localmente de forma independiente y no altera ni limita
          los cálculos del configurador por ahora.
        </span>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 space-y-4">
          {/* 1. Ciudad / Comuna */}
          <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-600 shrink-0" />
                <h3 className="text-sm font-semibold text-slate-900">1. Ciudad / Comuna</h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {selectedCity.zoneLabel}
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Buscar ciudad o zona (ej. Santiago, Valdivia, F)..."
                aria-label="Buscar ciudad o comuna"
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>

            <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-md divide-y divide-slate-100">
              {filteredCities.length === 0 ? (
                <div className="p-3 text-xs text-slate-500 text-center">
                  Sin comunas coincidentes con "{citySearch}".
                </div>
              ) : (
                filteredCities.map((city) => {
                  const isSelected = city.id === requirements.cityId;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => setRequirements((prev) => ({ ...prev, cityId: city.id }))}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white'
                          : 'bg-white hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{city.label}</div>
                        <div
                          className={`text-[11px] truncate ${
                            isSelected ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {city.zoneLabel} · Te {city.teC} °C · HRe {city.hrePct}%
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            <div className="pt-1 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="flex items-center justify-between font-mono tabular-nums">
                <span>Interior (NCh 1973):</span>
                <span className="text-slate-900 font-medium">
                  {selectedCity.tiC} °C / {selectedCity.hriPct}% HR
                </span>
              </div>
              <div className="flex items-center justify-between font-mono tabular-nums">
                <span>Exterior mes crítico:</span>
                <span className="text-slate-900 font-medium">
                  {selectedCity.teC} °C / {selectedCity.hrePct}% HR
                </span>
              </div>
              {selectedCity.note && (
                <p className="text-[11px] text-slate-500">{selectedCity.note}</p>
              )}
            </div>
          </section>

          {/* 2. Número de pisos */}
          <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-slate-600 shrink-0" />
                <h3 className="text-sm font-semibold text-slate-900">2. Número de pisos</h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {requirements.floors} {requirements.floors === 1 ? 'piso' : 'pisos'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleFloorChange(requirements.floors - 1)}
                disabled={requirements.floors <= 1}
                className="w-9 h-9 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-800 font-semibold text-sm flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Disminuir pisos"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={60}
                value={requirements.floors}
                onChange={(e) => handleFloorChange(Number(e.target.value))}
                aria-label="Número de pisos"
                className="w-full px-3 py-1.5 text-center font-mono tabular-nums text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-400"
              />
              <button
                type="button"
                onClick={() => handleFloorChange(requirements.floors + 1)}
                disabled={requirements.floors >= 60}
                className="w-9 h-9 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-800 font-semibold text-sm flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Aumentar pisos"
              >
                +
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 4, 5, 7, 10, 16].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleFloorChange(preset)}
                  className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    requirements.floors === preset
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset} {preset === 1 ? 'piso' : 'pisos'}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              Art. 4.3.5 N° 1: Cada piso considera hasta 3,5 m de altura; pisos mayores suman
              fracción adicional para cálculo de resistencia al fuego.
            </p>
          </section>

          {/* 3. Destino */}
          <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-600 shrink-0" />
                <h3 className="text-sm font-semibold text-slate-900">3. Destino (OGUC Título 4)</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {OGUC_DESTINOS.map((dest) => {
                const isSelected = dest.id === requirements.destino;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setRequirements((prev) => ({ ...prev, destino: dest.id }))}
                    className={`w-full text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{dest.label}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {dest.ogucRef}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {dest.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Live Normative Summary */}
        <div className="lg:col-span-7 space-y-4">
          {/* Active selection bar */}
          <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 block">
                Resumen Normativo OGUC Marzo 2026
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {selectedCity.label} · {selectedCity.zoneLabel} · {requirements.floors}{' '}
                {requirements.floors === 1 ? 'piso' : 'pisos'} · {selectedDestinoMeta.shortLabel}
              </span>
            </div>
          </div>

          {/* Card 1: Acondicionamiento Térmico */}
          <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-sky-700 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Acondicionamiento Térmico
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Art. 4.1.10 OGUC (D.S. N° 15, vigente desde 28.11.2025)
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-slate-700">
                Zona {selectedCity.zone}
              </span>
            </div>

            {requirements.destino === 'oficinas' ||
            requirements.destino === 'comercio' ||
            requirements.destino === 'culto_cultura' ||
            requirements.destino === 'deporte' ||
            requirements.destino === 'industria' ? (
              <div className="text-xs text-slate-600 space-y-1.5">
                <p className="font-medium text-slate-800">
                  Destino exento de exigencias obligatorias del Art. 4.1.10 OGUC.
                </p>
                <p>
                  El Art. 4.1.10 aplica exclusivamente a edificaciones de uso Residencial y de uso
                  Equipamiento de las clases Educación y Salud (exceptuando cementerios y
                  crematorios). Si el proyecto contempla recintos residenciales o aulas/salud
                  anexas, aplica la tabla respectiva por sector.
                </p>
              </div>
            ) : (
              <>
                {/* Envelope table (Tabla 1 vs Tabla 10) */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-[11px] text-slate-500 uppercase">
                        <th className="py-1.5 pr-2 font-semibold">Elemento perimetral</th>
                        <th className="py-1.5 px-2 font-semibold text-right">U máx (W/m²K)</th>
                        <th className="py-1.5 pl-2 font-semibold text-right">Rt mín (m²K/W)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      <tr>
                        <td className="py-2 pr-2 font-sans text-slate-800">
                          Complejo de techumbre
                        </td>
                        <td className="py-2 px-2 text-right font-semibold text-slate-900">
                          {zoneReq.maxUTech.toFixed(2)}
                        </td>
                        <td className="py-2 pl-2 text-right text-slate-700">
                          {zoneReq.minRtTech.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-2 font-sans text-slate-800">
                          Complejo de muros perimetrales{' '}
                          <span className="text-[11px] text-slate-500">
                            ({requirements.destino === 'habitacional' ? 'Tabla 1' : 'Tabla 10'})
                          </span>
                        </td>
                        <td className="py-2 px-2 text-right font-semibold text-slate-900">
                          {(requirements.destino === 'habitacional'
                            ? zoneReq.maxUMuro
                            : zoneReq.maxUMuroEquip
                          ).toFixed(2)}
                        </td>
                        <td className="py-2 pl-2 text-right text-slate-700">
                          {(requirements.destino === 'habitacional'
                            ? zoneReq.minRtMuro
                            : zoneReq.minRtMuroEquip
                          ).toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-2 font-sans text-slate-800">
                          Complejo de piso ventilado
                        </td>
                        <td className="py-2 px-2 text-right font-semibold text-slate-900">
                          {zoneReq.maxUPisoVent.toFixed(2)}
                        </td>
                        <td className="py-2 pl-2 text-right text-slate-700">
                          {zoneReq.minRtPisoVent.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-2 font-sans text-slate-800">
                          Complejo de puertas opacas
                        </td>
                        <td className="py-2 px-2 text-right font-semibold text-slate-900">
                          {selectedCity.zone === 'A' ? '—' : '1.70'}
                        </td>
                        <td className="py-2 pl-2 text-right text-slate-700">
                          {selectedCity.zone === 'A' ? '—' : '0.59'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Windows */}
                {requirements.destino === 'habitacional' ? (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-semibold text-slate-800">
                      Complejo de ventanas · % máx. superficie vidriada (Tabla 3 / alt. Tabla 5 Upvm)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px] border-collapse font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-1 text-left font-sans">Orientación</th>
                            <th className="py-1 text-right">U &lt;= 2.0</th>
                            <th className="py-1 text-right">U &lt;= 3.6</th>
                            <th className="py-1 text-right">U &lt;= 5.8</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                          <tr>
                            <td className="py-1 font-sans">Norte</td>
                            <td className="py-1 text-right">{windowTable3.norte[0]}</td>
                            <td className="py-1 text-right">{windowTable3.norte[1]}</td>
                            <td className="py-1 text-right">{windowTable3.norte[2]}</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-sans">Oriente / Poniente</td>
                            <td className="py-1 text-right">{windowTable3.op[0]}</td>
                            <td className="py-1 text-right">{windowTable3.op[1]}</td>
                            <td className="py-1 text-right">{windowTable3.op[2]}</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-sans">Sur</td>
                            <td className="py-1 text-right">{windowTable3.sur[0]}</td>
                            <td className="py-1 text-right">{windowTable3.sur[1]}</td>
                            <td className="py-1 text-right">{windowTable3.sur[2]}</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-sans">OGT (&lt;60% muros al ext.)</td>
                            <td className="py-1 text-right">{windowTable3.ogt[0]}</td>
                            <td className="py-1 text-right">{windowTable3.ogt[1]}</td>
                            <td className="py-1 text-right">{windowTable3.ogt[2]}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-700">
                      Complejo de ventanas (Tabla 12 · {selectedDestinoMeta.shortLabel}):
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      U &lt;= {windowTable12.uMax.toFixed(2)} W/m²K · Rt &gt;= {windowTable12.rtMin.toFixed(2)} m²K/W
                    </span>
                  </div>
                )}

                {/* Complementary hygrothermal parameters */}
                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Sobrecimientos (Tabla 6/13):</span>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {sobrecimientoStr === '—' ? 'Sin exigencia' : `R100 >= ${sobrecimientoStr}`}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Permeabilidad puertas/vent.:</span>
                    <span className="font-mono font-medium text-slate-900">
                      {permeabilidadStr === '—' ? 'Sin exigencia' : `${permeabilidadStr} (100 Pa)`}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Condensación (NCh 1973):</span>
                    <span className="font-medium text-slate-900">
                      {requirements.destino === 'hoteles' ? 'Exento (Art. 4.1.10)' : 'Obligatoria'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Infiltración (NCh 3295 @50 Pa):</span>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {requirements.destino === 'hoteles' ? 'Exento' : infiltracionStr}
                    </span>
                  </div>
                  <div className="sm:col-span-2 flex justify-between gap-2">
                    <span className="text-slate-600">Ventilación interior:</span>
                    <span className="font-medium text-slate-900">
                      {requirements.destino === 'habitacional'
                        ? 'Obligatoria (NCh 3308 / NCh 3309)'
                        : requirements.destino === 'educacion'
                        ? 'Obligatoria (NCh 3308)'
                        : 'Exento (Art. 4.1.10)'}
                    </span>
                  </div>
                </div>

                {isPpdaAysen && requirements.destino === 'habitacional' && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-2">
                    Nota PPDA Coyhaique / Puerto Aysén (Art. 4.1.10 inc. 2°): para viviendas prevalece
                    el estándar PDA si resulta más exigente (Techumbre U &lt;= {PPDA_AYSEN_REQUIREMENT.techMaxU},
                    Muro pesado U &lt;= {PPDA_AYSEN_REQUIREMENT.heavyMaxU} / liviano U &lt;= {PPDA_AYSEN_REQUIREMENT.lightMaxU} W/m²K).
                  </p>
                )}
              </>
            )}
          </section>

          {/* Card 2: Seguridad contra Incendio */}
          <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Seguridad contra Incendio
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Art. 4.3.3 y Art. 4.3.4 OGUC ({activeFireOption.tableRef})
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 border border-slate-300 rounded text-xs font-mono font-bold text-slate-900">
                Tipo {fireClass}
              </span>
            </div>

            {/* Sub-typology & bracket selectors (local UI state only) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fireOptions.length > 1 && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Subtipología ({selectedDestinoMeta.shortLabel})
                  </label>
                  <select
                    value={subOptionIdx}
                    onChange={(e) => {
                      setSubOptionIdx(Number(e.target.value));
                      setBracketIdx(0);
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-slate-400"
                  >
                    {fireOptions.map((opt, idx) => (
                      <option key={opt.id} value={idx}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeFireOption.rows.length > 1 && (
                <div className={fireOptions.length === 1 ? 'sm:col-span-2' : ''}>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Tramo referencia (superficie / ocupantes / carga combustible)
                  </label>
                  <select
                    value={bracketIdx}
                    onChange={(e) => setBracketIdx(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-slate-400"
                  >
                    {activeFireOption.rows.map((row, idx) => (
                      <option key={row.label} value={idx}>
                        {row.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Elements table Art. 4.3.3 */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-[11px] text-slate-500 uppercase">
                    <th className="py-1.5 pr-2 font-semibold">Elemento de construcción (Art. 4.3.3)</th>
                    <th className="py-1.5 pl-2 font-semibold text-right">Resistencia mín.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FIRE_ELEMENT_NAMES.map((name, idx) => (
                    <tr key={name}>
                      <td className="py-1.5 pr-2 text-slate-800">{name}</td>
                      <td className="py-1.5 pl-2 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {fireElements[idx]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Milestones by floor */}
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="text-xs font-semibold text-slate-800">
                Exigencias aplicables para {requirements.floors}{' '}
                {requirements.floors === 1 ? 'piso' : 'pisos'}
              </div>
              <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                {floorMilestones.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Card 3: Acondicionamiento Acústico */}
          <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Acondicionamiento Acústico
                  </h3>
                  <p className="text-[11px] text-slate-500">{acousticSummary.grupo}</p>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-700 space-y-2">
              <p className="font-semibold text-slate-900">{acousticSummary.title}</p>
              <ul className="space-y-1.5 list-disc pl-4 text-slate-600">
                {acousticSummary.requirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
              {acousticSummary.note && (
                <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  {acousticSummary.note}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
