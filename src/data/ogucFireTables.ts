// Tablas oficiales de seguridad contra incendio — OGUC Título 4, Capítulo 3
// Artículos 4.3.3, 4.3.4 (Tablas 1, 2 y 3) y 4.3.5

export type FireBuildingType = 'a' | 'b' | 'c' | 'd';
export type FireTableKind = 'tabla1' | 'tabla2' | 'tabla3';

export interface FireElementDef {
  col: number;
  group: 'vertical' | 'vertical_horizontal' | 'horizontal';
  groupLabel: string;
  name: string;
}

export const OGUC_FIRE_ELEMENTS: FireElementDef[] = [
  {
    col: 1,
    group: 'vertical',
    groupLabel: 'Elementos verticales',
    name: 'Muros cortafuego',
  },
  {
    col: 2,
    group: 'vertical',
    groupLabel: 'Elementos verticales',
    name: 'Muros zona vertical de seguridad y caja de escalera',
  },
  {
    col: 3,
    group: 'vertical',
    groupLabel: 'Elementos verticales',
    name: 'Muros caja ascensores',
  },
  {
    col: 4,
    group: 'vertical',
    groupLabel: 'Elementos verticales',
    name: 'Muros divisorios entre unidades (hasta la cubierta)',
  },
  {
    col: 5,
    group: 'vertical',
    groupLabel: 'Elementos verticales',
    name: 'Elementos soportantes verticales',
  },
  {
    col: 6,
    group: 'vertical',
    groupLabel: 'Elementos verticales',
    name: 'Muros no soportantes y tabiques',
  },
  {
    col: 7,
    group: 'vertical_horizontal',
    groupLabel: 'Elementos verticales y horizontales',
    name: 'Escaleras',
  },
  {
    col: 8,
    group: 'horizontal',
    groupLabel: 'Elementos horizontales',
    name: 'Elementos soportantes horizontales',
  },
  {
    col: 9,
    group: 'horizontal',
    groupLabel: 'Elementos horizontales',
    name: 'Techumbre incluido cielo falso',
  },
];

// Tabla Artículo 4.3.3 — Resistencia al fuego en minutos (null = sin exigencia "-")
export const OGUC_ART_433_MINUTES: Record<FireBuildingType, (number | null)[]> = {
  a: [180, 120, 120, 120, 120, 30, 60, 120, 60],
  b: [150, 120, 90, 90, 90, 15, 30, 90, 60],
  c: [120, 90, 60, 60, 60, null, 15, 60, 30],
  d: [120, 60, 60, 60, 30, null, null, 30, 15],
};

export interface FireBracketRow {
  id: string;
  label: string;
  // Para Tabla 1 (superficie m²) o Tabla 2 (ocupantes):
  // minExclusive = límite inferior exclusivo ("Sobre X"); maxInclusive = límite superior inclusivo ("hasta Y")
  minExclusive?: number;
  maxInclusive?: number;
  // Para Tabla 3 (densidad de carga combustible MJ/m²):
  mediaLabel?: string;
  puntualLabel?: string;
  mediaMinExclusive?: number;
  mediaMaxInclusive?: number;
  puntualMinExclusive?: number;
  puntualMaxInclusive?: number;
  // Clases por número de pisos (índice 0 = 1 piso; último elemento = "N o más")
  classes: FireBuildingType[];
}

export interface FireDestinoDef {
  id: string;
  name: string;
  table: FireTableKind;
  tableLabel: string;
  maxFloorColumn: number; // 7 para Tabla 1, 6 para Tabla 2, 5 para Tabla 3
  requiresParameter: boolean; // false para "Cualquiera" en Tabla 1
  rows: FireBracketRow[];
  note?: string;
}

export const OGUC_FIRE_DESTINOS: FireDestinoDef[] = [
  // ==================== TABLA 1 (Superficie edificada m², pisos 1..7+) ====================
  {
    id: 't1_habitacional',
    name: 'Habitacional',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: false,
    rows: [
      {
        id: 'cualquiera',
        label: 'Cualquiera',
        classes: ['d', 'd', 'c', 'c', 'b', 'a', 'a'],
      },
    ],
  },
  {
    id: 't1_hoteles',
    name: 'Hoteles o similares',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt5000',
        label: 'Sobre 5.000 m²',
        minExclusive: 5000,
        classes: ['c', 'b', 'a', 'a', 'a', 'a', 'a'],
      },
      {
        id: '1500_5000',
        label: 'Sobre 1.500 y hasta 5.000 m²',
        minExclusive: 1500,
        maxInclusive: 5000,
        classes: ['c', 'b', 'b', 'b', 'a', 'a', 'a'],
      },
      {
        id: '500_1500',
        label: 'Sobre 500 y hasta 1.500 m²',
        minExclusive: 500,
        maxInclusive: 1500,
        classes: ['c', 'c', 'b', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'lte500',
        label: 'Hasta 500 m²',
        maxInclusive: 500,
        classes: ['d', 'c', 'b', 'b', 'a', 'a', 'a'],
      },
    ],
  },
  {
    id: 't1_oficinas',
    name: 'Oficinas',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt1500',
        label: 'Sobre 1.500 m²',
        minExclusive: 1500,
        classes: ['c', 'c', 'b', 'b', 'b', 'a', 'a'],
      },
      {
        id: '500_1500',
        label: 'Sobre 500 y hasta 1.500 m²',
        minExclusive: 500,
        maxInclusive: 1500,
        classes: ['c', 'c', 'c', 'b', 'b', 'b', 'a'],
      },
      {
        id: 'lte500',
        label: 'Hasta 500 m²',
        maxInclusive: 500,
        classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'],
      },
    ],
  },
  {
    id: 't1_museos',
    name: 'Museos',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt1500',
        label: 'Sobre 1.500 m²',
        minExclusive: 1500,
        classes: ['c', 'c', 'b', 'b', 'b', 'a', 'a'],
      },
      {
        id: '500_1500',
        label: 'Sobre 500 y hasta 1.500 m²',
        minExclusive: 500,
        maxInclusive: 1500,
        classes: ['c', 'c', 'c', 'b', 'b', 'b', 'a'],
      },
      {
        id: 'lte500',
        label: 'Hasta 500 m²',
        maxInclusive: 500,
        classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'],
      },
    ],
  },
  {
    id: 't1_salud_hospital',
    name: 'Salud (clínica, hospitales y laboratorios)',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt1000',
        label: 'Sobre 1.000 m²',
        minExclusive: 1000,
        classes: ['c', 'b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'lte1000',
        label: 'Hasta 1.000 m²',
        maxInclusive: 1000,
        classes: ['c', 'c', 'b', 'b', 'a', 'a', 'a'],
      },
    ],
  },
  {
    id: 't1_salud_policlinicos',
    name: 'Salud (Policlínicos)',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt400',
        label: 'Sobre 400 m²',
        minExclusive: 400,
        classes: ['c', 'c', 'b', 'b', 'b', 'b', 'a'],
      },
      {
        id: 'lte400',
        label: 'Hasta 400 m²',
        maxInclusive: 400,
        classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'],
      },
    ],
  },
  {
    id: 't1_restaurantes',
    name: 'Restaurantes y fuentes de soda',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt500',
        label: 'Sobre 500 m²',
        minExclusive: 500,
        classes: ['b', 'a', 'a', 'a', 'a', 'a', 'a'],
      },
      {
        id: '250_500',
        label: 'Sobre 250 y hasta 500 m²',
        minExclusive: 250,
        maxInclusive: 500,
        classes: ['c', 'b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'lte250',
        label: 'Hasta 250 m²',
        maxInclusive: 250,
        classes: ['d', 'c', 'c', 'b', 'b', 'a', 'a'],
      },
    ],
  },
  {
    id: 't1_locales_comerciales',
    name: 'Locales comerciales',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt500',
        label: 'Sobre 500 m²',
        minExclusive: 500,
        classes: ['c', 'b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: '200_500',
        label: 'Sobre 200 y hasta 500 m²',
        minExclusive: 200,
        maxInclusive: 500,
        classes: ['c', 'c', 'b', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'lte200',
        label: 'Hasta 200 m²',
        maxInclusive: 200,
        classes: ['d', 'c', 'b', 'b', 'b', 'a', 'a'],
      },
    ],
    note: 'Sobre 200 m² se permite hasta 25% destinado a bodega (hasta 50% si no supera 200 m²); si excede, tratar como uso mixto (Art. 4.3.4).',
  },
  {
    id: 't1_bibliotecas',
    name: 'Bibliotecas',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: true,
    rows: [
      {
        id: 'gt1500',
        label: 'Sobre 1.500 m²',
        minExclusive: 1500,
        classes: ['b', 'b', 'a', 'a', 'a', 'a', 'a'],
      },
      {
        id: '500_1500',
        label: 'Sobre 500 y hasta 1.500 m²',
        minExclusive: 500,
        maxInclusive: 1500,
        classes: ['b', 'b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: '250_500',
        label: 'Sobre 250 y hasta 500 m²',
        minExclusive: 250,
        maxInclusive: 500,
        classes: ['c', 'b', 'b', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'lte250',
        label: 'Hasta 250 m²',
        maxInclusive: 250,
        classes: ['d', 'c', 'b', 'b', 'a', 'a', 'a'],
      },
    ],
  },
  {
    id: 't1_reparacion_automotor',
    name: 'Centro de reparación automotor',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: false,
    rows: [
      {
        id: 'cualquiera',
        label: 'Cualquiera',
        classes: ['d', 'c', 'c', 'b', 'b', 'b', 'a'],
      },
    ],
  },
  {
    id: 't1_estacionamiento',
    name: 'Edificios de estacionamiento',
    table: 'tabla1',
    tableLabel: 'Tabla 1 — Superficie edificada (m²)',
    maxFloorColumn: 7,
    requiresParameter: false,
    rows: [
      {
        id: 'cualquiera',
        label: 'Cualquiera',
        classes: ['d', 'c', 'c', 'c', 'b', 'b', 'a'],
      },
    ],
  },

  // ==================== TABLA 2 (Máximo de ocupantes, pisos 1..6+) ====================
  {
    id: 't2_teatros',
    name: 'Teatros y espectáculos',
    table: 'tabla2',
    tableLabel: 'Tabla 2 — Máximo de ocupantes',
    maxFloorColumn: 6,
    requiresParameter: true,
    rows: [
      {
        id: 'gt1000',
        label: 'Sobre 1.000 ocupantes',
        minExclusive: 1000,
        classes: ['b', 'a', 'a', 'a', 'a', 'a'],
      },
      {
        id: '500_1000',
        label: 'Sobre 500 y hasta 1.000 ocupantes',
        minExclusive: 500,
        maxInclusive: 1000,
        classes: ['b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: '250_500',
        label: 'Sobre 250 y hasta 500 ocupantes',
        minExclusive: 250,
        maxInclusive: 500,
        classes: ['c', 'c', 'b', 'b', 'a', 'a'],
      },
      {
        id: 'lte250',
        label: 'Hasta 250 ocupantes',
        maxInclusive: 250,
        classes: ['d', 'd', 'c', 'c', 'b', 'a'],
      },
    ],
  },
  {
    id: 't2_reuniones',
    name: 'Reuniones',
    table: 'tabla2',
    tableLabel: 'Tabla 2 — Máximo de ocupantes',
    maxFloorColumn: 6,
    requiresParameter: true,
    rows: [
      {
        id: 'gt1000',
        label: 'Sobre 1.000 ocupantes',
        minExclusive: 1000,
        classes: ['b', 'a', 'a', 'a', 'a', 'a'],
      },
      {
        id: '500_1000',
        label: 'Sobre 500 y hasta 1.000 ocupantes',
        minExclusive: 500,
        maxInclusive: 1000,
        classes: ['b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: '250_500',
        label: 'Sobre 250 y hasta 500 ocupantes',
        minExclusive: 250,
        maxInclusive: 500,
        classes: ['c', 'c', 'b', 'b', 'a', 'a'],
      },
      {
        id: 'lte250',
        label: 'Hasta 250 ocupantes',
        maxInclusive: 250,
        classes: ['d', 'c', 'c', 'b', 'b', 'a'],
      },
    ],
  },
  {
    id: 't2_docentes',
    name: 'Docentes',
    table: 'tabla2',
    tableLabel: 'Tabla 2 — Máximo de ocupantes',
    maxFloorColumn: 6,
    requiresParameter: true,
    rows: [
      {
        id: 'gt500',
        label: 'Sobre 500 ocupantes',
        minExclusive: 500,
        classes: ['b', 'b', 'a', 'a', 'a', 'a'],
      },
      {
        id: '250_500',
        label: 'Sobre 250 y hasta 500 ocupantes',
        minExclusive: 250,
        maxInclusive: 500,
        classes: ['c', 'c', 'b', 'b', 'a', 'a'],
      },
      {
        id: 'lte250',
        label: 'Hasta 250 ocupantes',
        maxInclusive: 250,
        classes: ['d', 'c', 'c', 'b', 'b', 'a'],
      },
    ],
  },

  // ==================== TABLA 3 (Densidad de carga combustible MJ/m², pisos 1..5+) ====================
  {
    id: 't3_combustibles',
    name: 'Combustibles, lubricantes, aceites minerales y naturales',
    table: 'tabla3',
    tableLabel: 'Tabla 3 — Densidad de carga combustible',
    maxFloorColumn: 5,
    requiresParameter: true,
    rows: [
      {
        id: 'r1',
        label: 'Media > 8.000 / Puntual > 24.000 MJ/m²',
        mediaLabel: 'Sobre 8.000',
        puntualLabel: 'Sobre 24.000',
        mediaMinExclusive: 8000,
        puntualMinExclusive: 24000,
        classes: ['a', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'r2',
        label: 'Media 4.001–8.000 / Puntual 16.001–24.000 MJ/m²',
        mediaLabel: 'Sobre 4.000 y hasta 8.000',
        puntualLabel: 'Sobre 16.000 y hasta 24.000',
        mediaMinExclusive: 4000,
        mediaMaxInclusive: 8000,
        puntualMinExclusive: 16000,
        puntualMaxInclusive: 24000,
        classes: ['b', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'r3',
        label: 'Media 2.001–4.000 / Puntual 10.001–16.000 MJ/m²',
        mediaLabel: 'Sobre 2.000 y hasta 4.000',
        puntualLabel: 'Sobre 10.000 y hasta 16.000',
        mediaMinExclusive: 2000,
        mediaMaxInclusive: 4000,
        puntualMinExclusive: 10000,
        puntualMaxInclusive: 16000,
        classes: ['c', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'r4',
        label: 'Media ≤ 2.000 / Puntual ≤ 10.000 MJ/m²',
        mediaLabel: 'Hasta 2.000',
        puntualLabel: 'Hasta 10.000',
        mediaMaxInclusive: 2000,
        puntualMaxInclusive: 10000,
        classes: ['d', 'c', 'b', 'a', 'a'],
      },
    ],
  },
  {
    id: 't3_industriales',
    name: 'Establecimientos Industriales',
    table: 'tabla3',
    tableLabel: 'Tabla 3 — Densidad de carga combustible',
    maxFloorColumn: 5,
    requiresParameter: true,
    rows: [
      {
        id: 'r1',
        label: 'Media > 16.000 / Puntual > 32.000 MJ/m²',
        mediaLabel: 'Sobre 16.000',
        puntualLabel: 'Sobre 32.000',
        mediaMinExclusive: 16000,
        puntualMinExclusive: 32000,
        classes: ['a', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'r2',
        label: 'Media 8.001–16.000 / Puntual 24.001–32.000 MJ/m²',
        mediaLabel: 'Sobre 8.000 y hasta 16.000',
        puntualLabel: 'Sobre 24.000 y hasta 32.000',
        mediaMinExclusive: 8000,
        mediaMaxInclusive: 16000,
        puntualMinExclusive: 24000,
        puntualMaxInclusive: 32000,
        classes: ['b', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'r3',
        label: 'Media 4.001–8.000 / Puntual 16.001–24.000 MJ/m²',
        mediaLabel: 'Sobre 4.000 y hasta 8.000',
        puntualLabel: 'Sobre 16.000 y hasta 24.000',
        mediaMinExclusive: 4000,
        mediaMaxInclusive: 8000,
        puntualMinExclusive: 16000,
        puntualMaxInclusive: 24000,
        classes: ['c', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'r4',
        label: 'Media 2.001–4.000 / Puntual 10.001–16.000 MJ/m²',
        mediaLabel: 'Sobre 2.000 y hasta 4.000',
        puntualLabel: 'Sobre 10.000 y hasta 16.000',
        mediaMinExclusive: 2000,
        mediaMaxInclusive: 4000,
        puntualMinExclusive: 10000,
        puntualMaxInclusive: 16000,
        classes: ['c', 'c', 'b', 'a', 'a'],
      },
      {
        id: 'r5',
        label: 'Media 1.001–2.000 / Puntual 6.001–10.000 MJ/m²',
        mediaLabel: 'Sobre 1.000 y hasta 2.000',
        puntualLabel: 'Sobre 6.000 y hasta 10.000',
        mediaMinExclusive: 1000,
        mediaMaxInclusive: 2000,
        puntualMinExclusive: 6000,
        puntualMaxInclusive: 10000,
        classes: ['d', 'c', 'c', 'b', 'a'],
      },
      {
        id: 'r6',
        label: 'Media 501–1.000 / Puntual 3.501–6.000 MJ/m²',
        mediaLabel: 'Sobre 500 y hasta 1.000',
        puntualLabel: 'Sobre 3.500 y hasta 6.000',
        mediaMinExclusive: 500,
        mediaMaxInclusive: 1000,
        puntualMinExclusive: 3500,
        puntualMaxInclusive: 6000,
        classes: ['d', 'd', 'c', 'c', 'b'],
      },
      {
        id: 'r7',
        label: 'Media ≤ 500 / Puntual ≤ 3.500 MJ/m²',
        mediaLabel: 'Hasta 500',
        puntualLabel: 'Hasta 3.500',
        mediaMaxInclusive: 500,
        puntualMaxInclusive: 3500,
        classes: ['d', 'd', 'd', 'c', 'c'],
      },
    ],
  },
  {
    id: 't3_supermercados',
    name: 'Supermercados y Centros Comerciales',
    table: 'tabla3',
    tableLabel: 'Tabla 3 — Densidad de carga combustible',
    maxFloorColumn: 5,
    requiresParameter: true,
    rows: [
      {
        id: 'r1',
        label: 'Media > 16.000 / Puntual > 32.000 MJ/m²',
        mediaLabel: 'Sobre 16.000',
        puntualLabel: 'Sobre 32.000',
        mediaMinExclusive: 16000,
        puntualMinExclusive: 32000,
        classes: ['b', 'a', 'a', 'a', 'a'],
      },
      {
        id: 'r2',
        label: 'Media 8.001–16.000 / Puntual 24.001–32.000 MJ/m²',
        mediaLabel: 'Sobre 8.000 y hasta 16.000',
        puntualLabel: 'Sobre 24.000 y hasta 32.000',
        mediaMinExclusive: 8000,
        mediaMaxInclusive: 16000,
        puntualMinExclusive: 24000,
        puntualMaxInclusive: 32000,
        classes: ['b', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'r3',
        label: 'Media 4.001–8.000 / Puntual 16.001–24.000 MJ/m²',
        mediaLabel: 'Sobre 4.000 y hasta 8.000',
        puntualLabel: 'Sobre 16.000 y hasta 24.000',
        mediaMinExclusive: 4000,
        mediaMaxInclusive: 8000,
        puntualMinExclusive: 16000,
        puntualMaxInclusive: 24000,
        classes: ['c', 'b', 'b', 'a', 'a'],
      },
      {
        id: 'r4',
        label: 'Media 2.001–4.000 / Puntual 10.001–16.000 MJ/m²',
        mediaLabel: 'Sobre 2.000 y hasta 4.000',
        puntualLabel: 'Sobre 10.000 y hasta 16.000',
        mediaMinExclusive: 2000,
        mediaMaxInclusive: 4000,
        puntualMinExclusive: 10000,
        puntualMaxInclusive: 16000,
        classes: ['c', 'c', 'b', 'b', 'a'],
      },
      {
        id: 'r5',
        label: 'Media 1.001–2.000 / Puntual 6.001–10.000 MJ/m²',
        mediaLabel: 'Sobre 1.000 y hasta 2.000',
        puntualLabel: 'Sobre 6.000 y hasta 10.000',
        mediaMinExclusive: 1000,
        mediaMaxInclusive: 2000,
        puntualMinExclusive: 6000,
        puntualMaxInclusive: 10000,
        classes: ['d', 'c', 'c', 'b', 'b'],
      },
      {
        id: 'r6',
        label: 'Media ≤ 1.000 / Puntual ≤ 6.000 MJ/m²',
        mediaLabel: 'Hasta 1.000',
        puntualLabel: 'Hasta 6.000',
        mediaMaxInclusive: 1000,
        puntualMaxInclusive: 6000,
        classes: ['d', 'd', 'c', 'c', 'b'],
      },
    ],
  },
  {
    id: 't3_bodegaje',
    name: 'Establecimientos de bodegaje',
    table: 'tabla3',
    tableLabel: 'Tabla 3 — Densidad de carga combustible',
    maxFloorColumn: 5,
    requiresParameter: true,
    rows: [
      {
        id: 'r1',
        label: 'Media > 16.000 / Puntual > 32.000 MJ/m²',
        mediaLabel: 'Sobre 16.000',
        puntualLabel: 'Sobre 32.000',
        mediaMinExclusive: 16000,
        puntualMinExclusive: 32000,
        classes: ['b', 'b', 'a', 'a', 'a'],
      },
      {
        id: 'r2',
        label: 'Media 8.001–16.000 / Puntual 24.001–32.000 MJ/m²',
        mediaLabel: 'Sobre 8.000 y hasta 16.000',
        puntualLabel: 'Sobre 24.000 y hasta 32.000',
        mediaMinExclusive: 8000,
        mediaMaxInclusive: 16000,
        puntualMinExclusive: 24000,
        puntualMaxInclusive: 32000,
        classes: ['c', 'b', 'b', 'a', 'a'],
      },
      {
        id: 'r3',
        label: 'Media 4.001–8.000 / Puntual 16.001–24.000 MJ/m²',
        mediaLabel: 'Sobre 4.000 y hasta 8.000',
        puntualLabel: 'Sobre 16.000 y hasta 24.000',
        mediaMinExclusive: 4000,
        mediaMaxInclusive: 8000,
        puntualMinExclusive: 16000,
        puntualMaxInclusive: 24000,
        classes: ['c', 'c', 'b', 'b', 'a'],
      },
      {
        id: 'r4',
        label: 'Media 2.001–4.000 / Puntual 10.001–16.000 MJ/m²',
        mediaLabel: 'Sobre 2.000 y hasta 4.000',
        puntualLabel: 'Sobre 10.000 y hasta 16.000',
        mediaMinExclusive: 2000,
        mediaMaxInclusive: 4000,
        puntualMinExclusive: 10000,
        puntualMaxInclusive: 16000,
        classes: ['d', 'c', 'c', 'b', 'b'],
      },
      {
        id: 'r5',
        label: 'Media 1.001–2.000 / Puntual 6.001–10.000 MJ/m²',
        mediaLabel: 'Sobre 1.000 y hasta 2.000',
        puntualLabel: 'Sobre 6.000 y hasta 10.000',
        mediaMinExclusive: 1000,
        mediaMaxInclusive: 2000,
        puntualMinExclusive: 6000,
        puntualMaxInclusive: 10000,
        classes: ['d', 'd', 'c', 'c', 'b'],
      },
      {
        id: 'r6',
        label: 'Media 501–1.000 / Puntual 3.501–6.000 MJ/m²',
        mediaLabel: 'Sobre 500 y hasta 1.000',
        puntualLabel: 'Sobre 3.500 y hasta 6.000',
        mediaMinExclusive: 500,
        mediaMaxInclusive: 1000,
        puntualMinExclusive: 3500,
        puntualMaxInclusive: 6000,
        classes: ['d', 'd', 'd', 'c', 'c'],
      },
      {
        id: 'r7',
        label: 'Media ≤ 500 / Puntual ≤ 3.500 MJ/m²',
        mediaLabel: 'Hasta 500',
        puntualLabel: 'Hasta 3.500',
        mediaMaxInclusive: 500,
        puntualMaxInclusive: 3500,
        classes: ['d', 'd', 'd', 'd', 'c'],
      },
    ],
  },
];

export const OGUC_FIRE_PDF_PATH = '/assets/aistudio/OGUC_incendio_c8258f7b.pdf';

export function matchNumericBracketIndex(rows: FireBracketRow[], value: number): number {
  if (!Number.isFinite(value) || value < 0) return rows.length - 1;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const aboveMin = r.minExclusive === undefined ? true : value > r.minExclusive;
    const belowMax = r.maxInclusive === undefined ? true : value <= r.maxInclusive;
    if (aboveMin && belowMax) return i;
  }
  return rows.length - 1;
}

export function matchTabla3BracketIndex(
  rows: FireBracketRow[],
  media: number | null,
  puntual: number | null
): number {
  const findIdx = (
    val: number | null,
    minKey: 'mediaMinExclusive' | 'puntualMinExclusive',
    maxKey: 'mediaMaxInclusive' | 'puntualMaxInclusive'
  ): number | null => {
    if (val === null || !Number.isFinite(val) || val < 0) return null;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const minV = r[minKey];
      const maxV = r[maxKey];
      const aboveMin = minV === undefined ? true : val > minV;
      const belowMax = maxV === undefined ? true : val <= maxV;
      if (aboveMin && belowMax) return i;
    }
    return rows.length - 1;
  };

  const mIdx = findIdx(media, 'mediaMinExclusive', 'mediaMaxInclusive');
  const pIdx = findIdx(puntual, 'puntualMinExclusive', 'puntualMaxInclusive');

  if (mIdx !== null && pIdx !== null) return Math.min(mIdx, pIdx);
  if (mIdx !== null) return mIdx;
  if (pIdx !== null) return pIdx;
  return rows.length - 1;
}
