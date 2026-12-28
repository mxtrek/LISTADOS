export type ThermalZoneCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export interface OgucThermalZoneReq {
  zone: ThermalZoneCode;
  label: string;
  maxUMuro: number; // W/m²K — D.S. N° 15 / Art. 4.1.10 OGUC Tabla 1 (Residencial)
  minRtMuro: number; // m²K/W
  maxUMuroEquip: number; // W/m²K — Tabla 10 (Educación, Salud, Hoteles)
  minRtMuroEquip: number; // m²K/W
  maxUTech: number; // W/m²K — Tabla 1 y Tabla 10 (Techumbre)
  minRtTech: number; // m²K/W
  maxUPisoVent: number; // W/m²K — Tabla 1 y Tabla 10 (Piso ventilado)
  minRtPisoVent: number; // m²K/W
}

export const OGUC_THERMAL_ZONES_2025: OgucThermalZoneReq[] = [
  { zone: 'A', label: 'Zona A', maxUMuro: 2.1, minRtMuro: 0.48, maxUMuroEquip: 2.0, minRtMuroEquip: 0.5, maxUTech: 0.84, minRtTech: 1.19, maxUPisoVent: 3.6, minRtPisoVent: 0.28 },
  { zone: 'B', label: 'Zona B', maxUMuro: 0.8, minRtMuro: 1.25, maxUMuroEquip: 0.8, minRtMuroEquip: 1.25, maxUTech: 0.47, minRtTech: 2.13, maxUPisoVent: 0.7, minRtPisoVent: 1.43 },
  { zone: 'C', label: 'Zona C', maxUMuro: 0.8, minRtMuro: 1.25, maxUMuroEquip: 0.8, minRtMuroEquip: 1.25, maxUTech: 0.47, minRtTech: 2.13, maxUPisoVent: 0.87, minRtPisoVent: 1.15 },
  { zone: 'D', label: 'Zona D', maxUMuro: 0.8, minRtMuro: 1.25, maxUMuroEquip: 0.8, minRtMuroEquip: 1.25, maxUTech: 0.38, minRtTech: 2.63, maxUPisoVent: 0.6, minRtPisoVent: 1.67 },
  { zone: 'E', label: 'Zona E', maxUMuro: 0.6, minRtMuro: 1.67, maxUMuroEquip: 0.6, minRtMuroEquip: 1.67, maxUTech: 0.33, minRtTech: 3.03, maxUPisoVent: 0.6, minRtPisoVent: 1.67 },
  { zone: 'F', label: 'Zona F', maxUMuro: 0.45, minRtMuro: 2.22, maxUMuroEquip: 0.45, minRtMuroEquip: 2.22, maxUTech: 0.28, minRtTech: 3.57, maxUPisoVent: 0.5, minRtPisoVent: 2.0 },
  { zone: 'G', label: 'Zona G', maxUMuro: 0.4, minRtMuro: 2.5, maxUMuroEquip: 0.4, minRtMuroEquip: 2.5, maxUTech: 0.28, minRtTech: 3.57, maxUPisoVent: 0.39, minRtPisoVent: 2.56 },
  { zone: 'H', label: 'Zona H', maxUMuro: 0.3, minRtMuro: 3.33, maxUMuroEquip: 0.3, minRtMuroEquip: 3.33, maxUTech: 0.25, minRtTech: 4.0, maxUPisoVent: 0.32, minRtPisoVent: 3.13 },
  { zone: 'I', label: 'Zona I', maxUMuro: 0.35, minRtMuro: 2.86, maxUMuroEquip: 0.35, minRtMuroEquip: 2.86, maxUTech: 0.25, minRtTech: 4.0, maxUPisoVent: 0.32, minRtPisoVent: 3.13 },
];

export const OGUC_ZONE_MAP: Record<ThermalZoneCode, OgucThermalZoneReq> = OGUC_THERMAL_ZONES_2025.reduce(
  (acc, z) => {
    acc[z.zone] = z;
    return acc;
  },
  {} as Record<ThermalZoneCode, OgucThermalZoneReq>
);

export const RES_1802_INDOOR_DEFAULTS = {
  tiC: 19,
  hriPct: 75,
  rsiMuro: 0.13,
  rsiAscendente: 0.1,
  rsiDescendente: 0.17,
  rse: 0.04,
  rsiMobiliario: 0.25,
  muInfinito: 1e6,
} as const;

export interface ClimateCityPreset {
  id: string;
  label: string;
  zone: ThermalZoneCode;
  zoneLabel: string; // e.g. 'A', 'B(p)', 'D(p)', 'I(p)'
  particularity?: boolean;
  meridian?: string;
  altitude?: string;
  tiC: number;
  hriPct: number;
  teC: number;
  hrePct: number;
  note: string;
}

const makeEntry = (
  id: string,
  label: string,
  zone: ThermalZoneCode,
  teC: number,
  hrePct: number,
  opts?: { zoneLabel?: string; particularity?: boolean; meridian?: string; altitude?: string; note?: string }
): ClimateCityPreset => ({
  id,
  label,
  zone,
  zoneLabel: opts?.zoneLabel ?? zone,
  particularity: opts?.particularity,
  meridian: opts?.meridian,
  altitude: opts?.altitude,
  tiC: RES_1802_INDOOR_DEFAULTS.tiC,
  hriPct: RES_1802_INDOOR_DEFAULTS.hriPct,
  teC,
  hrePct,
  note:
    opts?.note ??
    ([
      opts?.particularity ? 'Particularidad climática' : null,
      opts?.meridian ? `Meridiano ${opts.meridian}` : null,
      opts?.altitude ? `Altitud ${opts.altitude} msnm` : null,
    ]
      .filter(Boolean)
      .join(' · ') || 'Res. Ex. 1802 Anexo 1'),
});

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

const buildCluster = (
  zone: ThermalZoneCode,
  teC: number,
  hrePct: number,
  names: string[],
  meta?: Record<string, { meridian?: string; altitude?: string }>
): ClimateCityPreset[] =>
  names.map((name) => {
    const extra = meta?.[name];
    const qualifier = [extra?.meridian, extra?.altitude ? `${extra.altitude} m` : null]
      .filter(Boolean)
      .join(', ');
    const displayLabel = qualifier ? `${name} (${qualifier})` : name;
    return makeEntry(
      `${zone.toLowerCase()}_${slug(name)}`,
      displayLabel,
      zone,
      teC,
      hrePct,
      extra
    );
  });

/**
 * Official outdoor calculation conditions [T°ext, HRext] from
 * Resolución Exenta N° 1802 (26 nov. 2025), ANEXO 1 (Zonas Térmicas A–I).
 */
export const RES_1802_CITIES: ClimateCityPreset[] = [
  // ZONA A
  ...buildCluster('A', 12.4, 69, ['Alto Hospicio', 'Huara', 'Iquique', 'Tocopilla'], {
    Huara: { altitude: '< 1.100' },
  }),
  ...buildCluster('A', 13.6, 73, ['Arica', 'Camarones'], {
    Arica: { altitude: '< 1.100' },
    Camarones: { altitude: '< 1.100' },
  }),
  ...buildCluster(
    'A',
    10.3,
    73,
    ['Antofagasta', 'Caldera', 'Chañaral', 'Copiapó', 'Freirina', 'Huasco', 'Mejillones', 'Taltal'],
    {
      Antofagasta: { meridian: '≥ 70°' },
      Copiapó: { meridian: '> 70° 44′' },
      Taltal: { meridian: '≥ 70°' },
    }
  ),
  makeEntry('a_isla_de_pascua', 'Isla de Pascua', 'A', 16.0, 85, {
    zoneLabel: 'A(p)',
    particularity: true,
  }),

  // ZONA B
  ...buildCluster(
    'B',
    7.8,
    76,
    [
      'Alto del Carmen',
      'Andacollo',
      'Antofagasta',
      'Arica',
      'Camarones',
      'Camiña',
      'Combarbalá',
      'Copiapó',
      'Huara',
      'Illapel',
      'La Higuera',
      'La Serena',
      'Monte Patria',
      'Ovalle',
      'Paiguano',
      'Pica',
      'Pozo Almonte',
      'Punitaqui',
      'Río Hurtado',
      'Salamanca',
      'Taltal',
      'Vicuña',
    ],
    {
      'Alto del Carmen': { altitude: '< 3.000' },
      Antofagasta: { meridian: '< 70°', altitude: '< 3.000' },
      Arica: { altitude: '1.100–3.000' },
      Camarones: { altitude: '1.100–3.000' },
      Camiña: { altitude: '1.100–3.000' },
      Combarbalá: { altitude: '< 2.000' },
      Copiapó: { meridian: '≤ 70° 44′', altitude: '< 3.000' },
      Huara: { altitude: '1.100–3.000' },
      Illapel: { altitude: '< 2.000' },
      'La Higuera': { meridian: '≤ 71°' },
      'La Serena': { meridian: '≤ 71°' },
      'Monte Patria': { altitude: '< 2.000' },
      Ovalle: { meridian: '≤ 71° 15′' },
      Paiguano: { altitude: '< 3.000' },
      Pica: { altitude: '< 3.000' },
      'Pozo Almonte': { altitude: '< 3.000' },
      'Río Hurtado': { altitude: '< 3.000' },
      Salamanca: { altitude: '< 2.000' },
      Taltal: { meridian: '< 70°', altitude: '< 3.000' },
      Vicuña: { altitude: '< 3.000' },
    }
  ),
  ...buildCluster('B', 6.9, 85, ['Diego de Almagro', 'Tierra Amarilla', 'Vallenar'], {
    'Diego de Almagro': { altitude: '< 3.000' },
    'Tierra Amarilla': { altitude: '< 3.000' },
  }),
  makeEntry('b_calama', 'Calama (< 3.000 m)', 'B', 0.4, 27, {
    zoneLabel: 'B(p)',
    particularity: true,
    altitude: '< 3.000',
  }),
  makeEntry('b_maria_elena', 'María Elena', 'B', 0.4, 27, {
    zoneLabel: 'B(p)',
    particularity: true,
  }),
  makeEntry('b_san_pedro_de_atacama', 'San Pedro de Atacama (< 3.000 m)', 'B', 0.4, 27, {
    zoneLabel: 'B(p)',
    particularity: true,
    altitude: '< 3.000',
  }),
  makeEntry('b_sierra_gorda', 'Sierra Gorda', 'B', 0.4, 27, {
    zoneLabel: 'B(p)',
    particularity: true,
  }),

  // ZONA C
  ...buildCluster(
    'C',
    4.8,
    90,
    [
      'Algarrobo',
      'Cartagena',
      'Casablanca',
      'Concón',
      'El Quisco',
      'El Tabo',
      'La Ligua',
      'Papudo',
      'Puchuncaví',
      'Quintero',
      'San Antonio',
      'Santo Domingo',
      'Valparaíso',
      'Viña del Mar',
      'Zapallar',
    ],
    { 'La Ligua': { meridian: '> 71° 15′' } }
  ),
  ...buildCluster('C', 6.9, 85, ['Canela', 'Coquimbo', 'La Higuera', 'La Serena', 'Los Vilos', 'Ovalle'], {
    'La Higuera': { meridian: '> 71°' },
    'La Serena': { meridian: '> 71°' },
    Ovalle: { meridian: '> 71° 15′' },
  }),
  ...buildCluster('C', 3.9, 95, ['Licantén', 'Litueche', 'Navidad', 'Paredones', 'Pichilemu', 'Vichuquén']),
  makeEntry(
    'c_las_islas',
    'Islas (Robinson Crusoe, A. Selkirk, Santa Clara, Salas y Gómez, S. Ambrosio y S. Félix)',
    'C',
    12.5,
    74,
    { zoneLabel: 'C(p)', particularity: true }
  ),

  // ZONA D
  ...buildCluster(
    'D',
    2.2,
    92,
    [
      'Alhué',
      'Buin',
      'Calera de Tango',
      'Cerrillos',
      'Cerro Navia',
      'Colina',
      'Conchalí',
      'Curacaví',
      'El Bosque',
      'El Monte',
      'Estación Central',
      'Huechuraba',
      'Independencia',
      'Isla de Maipo',
      'La Cisterna',
      'La Florida',
      'La Granja',
      'La Pintana',
      'La Reina',
      'Lampa',
      'Las Condes',
      'Lo Barnechea',
      'Lo Espejo',
      'Lo Prado',
      'Macul',
      'Maipú',
      'María Pinto',
      'Melipilla',
      'Ñuñoa',
      'Padre Hurtado',
      'Paine',
      'Pedro Aguirre Cerda',
      'Peñaflor',
      'Peñalolén',
      'Pirque',
      'Providencia',
      'Pudahuel',
      'Puente Alto',
      'Quilicura',
      'Quinta Normal',
      'Recoleta',
      'Renca',
      'San Bernardo',
      'San Joaquín',
      'San Miguel',
      'San Pedro',
      'San Ramón',
      'Santiago',
      'Talagante',
      'Tiltil',
      'Vitacura',
    ],
    {
      Colina: { altitude: '< 2.000' },
      'Lo Barnechea': { altitude: '< 2.000' },
    }
  ),
  makeEntry('d_san_jose_de_maipo', 'San José de Maipo (< 2.000 m)', 'D', 1.8, 90, {
    zoneLabel: 'D(p)',
    particularity: true,
    altitude: '< 2.000',
  }),
  ...buildCluster(
    'D',
    4.7,
    90,
    [
      'Cabildo',
      'Calera',
      'Calle Larga',
      'Catemu',
      'Hijuelas',
      'La Cruz',
      'La Ligua',
      'Limache',
      'Llaillay',
      'Los Andes',
      'Nogales',
      'Olmué',
      'Panquehue',
      'Petorca',
      'Putaendo',
      'Quillota',
      'Quilpué',
      'Rinconada',
      'San Esteban',
      'San Felipe',
      'Santa María',
      'Villa Alemana',
    ],
    {
      Cabildo: { altitude: '< 2.000' },
      'La Ligua': { meridian: '≤ 71° 15′' },
      'Los Andes': { altitude: '< 2.000' },
      Petorca: { altitude: '< 2.000' },
      Putaendo: { altitude: '< 2.000' },
      'San Esteban': { altitude: '< 2.000' },
    }
  ),
  ...buildCluster(
    'D',
    2.4,
    97,
    [
      'Codegua',
      'Coinco',
      'Coltauco',
      'Doñihue',
      'Graneros',
      'Las Cabras',
      'Machalí',
      'Malloa',
      'Mostazal',
      'Olivar',
      'Peumo',
      'Pichidegua',
      'Quinta de Tilcoco',
      'Rancagua',
      'Rengo',
      'Requínoa',
      'San Vicente',
    ],
    {
      Codegua: { altitude: '< 1.000' },
      Machalí: { altitude: '< 1.000' },
      Malloa: { altitude: '< 1.000' },
      Mostazal: { altitude: '< 1.000' },
      Rengo: { altitude: '< 1.000' },
      Requínoa: { altitude: '< 1.000' },
    }
  ),
  ...buildCluster(
    'D',
    4.4,
    90,
    [
      'Chépica',
      'Chimbarongo',
      'Lolol',
      'Nancagua',
      'Palmilla',
      'Peralillo',
      'Placilla',
      'Pumanque',
      'San Fernando',
      'Santa Cruz',
    ],
    { 'San Fernando': { altitude: '< 1.000' } }
  ),
  ...buildCluster('D', 3.9, 95, ['La Estrella', 'Marchihue']),
  ...buildCluster(
    'D',
    3.4,
    99,
    ['Curicó', 'Hualañé', 'Molina', 'Rauco', 'Romeral', 'Sagrada Familia', 'Teno'],
    {
      Curicó: { altitude: '< 1.000' },
      Molina: { altitude: '< 1.000' },
      Romeral: { altitude: '< 1.000' },
      Teno: { altitude: '< 1.000' },
    }
  ),
  ...buildCluster(
    'D',
    2.6,
    92,
    [
      'Colbún',
      'Linares',
      'Longaví',
      'Maule',
      'Parral',
      'Pelarco',
      'Pencahue',
      'Retiro',
      'Río Claro',
      'San Clemente',
      'San Javier',
      'San Rafael',
      'Talca',
      'Villa Alegre',
      'Yerbas Buenas',
    ],
    {
      Colbún: { altitude: '< 1.000' },
      Linares: { altitude: '< 1.000' },
      Longaví: { altitude: '< 1.000' },
      Parral: { altitude: '< 1.000' },
      'San Clemente': { altitude: '< 1.000' },
    }
  ),

  // ZONA E
  ...buildCluster('E', 3.5, 95, [
    'Cauquenes',
    'Chanco',
    'Cobquecura',
    'Coelemu',
    'Constitución',
    'Curepto',
    'Empedrado',
    'Pelluhue',
    'Quirihue',
    'Treguaco',
  ]),
  ...buildCluster('E', 5.7, 96, [
    'Chiguayante',
    'Concepción',
    'Coronel',
    'Hualpén',
    'Hualqui',
    'Lota',
    'Penco',
    'San Pedro de la Paz',
    'Santa Juana',
    'Talcahuano',
    'Tomé',
  ]),
  ...buildCluster('E', 5.1, 94, [
    'Arauco',
    'Cañete',
    'Carahue',
    'Contulmo',
    'Curanilahue',
    'Lebu',
    'Los Álamos',
    'Saavedra',
    'Teodoro Schmidt',
    'Tirúa',
    'Toltén',
  ]),

  // ZONA F
  ...buildCluster(
    'F',
    4.8,
    94,
    [
      'Alto Biobío',
      'Antuco',
      'Cabrero',
      'Florida',
      'Laja',
      'Los Ángeles',
      'Mulchén',
      'Nacimiento',
      'Negrete',
      'Quilaco',
      'Quilleco',
      'San Rosendo',
      'Santa Bárbara',
      'Tucapel',
      'Yumbel',
    ],
    {
      'Alto Biobío': { altitude: '< 1.000' },
      Antuco: { altitude: '< 1.000' },
      Quilleco: { altitude: '< 1.000' },
      'Santa Bárbara': { altitude: '< 1.000' },
      Tucapel: { altitude: '< 1.000' },
    }
  ),
  ...buildCluster('F', 4.2, 94, [
    'Angol',
    'Collipulli',
    'Curacautín',
    'Ercilla',
    'Los Sauces',
    'Lumaco',
    'Purén',
    'Renaico',
    'Traiguén',
    'Victoria',
  ]),
  ...buildCluster(
    'F',
    3.8,
    94,
    [
      'Bulnes',
      'Chillán',
      'Chillán Viejo',
      'Cholchol',
      'Coihueco',
      'Cunco',
      'El Carmen',
      'Freire',
      'Futrono',
      'Galvarino',
      'Gorbea',
      'La Unión',
      'Lago Ranco',
      'Lanco',
      'Lautaro',
      'Loncoche',
      'Los Lagos',
      'Ninhue',
      'Nueva Imperial',
      'Ñiquén',
      'Padre Las Casas',
      'Paillaco',
      'Panguipulli',
      'Pemuco',
      'Perquenco',
      'Pinto',
      'Pitrufquén',
      'Portezuelo',
      'Quillón',
      'Ránquil',
      'Río Bueno',
      'San Carlos',
      'San Fabián',
      'San Ignacio',
      'San Nicolás',
      'Temuco',
      'Vilcún',
      'Villarrica',
      'Yungay',
    ],
    {
      Coihueco: { altitude: '< 1.000' },
      'La Unión': { meridian: '≤ 73° 15′' },
      Pinto: { altitude: '< 1.000' },
      'San Fabián': { altitude: '< 1.000' },
      Yungay: { altitude: '< 1.000' },
    }
  ),

  // ZONA G
  ...buildCluster(
    'G',
    3.5,
    98,
    [
      'Ancud',
      'Calbuco',
      'Castro',
      'Chaitén',
      'Chonchi',
      'Cochamó',
      'Corral',
      'Curaco de Vélez',
      'Dalcahue',
      'Fresia',
      'Frutillar',
      'Hualaihué',
      'La Unión',
      'Llanquihue',
      'Los Muermos',
      'Máfil',
      'Mariquina',
      'Maullín',
      'Osorno',
      'Puerto Montt',
      'Puerto Octay',
      'Puerto Varas',
      'Puqueldón',
      'Purranque',
      'Puyehue',
      'Queilén',
      'Quellón',
      'Quemchi',
      'Quinchao',
      'Río Negro',
      'San Juan de la Costa',
      'San Pablo',
      'Valdivia',
    ],
    { 'La Unión': { meridian: '> 73° 15′' } }
  ),

  // ZONA H
  ...buildCluster(
    'H',
    1.8,
    90,
    [
      'Alto Biobío',
      'Alto del Carmen',
      'Antofagasta',
      'Antuco',
      'Arica',
      'Cabildo',
      'Camarones',
      'Camiña',
      'Codegua',
      'Coihueco',
      'Colbún',
      'Colchane',
      'Colina',
      'Combarbalá',
      'Copiapó',
      'Curarrehue',
      'Curicó',
      'Diego de Almagro',
      'General Lagos',
      'Huara',
      'Illapel',
      'Linares',
      'Lo Barnechea',
      'Longaví',
      'Lonquimay',
      'Los Andes',
      'Machalí',
      'Malloa',
      'Melipeuco',
      'Molina',
      'Monte Patria',
      'Mostazal',
      'Ollagüe',
      'Paiguano',
      'Parral',
      'Petorca',
      'Pica',
      'Pinto',
      'Pozo Almonte',
      'Pucón',
      'Putaendo',
      'Putre',
      'Quilleco',
      'Rengo',
      'Requínoa',
      'Río Hurtado',
      'Romeral',
      'Salamanca',
      'San Clemente',
      'San Esteban',
      'San Fabián',
      'San Fernando',
      'San José de Maipo',
      'Santa Bárbara',
      'Taltal',
      'Teno',
      'Tierra Amarilla',
      'Tucapel',
      'Vicuña',
      'Yungay',
    ],
    {
      'Alto Biobío': { altitude: '≥ 1.000' },
      'Alto del Carmen': { altitude: '≥ 3.000' },
      Antofagasta: { altitude: '≥ 3.000' },
      Antuco: { altitude: '> 1.000' },
      Arica: { altitude: '≥ 3.000' },
      Cabildo: { altitude: '≥ 2.000' },
      Camarones: { altitude: '≥ 3.000' },
      Camiña: { altitude: '≥ 3.000' },
      Codegua: { altitude: '≥ 1.000' },
      Coihueco: { altitude: '≥ 1.000' },
      Colbún: { altitude: '≥ 1.000' },
      Colina: { altitude: '≥ 2.000' },
      Combarbalá: { altitude: '≥ 2.000' },
      Copiapó: { altitude: '≥ 3.000' },
      Curicó: { altitude: '≥ 1.000' },
      'Diego de Almagro': { altitude: '≥ 3.000' },
      'General Lagos': { altitude: '≥ 3.000' },
      Huara: { altitude: '≥ 3.000' },
      Illapel: { altitude: '≥ 2.000' },
      Linares: { altitude: '≥ 1.000' },
      'Lo Barnechea': { altitude: '≥ 2.000' },
      Longaví: { altitude: '≥ 1.000' },
      'Los Andes': { altitude: '≥ 2.000' },
      Machalí: { altitude: '≥ 1.000' },
      Malloa: { altitude: '≥ 1.000' },
      Molina: { altitude: '≥ 1.000' },
      'Monte Patria': { altitude: '≥ 2.000' },
      Mostazal: { altitude: '≥ 1.000' },
      Paiguano: { altitude: '≥ 3.000' },
      Parral: { altitude: '≥ 1.000' },
      Petorca: { altitude: '≥ 2.000' },
      Pica: { altitude: '≥ 3.000' },
      Pinto: { altitude: '≥ 1.000' },
      'Pozo Almonte': { altitude: '≥ 3.000' },
      Putaendo: { altitude: '≥ 2.000' },
      Putre: { altitude: '≥ 3.000' },
      Quilleco: { altitude: '≥ 1.000' },
      Rengo: { altitude: '≥ 1.000' },
      Requínoa: { altitude: '≥ 1.000' },
      'Río Hurtado': { altitude: '≥ 3.000' },
      Romeral: { altitude: '≥ 1.000' },
      Salamanca: { altitude: '≥ 2.000' },
      'San Clemente': { altitude: '≥ 1.000' },
      'San Esteban': { altitude: '≥ 2.000' },
      'San Fabián': { altitude: '≥ 1.000' },
      'San Fernando': { altitude: '≥ 1.000' },
      'San José de Maipo': { altitude: '≥ 2.000' },
      'Santa Bárbara': { altitude: '≥ 1.000' },
      Taltal: { altitude: '≥ 3.000' },
      Teno: { altitude: '≥ 1.000' },
      'Tierra Amarilla': { altitude: '≥ 3.000' },
      Tucapel: { altitude: '≥ 1.000' },
      Vicuña: { altitude: '≥ 3.000' },
      Yungay: { altitude: '≥ 1.000' },
    }
  ),
  makeEntry('h_calama', 'Calama (≥ 3.000 m)', 'H', 0.4, 27, {
    zoneLabel: 'H(p)',
    particularity: true,
    altitude: '≥ 3.000',
  }),
  makeEntry('h_san_pedro_de_atacama', 'San Pedro de Atacama (≥ 3.000 m)', 'H', 0.4, 27, {
    zoneLabel: 'H(p)',
    particularity: true,
    altitude: '≥ 3.000',
  }),

  // ZONA I
  makeEntry('i_aysen', 'Aysén (Puerto Aysén)', 'I', 1.8, 98, {
    note: 'Res. Ex. 1802 Anexo 1 · Proyecto PPDA (Art. 18, Tabla N° 11)',
  }),
  ...buildCluster('I', 1.8, 98, ['Cisnes', 'Guaitecas']),
  ...buildCluster('I', -0.4, 95, ['Chile Chico', 'Coihaique', 'Lago Verde', 'Río Ibáñez']),
  ...buildCluster('I', -1.6, 93, [
    'Cabo de Hornos',
    'Cochrane',
    'Laguna Blanca',
    'Natales',
    "O'Higgins",
    'Porvenir',
    'Primavera',
    'Punta Arenas',
    'Río Verde',
    'San Gregorio',
    'Timaukel',
    'Torres del Paine',
    'Tortel',
  ]),
  makeEntry('i_futaleufu', 'Futaleufú', 'I', -5.6, 86, {
    zoneLabel: 'I(p)',
    particularity: true,
  }),
  makeEntry('i_palena', 'Palena', 'I', -5.6, 86, {
    zoneLabel: 'I(p)',
    particularity: true,
  }),
  makeEntry('i_antartica_chilena', 'Antártica Chilena', 'I', -6.8, 88, {
    zoneLabel: 'I(p)',
    particularity: true,
  }),
].sort((a, b) => a.zone.localeCompare(b.zone) || a.label.localeCompare(b.label, 'es'));

export const RES_1802_CITY_MAP: Record<string, ClimateCityPreset> = RES_1802_CITIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, ClimateCityPreset>
);

export const LEGACY_CITY_ID_MAP: Record<string, string> = {
  arica: 'a_arica',
  antofagasta: 'a_antofagasta',
  la_serena: 'c_la_serena',
  valparaiso: 'c_valparaiso',
  santiago: 'd_santiago',
  rancagua: 'd_rancagua',
  talca: 'd_talca',
  concepcion: 'e_concepcion',
  temuco: 'f_temuco',
  valdivia: 'g_valdivia',
  puerto_montt: 'g_puerto_montt',
  coyhaique: 'i_coihaique',
  punta_arenas: 'i_punta_arenas',
};

export interface MacrozonaPreset {
  id: string;
  label: string;
  teC: number;
  hrePct: number;
  note: string;
}

export const RES_1802_MACROZONAS: MacrozonaPreset[] = [
  { id: 'macro_bcd', label: 'Macrozona B/C/D', teC: 2.2, hrePct: 92, note: 'Sin (p) ni islas C' },
  { id: 'macro_bcd_p', label: 'Macrozona B/C/D(p)', teC: 0.4, hrePct: 27, note: 'Particularidad árida' },
  { id: 'macro_bcde', label: 'Macrozona B/C/D/E', teC: 2.2, hrePct: 92, note: 'Sin (p) ni islas C' },
  { id: 'macro_bcde_p', label: 'Macrozona B/C/D/E(p)', teC: 0.4, hrePct: 27, note: 'Particularidad árida' },
  { id: 'macro_fg', label: 'Macrozona F/G', teC: 3.5, hrePct: 98, note: 'Todas las comunas' },
  { id: 'macro_hi', label: 'Macrozona H/I', teC: -1.6, hrePct: 93, note: 'Sin (p)' },
  { id: 'macro_hi_p', label: 'Macrozona H/I(p)', teC: -5.6, hrePct: 86, note: 'Futaleufú y Palena' },
];

export interface PpdaWallRequirement {
  cityIds: string[];
  programName: string;
  reference: string;
  pdfFile: string;
  heavyMaxU: number;
  heavyMinRt: number;
  heavyMinR100: number;
  lightMaxU: number;
  lightMinRt: number;
  lightMinR100: number;
  techMaxU: number;
  techMinRt: number;
  techMinR100: number;
  pisoVentMaxU: number;
  pisoVentMinRt: number;
  pisoVentMinR100: number;
}

/**
 * Proyecto PPDA Puerto Aysén — Artículo 18, Tabla N° 11 y Tabla N° 12 (Folio 1265–1266).
 * Techo: U máx. 0,20 / Rt mín. 5,00 / R100 mín. 500.
 * Muro pesado: hormigón armado, albañilerías y similares.
 * Muro liviano: tabiquería de madera, entramado de perfiles metálicos, paneles SIP y similares.
 * Piso ventilado: U máx. 0,32 / Rt mín. 3,13 / R100 mín. 313.
 */
export const PPDA_AYSEN_REQUIREMENT: PpdaWallRequirement = {
  cityIds: ['i_aysen'],
  programName: 'PPDA Puerto Aysén',
  reference: 'Art. 18 · Tabla N° 11',
  pdfFile: 'assets/aistudio/Folio_1263-1274_331d6b05.pdf',
  heavyMaxU: 0.35,
  heavyMinRt: 2.86,
  heavyMinR100: 286,
  lightMaxU: 0.25,
  lightMinRt: 4.0,
  lightMinR100: 400,
  techMaxU: 0.2,
  techMinRt: 5.0,
  techMinR100: 500,
  pisoVentMaxU: 0.32,
  pisoVentMinRt: 3.13,
  pisoVentMinR100: 313,
};
