import type { FireSolution } from '../types/assembly';

/**
 * Catálogo completo de soluciones por asimilación (código ASIM) extraído del
 * Listado Oficial de Comportamiento al Fuego (LOCF) ED17-2025 MINVU (págs. 143–214).
 * Las 13 soluciones ASIM curadas previamente en fireSolutions.ts conservan su ID original.
 */
export const ASIM_FIRE_SOLUTIONS: FireSolution[] = [
  {
    "id": "f-asim-1-15-01",
    "code": "ASIM.1.15.01",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "898.470",
    "laboratory": "DICTUC",
    "testDate": "13-07-10",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 143,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 60x38x7 mm y de 0,85 mm separados entre sí cada 0,6 m, cuenta con soleras inferior y superior tipo U de 62x25x0,85 mm de espesor, en una cara del panel es con placa de…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "fc_superboard",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 80.5
  },
  {
    "id": "f-asim-1-15-03",
    "code": "ASIM.1.15.03",
    "title": "ASIM: Panel ISOPIR – Panel sándwich de acero, aislado con polisocianurato 40 kg/m3, espesor 50 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.595.918",
    "laboratory": "DICTUC",
    "testDate": "23-02-2023",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 143,
    "description": "La configuración del sistema panel ISOPIR corresponde a un panel tipo sándwich marca ISOPIR, de 50 mm de espesor, con núcleo de espuma PIR y caras metálicas. La unión entre paneles es mediante sistema de machiembrado. En su cara expuesta al fuego se…",
    "coreType": "panel_sip",
    "coreDepthMm": 50,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "pir",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 40,
    "totalThicknessMm": 51
  },
  {
    "id": "f-asim-1-15-04",
    "code": "ASIM.1.15.04",
    "title": "ASIM: Tabique Interior, con placas Knauf ST® de 10mm y perfil de acero C38. Espesor 54 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.054",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 144,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 38x38x5 mm y de 0,5 mm de espesor separados a eje entre sí cada 0,6 m, cuenta con soleras inferior y superior tipo U de 39x20x0,5 mm. En su cara expuesta al fuego se…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 54
  },
  {
    "id": "f-asim-1-15-05",
    "code": "ASIM.1.15.05",
    "title": "ASIM: Tabique interior Gyplac ST 10 mm (int.)+ Gyplac ST 10 mm (ext.), e=70 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.704",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 144,
    "description": "Estructura de madera con pie derechos de 2x3” distanciados cada 0.4 m. En su cara expuesta al fuego se conforma por una plancha de yeso cartón Gyplac ST de 10 mm de espesor atornillada a la estructura de acero. Su cara no expuesta al fuego está compuesta…",
    "coreType": "madera",
    "coreDepthMm": 70,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 70
  },
  {
    "id": "f-asim-1-15-06",
    "code": "ASIM.1.15.06",
    "title": "ASIM: Tabique interior Gyplac ST 10 mm (int.)+ Gyplac ST 10 mm, e=62.5 mm (ext.)",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.705",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 144,
    "description": "Estructura metálica que consta de 5 montantes verticales (pie-derechos), hechos con perfiles de acero galvanizado tipo C, de 38x38x7x0.5 mm de espesor, distanciados entre ejes cada 0.6 m. aproximadamente y de 2 soleras (inferior y superior) de 40x20x0.5 mm…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 62.5
  },
  {
    "id": "f-asim-1-15-07",
    "code": "ASIM.1.15.07",
    "title": "ASIM: Tabique interior placas Knauf ST 10 mm + Aquapanel Residential 8 mm, e=80 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.527.842",
    "laboratory": "DICTUC",
    "testDate": "27-08-2019",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 145,
    "description": "Estructura metálica que consta de perfiles de acero galvanizado tipo C, de 60x38x8x0.85 mm de espesor, distanciados a ejes cada 0.4 m, fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½”. Soleras de perfil de acero galvanizado tipo U…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      },
      {
        "type": "aquapanel_in",
        "thicknessMm": 8
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      },
      {
        "type": "aquapanel_in",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 80
  },
  {
    "id": "f-asim-1-30-01",
    "code": "ASIM.1.30.01",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.221.728",
    "laboratory": "DICTUC",
    "testDate": "24-10-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 146,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 60x38x8 mm y de 0,5 mm separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 62x25x0,5 mm de espesor, en una cara del panel es con placa de…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 90
  },
  {
    "id": "f-asim-1-30-02",
    "code": "ASIM.1.30.02",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.221.730",
    "laboratory": "DICTUC",
    "testDate": "24-10-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 146,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 38x38x6mm y de 0,5 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 39x20x0,5 mm. En una cara del panel se colocó 1 placa de…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 68
  },
  {
    "id": "f-asim-1-30-03",
    "code": "ASIM.1.30.03",
    "title": "ASIM: S3 Tabique perimetral de entramado liviano en madera para vivienda",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "perimetral",
    "institution": "Polomadera / U. de Concepción",
    "reportNumber": "1.358.276",
    "laboratory": "IDIEM",
    "testDate": "06-11-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 146,
    "description": "La estructura principal consta de pie derecho de Madera Cepillada 2’’ x 4’’ distanciada cada 600 mm, su aislación es de Doble colchoneta de lana mineral de 50 mm de espesor c/u y de densidad nominal de 40 kg/m3, donde su cara no expuesta al fuego es de…",
    "coreType": "madera",
    "coreDepthMm": 70,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_mineral",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 40,
    "totalThicknessMm": 100
  },
  {
    "id": "f-asim-1-30-04",
    "code": "ASIM.1.30.04",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.312.553",
    "laboratory": "DICTUC",
    "testDate": "14-01-16",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 147,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x6 mm y de 0,85 mm separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, el revestimiento en cada cara del panel…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 115
  },
  {
    "id": "f-asim-1-30-05",
    "code": "ASIM.1.30.05",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.312.554",
    "laboratory": "DICTUC",
    "testDate": "14-01-16",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 147,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x6 mm y de 0,85 mm separados entre sí cada 0,6 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, la cara expuesta al fuego es con placa…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 117.5
  },
  {
    "id": "f-asim-1-30-06",
    "code": "ASIM.1.30.06",
    "title": "ASIM: Tabique interior con placa Knauf ST 15 mm + placa Knauf RH 15mm e=68 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.553.539",
    "laboratory": "DICTUC",
    "testDate": "29-03-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 147,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox. Soleras de acero galvanizado tipi U de 39x20x0.5 mm de espesor, ubicadas en la parte inferior y superior del tabique. En su…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 68
  },
  {
    "id": "f-asim-1-30-07",
    "code": "ASIM.1.30.07",
    "title": "ASIM: Tabique interior con placa Knauf ST 12,5 mm + placa Knauf RH 12,5 mm e=63 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.553.542",
    "laboratory": "DICTUC",
    "testDate": "29-03-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 148,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox. Soleras de acero galvanizado tipi U de 39x20x0.5 mm de espesor, ubicadas en la parte inferior y superior del tabique. En su…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 63
  },
  {
    "id": "f-asim-1-30-08",
    "code": "ASIM.1.30.08",
    "title": "ASIM: Tabique interior con placa Knauf ST 15 mm e=68 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.553.543",
    "laboratory": "DICTUC",
    "testDate": "29-03-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 148,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox. Soleras de acero galvanizado tipo U de 39x20x0.5 mm de espesor, ubicadas en la parte inferior y superior del tabique. En su…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 68
  },
  {
    "id": "f-asim-1-30-09",
    "code": "ASIM.1.30.09",
    "title": "ASIM: KOVERLANA L-806 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 50 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.569.406",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 148,
    "description": "Unión de paneles del tipo machiembrado, sellado con masilla refractaria Ceys 1500 °C. En su cara expuesta al fuego (Chapa N°2) está conformada por una plancha micro-nervada de acero Zincalum de 0.5 mm de espesor, pre pintada, pegada al núcleo con adhesivo…",
    "coreType": "panel_sip",
    "coreDepthMm": 50,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 51
  },
  {
    "id": "f-asim-1-30-10",
    "code": "ASIM.1.30.10",
    "title": "ASIM: KOVERLANA L-804 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 50 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.565.980",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 149,
    "description": "La unión de paneles es del tipo machihembrado, sellado con masilla refractaria “Ceys® 1500°C”. La fijación de juntas en la cara no expuesta es con tornillos cabeza hexagonal y golilla de goma de #8 x 1¼” cada 0,6 [m]. En cara expuesta con tornillos cabeza…",
    "coreType": "panel_sip",
    "coreDepthMm": 50,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 51
  },
  {
    "id": "f-asim-1-30-12",
    "code": "ASIM.1.30.12",
    "title": "ASIM: Tabique húmedo, Gyplac RH 12.5 mm, Sin lana, e=65 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.706",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 149,
    "description": "Estructura metálica que consta de 5 montantes verticales (pies derechos), hechos con perfiles de acero galvanizado tipo C de 38x38x7x0.5 mm de espesor, distanciados entre ejes cada 0.6 m aproximadamente y de 2 soleras (inferior y superior) de 40x20x0.5 mm…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 65
  },
  {
    "id": "f-asim-1-30-13",
    "code": "ASIM.1.30.13",
    "title": "ASIM: Tabique húmedo, Gyplac RH 15 mm, Sin lana, e=68 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.707",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 150,
    "description": "Estructura metálica que consta de 7 montantes verticales (pie derechos), hechos con perfiles de acero galvanizado tipo C de 38x38x6x0.5 mm de espesor, distanciados entre ejes cada 0.4 m aproximadamente y de 2 soleras (inferior y superior) de 39x20x0.5 mm…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 68
  },
  {
    "id": "f-asim-1-30-14",
    "code": "ASIM.1.30.14",
    "title": "ASIM: Tabique Mixto, Gyplac ST 10 mm (int) + Aquaboard AQ 12.5 mm, e=83 mm (ext)",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.709",
    "laboratory": "IDIEM",
    "testDate": "06-07-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 150,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 60x38x8x0.85 mm de espesor, distanciados entre ejes cada 0.6 m y fijados a 2 soleras (inferior y superior) de 62x25x0.85 mm de espesor. En su cara expuesta se compone de una placa de yeso cartón Romeral…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_aq",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 83
  },
  {
    "id": "f-asim-1-30-15",
    "code": "ASIM.1.30.15",
    "title": "ASIM: Tabique Mixto, Gyplac RH 12.5 mm (int) + Aquaboard AQ 12.5 mm, e=85.5 mm (ext)",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.710",
    "laboratory": "IDIEM",
    "testDate": "06-07-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 150,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 60x38x8x0.85 mm de espesor, distanciados entre ejes cada 0.6 m y fijados a 2 soleras (inferior y superior) de 62x25x0.85 mm de espesor. En su cara expuesta se compone de una placa de yeso cartón Romeral…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_aq",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 85.5
  },
  {
    "id": "f-asim-1-60-01",
    "code": "ASIM.1.60.01",
    "title": "ASIM: Muro divisorio Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Romeral S.A.",
    "reportNumber": "1.130.306",
    "laboratory": "DICTUC",
    "testDate": "26-09-13",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 151,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 150 por 40 por 12 y 0,85 mm de espesor separados entre si cada 0,4 m, cuenta con soleras inferior y superior tipo U de 153 por 30 y 1,0 mm, En cada cara del panel:…",
    "coreType": "acero",
    "coreDepthMm": 150,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 60,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 180
  },
  {
    "id": "f-asim-1-60-02",
    "code": "ASIM.1.60.02",
    "title": "ASIM: Muro divisorio Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Romeral S.A.",
    "reportNumber": "1.130.307",
    "laboratory": "DICTUC",
    "testDate": "29-09-13",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 151,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 150 por 40 por 12 y 0,85 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 153 por 30 y 1,0 mm, En una cara del panel:…",
    "coreType": "acero",
    "coreDepthMm": 150,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 60,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 180
  },
  {
    "id": "f-asim-1-60-03",
    "code": "ASIM.1.60.03",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.229.880",
    "laboratory": "DICTUC",
    "testDate": "12-12-14",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 151,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x6 mm y de 0,85 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, En una cara del panel se…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 35,
    "totalThicknessMm": 120
  },
  {
    "id": "f-asim-1-60-04",
    "code": "ASIM.1.60.04",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.237.527",
    "laboratory": "DICTUC",
    "testDate": "13-01-15",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 152,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x6 mm y de 0,85 mm de espesor separados entre sí cada 0,6 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, En una cara del panel se…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 120
  },
  {
    "id": "f-asim-1-60-05",
    "code": "ASIM.1.60.05",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.237.528",
    "laboratory": "DICTUC",
    "testDate": "13-01-15",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 152,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x12 mm y de 0,85 mm fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½” separados entre sí cada 0,4 m, cuenta con soleras inferior y superior…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "weather_defence",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 117.5
  },
  {
    "id": "f-asim-1-60-06",
    "code": "ASIM.1.60.06",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.237.530",
    "laboratory": "DICTUC",
    "testDate": "13-01-15",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 152,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x12 mm y de 0,85 mm fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½” separados entre sí cada 0,6 m, cuenta con soleras inferior y superior…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 120
  },
  {
    "id": "f-asim-1-60-07",
    "code": "ASIM.1.60.07",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.229.882",
    "laboratory": "DICTUC",
    "testDate": "12-12-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 153,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x6 mm y de 0,85 mm separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, su revestimiento en una cara es una…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 120
  },
  {
    "id": "f-asim-1-60-08",
    "code": "ASIM.1.60.08",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.247.921",
    "laboratory": "DICTUC",
    "testDate": "09-03-15",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 153,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 38x38x6 mm y de 0,5 mm fijados a soleras con tornillos cabeza de lenteja, punta fina #8 x ½”separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 68
  },
  {
    "id": "f-asim-1-60-10",
    "code": "ASIM.1.60.10",
    "title": "ASIM: Tabique Divisorio MD 01 B",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.376.974",
    "laboratory": "DICTUC",
    "testDate": "03-04-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 153,
    "description": "Estructura piezas de pino cepillado de 35x90mm distanciados a eje cada 0.2mt alternados. En ambas caras una plancha de Yeso cartón Gyplac ERH 15mm (exterior) y una plancha de OSB 11,1mm(Interior). Aislación de Lana de Vidrio Romeral de 50mm",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "trebolillo",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 142.2
  },
  {
    "id": "f-asim-1-60-11",
    "code": "ASIM.1.60.11",
    "title": "ASIM: Tabique Divisorio MD 02 A",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.376.974",
    "laboratory": "DICTUC",
    "testDate": "03-04-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 154,
    "description": "Estructura piezas de pino cepillado de 41x65mm distanciados a eje cada 0.2mt alternados. En ambas caras una plancha de Yeso cartón Gyplac ERH 15mm (exterior) y una plancha de OSB 11,1mm(Interior). Aislación de Lana de Vidrio Romeral de 50mm",
    "coreType": "madera",
    "coreDepthMm": 65,
    "studConfig": "trebolillo",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 117.2
  },
  {
    "id": "f-asim-1-60-12",
    "code": "ASIM.1.60.12",
    "title": "ASIM: Tabique Divisorio MD 02 B",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.376.974",
    "laboratory": "DICTUC",
    "testDate": "03-04-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 154,
    "description": "Estructura piezas de pino cepillado de 35x70mm distanciados a eje cada 0.2mt alternados. En ambas caras una plancha de Yeso cartón Gyplac ERH 15mm (exterior) y una plancha de OSB 11,1mm(Interior). Aislación de Lana de Vidrio Romeral de 50mm",
    "coreType": "madera",
    "coreDepthMm": 70,
    "studConfig": "trebolillo",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 122.2
  },
  {
    "id": "f-asim-1-60-13",
    "code": "ASIM.1.60.13",
    "title": "ASIM: Tabique Perimetral MP 01 A",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.376.974",
    "laboratory": "DICTUC",
    "testDate": "03-04-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 154,
    "description": "Estructura piezas de pino cepillado de 41x114mm distanciados a eje cada 0.4mt. Revestimiento hacia el interior de la vivienda con plancha de Yeso cartón Gyplac ERH 15mm, hacia el exterior plancha de OSB 11,1mm. Aislación de Lana de Vidrio Romeral de 80mm",
    "coreType": "madera",
    "coreDepthMm": 114,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 140.1
  },
  {
    "id": "f-asim-1-60-14",
    "code": "ASIM.1.60.14",
    "title": "ASIM: Tabique Perimetral MP 02 A",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.376.974",
    "laboratory": "DICTUC",
    "testDate": "03-04-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 154,
    "description": "Estructura piezas de pino cepillado de 41x90mm distanciados a eje cada 0.4mt. Revestimiento hacia el interior de la vivienda con plancha de Yeso cartón Gyplac ERH 15mm, hacia el exterior plancha de OSB 11,1mm. Aislación de Lana de Vidrio Romeral de 80mm",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 116.1
  },
  {
    "id": "f-asim-1-60-15",
    "code": "ASIM.1.60.15",
    "title": "ASIM: Tabique Perimetral MP 02 B",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.376.974",
    "laboratory": "DICTUC",
    "testDate": "03-04-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 155,
    "description": "Estructura piezas de pino cepillado de 35x90mm distanciados a eje cada 0.4mt. Revestimiento hacia el interior de la vivienda con plancha de Yeso cartón Gyplac ERH 15mm, hacia el exterior plancha de OSB 11,1mm. Aislación de Lana de Vidrio Romeral de 80mm",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 116.1
  },
  {
    "id": "f-asim-1-60-16",
    "code": "ASIM.1.60.16",
    "title": "ASIM: Tabique Divisorio MD 01 C",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.407.782",
    "laboratory": "DICTUC",
    "testDate": "09-05-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 155,
    "description": "Estructura perimetral (incluye soleras) de piezas de madera de pino radiata cepillado de escuadría 33x111mm con pies derechos de piezas de madera de pino radiata cepillado de escuadría de 33x94mm distanciados a eje cada 0.2mt dispuestos de manera alternada…",
    "coreType": "madera",
    "coreDepthMm": 94,
    "studConfig": "trebolillo",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 146.2
  },
  {
    "id": "f-asim-1-60-17",
    "code": "ASIM.1.60.17",
    "title": "ASIM: Tabique Divisorio MD 02 C",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.407.781",
    "laboratory": "DICTUC",
    "testDate": "09-05-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 155,
    "description": "Estructura perimetral (incluye soleras) de piezas de madera de pino radiata cepillado de escuadría 33x94mm con pies derechos de piezas de madera de pino radiata cepillado de escuadría de 33x61mm distanciados a eje cada 0.2mt dispuestos de manera alternada…",
    "coreType": "madera",
    "coreDepthMm": 61,
    "studConfig": "trebolillo",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 113.2
  },
  {
    "id": "f-asim-1-60-18",
    "code": "ASIM.1.60.18",
    "title": "ASIM: Tabique Perimetral MP 01 B",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.407.785",
    "laboratory": "DICTUC",
    "testDate": "09-05-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 156,
    "description": "Estructura de soleras superior e inferior de piezas de madera de pino radiata cepillado de escuadría 35x124mm con pies derechos de piezas de madera de pino radiata cepillado de escuadría de 35x124mm distanciados a eje cada 0.4mt fijados a soleras con clavo…",
    "coreType": "madera",
    "coreDepthMm": 124,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.1
  },
  {
    "id": "f-asim-1-60-19",
    "code": "ASIM.1.60.19",
    "title": "ASIM: Tabique Perimetral MP 01 C",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.407.784",
    "laboratory": "DICTUC",
    "testDate": "09-05-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 156,
    "description": "Estructura de soleras superior e inferior de piezas de madera de pino radiata cepillado de escuadría 33x111mm con pies derechos de piezas de madera de pino radiata cepillado de escuadría de 33x111mm distanciados a eje cada 0.4mt fijados a soleras con clavo…",
    "coreType": "madera",
    "coreDepthMm": 111,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 137.1
  },
  {
    "id": "f-asim-1-60-20",
    "code": "ASIM.1.60.20",
    "title": "ASIM: Tabique Perimetral MP 02 C",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.407.783",
    "laboratory": "DICTUC",
    "testDate": "09-05-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 156,
    "description": "Estructura de soleras superior e inferior de piezas de madera de pino radiata cepillado de escuadría 33x94mm con pies derechos de piezas de madera de pino radiata cepillado de escuadría de 33x94mm distanciados a eje cada 0.4mt fijados a soleras con clavos…",
    "coreType": "madera",
    "coreDepthMm": 94,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 120.1
  },
  {
    "id": "f-asim-1-60-21",
    "code": "ASIM.1.60.21",
    "title": "ASIM: Muro Perimetral 41x41 mm – Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm, Placa OSB de 11,1 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.078",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 157,
    "description": "Estructura de pies derechos y soleras de madera de pino radiata cepillado de escuadría de 41 x 114 mm distanciados cada 40 cms a eje y fijados a soleras con clavos de 4”. En su cara expuesta al fuego está compuesto por plancha de yeso cartón tipo ERH o…",
    "coreType": "madera",
    "coreDepthMm": 114,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 140.1
  },
  {
    "id": "f-asim-1-60-22",
    "code": "ASIM.1.60.22",
    "title": "ASIM: Muro Perimetral 35x124 mm – Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm, Placa OSB de 11,1 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.079",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 157,
    "description": "Estructura de pies derechos y soleras de madera de pino radiata cepillado de escuadría de 35 x 124 mm distanciados cada 40 cms a eje y fijados a soleras con clavos de 4”. En su cara expuesta al fuego está compuesto por plancha de yeso cartón tipo ERH o…",
    "coreType": "madera",
    "coreDepthMm": 124,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.1
  },
  {
    "id": "f-asim-1-60-23",
    "code": "ASIM.1.60.23",
    "title": "ASIM: Muro Perimetral 33x111 mm – Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm, Placa OSB de 11,1 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.080",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 157,
    "description": "Estructura de pies derechos y soleras de madera de pino radiata cepillado de escuadría de 33 x 111 mm distanciados cada 40 cms a eje y fijados a soleras con clavos de 4”. En su cara expuesta al fuego está compuesto por plancha de yeso cartón tipo ERH o…",
    "coreType": "madera",
    "coreDepthMm": 111,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 137.1
  },
  {
    "id": "f-asim-1-60-24",
    "code": "ASIM.1.60.24",
    "title": "ASIM: Muro Perimetral 41x90 mm – Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm, Placa OSB de 11,1 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.081",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 158,
    "description": "Estructura de pies derechos y soleras de madera de pino radiata cepillado de escuadría de 41 x 90 mm distanciados cada 40 cms a eje y fijados a soleras con clavos de 4”. En su cara expuesta al fuego está compuesto por plancha de yeso cartón tipo ERH o bien…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 116.1
  },
  {
    "id": "f-asim-1-60-25",
    "code": "ASIM.1.60.25",
    "title": "ASIM: Muro Perimetral 35x90 mm – Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm, Placa OSB de 11,1 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.082",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 158,
    "description": "Estructura de pies derechos y soleras de madera de pino radiata cepillado de escuadría de 35 x 90 mm distanciados cada 40 cms a eje y fijados a soleras con clavos de 4”. En su cara expuesta al fuego está compuesto por plancha de yeso cartón tipo ERH o bien…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 116.1
  },
  {
    "id": "f-asim-1-60-26",
    "code": "ASIM.1.60.26",
    "title": "ASIM: Muro Perimetral 33x94 mm – Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm, Placa OSB de 11,1 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.083",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 158,
    "description": "Estructura de pies derechos y soleras de madera de pino radiata cepillado de escuadría de 33 x 94 mm distanciados cada 40 cms a eje y fijados a soleras con clavos de 4”. En su cara expuesta al fuego está compuesto por plancha de yeso cartón tipo ERH o bien…",
    "coreType": "madera",
    "coreDepthMm": 94,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 120.1
  },
  {
    "id": "f-asim-1-60-28",
    "code": "ASIM.1.60.28",
    "title": "ASIM: Muro Divisorio 35 x 94 mm – Placa OSB de 11,1 mm, Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.110",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 159,
    "description": "Estructura perimetral (incluye soleras) de piezas de madera de pino radiata cepillado de escuadría de 33 x 111, pies derechos de piezas de madera de pino radiata cepillado de escuadría de 35 x 94 mm distanciados cada 20 cms a eje dispuestas de manera…",
    "coreType": "madera",
    "coreDepthMm": 94,
    "studConfig": "trebolillo",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 120.1
  },
  {
    "id": "f-asim-1-60-29",
    "code": "ASIM.1.60.29",
    "title": "ASIM: Muro Divisorio 41x65 mm – Placa OSB de 11,1 mm, Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.111",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 159,
    "description": "Estructura perimetral (incluye soleras) de piezas de madera de pino radiata cepillado de escuadría de 41 x 90, pies derechos de piezas de madera de pino radiata cepillado de escuadría de 41 x 65 mm distanciados cada 20 cms a eje dispuestas de manera…",
    "coreType": "madera",
    "coreDepthMm": 65,
    "studConfig": "trebolillo",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 91.1
  },
  {
    "id": "f-asim-1-60-31",
    "code": "ASIM.1.60.31",
    "title": "ASIM: Muro Divisorio 33x61 mm – Placa OSB de 11,1 mm, Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.042",
    "laboratory": "DICTUC",
    "testDate": "23-08-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 160,
    "description": "Estructura perimetral (incluye soleras) de piezas de madera de pino radiata cepillado de escuadría de 33 x 94, pies derechos de piezas de madera de pino radiata cepillado de escuadría de 35 x 61 mm distanciados cada 20 cms a eje dispuestas de manera…",
    "coreType": "madera",
    "coreDepthMm": 61,
    "studConfig": "trebolillo",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 87.1
  },
  {
    "id": "f-asim-1-60-32",
    "code": "ASIM.1.60.32",
    "title": "ASIM: Tabique Interior con placa de yeso cartón Knauf ST de 10 mm, placa de yeso cartón Knauf RH 12,5 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.448.532",
    "laboratory": "DICTUC",
    "testDate": "07-12-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 160,
    "description": "Estructura de montantes con perfiles de acero galvanizado tipo C de 38x38x5x0.5 mm, separados a eje cada 40 cms apróx. con soleras de acero galvanizado tipo U de 39x20x0.5 mm ubicadas en la parte inferior y superior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      },
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 73
  },
  {
    "id": "f-asim-1-60-33",
    "code": "ASIM.1.60.33",
    "title": "ASIM: Muro Divisorio 35 x 90 mm – Placa OSB de 11,1 mm, Placa de yeso cartón Gyplac tipo ERH o ER de 15 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "divisorio",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.109",
    "laboratory": "DICTUC",
    "testDate": "25-04-2018",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 161,
    "description": "Estructura perimetral (incluye soleras) de piezas de madera de pino radiata cepillado de escuadría de 35 x 124, pies derechos de piezas de madera de pino radiata cepillado de escuadría de 35 x 90 mm distanciados cada 20 cms a eje dispuestas de manera…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "trebolillo",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 116.1
  },
  {
    "id": "f-asim-1-60-34",
    "code": "ASIM.1.60.34",
    "title": "ASIM: Tabique interior con placa de yeso cartón Knauf RH de 12,5 mm + placa de cemento Aquapanel Indoor de 12,5 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.525.966",
    "laboratory": "DICTUC",
    "testDate": "29-07-2019",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 161,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms. Soleras de perfil de acero galvanizado tipo U de 39x20x0.5 mm de espesor fijados con tornillos autoperforantes cabeza de lenteja #8 x…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 75.5
  },
  {
    "id": "f-asim-1-60-35",
    "code": "ASIM.1.60.35",
    "title": "ASIM: Tabique interior con placas de cemento Aquapanel Indoor de 12,5 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.540.274",
    "laboratory": "DICTUC",
    "testDate": "26-03-2020",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 161,
    "description": "Estructura conformada por montantes de perfiles de acero galvanizado tipo U de 90x38x12x0.8 mm, separados a eje cada 40 cms. Soleras de perfil de acero galvanizado tipo C de 92x38x12x0.85 mm de espesor. En su cara expuesta al fuego se conforma por una…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 115
  },
  {
    "id": "f-asim-1-60-36",
    "code": "ASIM.1.60.36",
    "title": "ASIM: Tabique Interior con placa de yeso cartón Knauf ST de 12,5 mm + placa de yeso cartón Knauf ST 10 mm + Placa de yeso cartón Knauf RH 12,5 mm e=73 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.553.541",
    "laboratory": "DICTUC",
    "testDate": "29-03-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 162,
    "description": "Estructura de montantes con perfiles de acero galvanizado tipo C de 38x38x5x0.5 mm, separados a eje cada 40 cms apróx. con soleras de acero galvanizado tipo U de 39x20x0.5 mm ubicadas en la parte inferior y superior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 73
  },
  {
    "id": "f-asim-1-60-37",
    "code": "ASIM.1.60.37",
    "title": "ASIM: Tabique interior con placa yeso cartón ST Knauf ST de 10 mm + placa yeso cartón Knauf RH 15 mm, placa yeso cartón Knauf ST 15 mm e=78 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.553.540",
    "laboratory": "DICTUC",
    "testDate": "29-03-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 162,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox. Soleras de acero galvanizado tipo U de 39x20x0.5 mm de espesor, ubicadas en la parte inferior y superior del tabique. En su…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 78
  },
  {
    "id": "f-asim-1-60-38",
    "code": "ASIM.1.60.38",
    "title": "ASIM: Tabique interior con placa yeso cartón ST Knauf ST de 10 mm + placa yeso cartón Knauf RH 15 mm e=78 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.553.544",
    "laboratory": "DICTUC",
    "testDate": "29-03-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 162,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox. Soleras de acero galvanizado tipo U de 39x20x0.5 mm de espesor, ubicadas en la parte inferior y superior del tabique. En su…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 78
  },
  {
    "id": "f-asim-1-60-39",
    "code": "ASIM.1.60.39",
    "title": "ASIM: KOVERLANA L-804 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 80 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.565.981",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 163,
    "description": "La unión de paneles es del tipo machihembrado, sellado con masilla refractaria “Ceys® 1500°C”. La fijación de juntas en la cara no expuesta es con tornillos autoperforantes cabeza hexagonal y golilla de goma de #8 x 5/8 ” cada 0,3 [m]. en cara expuesta…",
    "coreType": "panel_sip",
    "coreDepthMm": 80,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 81
  },
  {
    "id": "f-asim-1-60-40",
    "code": "ASIM.1.60.40",
    "title": "ASIM: KOVERLANA L-806 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 80 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.569.407",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 163,
    "description": "Unión de paneles del tipo machiembrado, sellado con masilla refractaria Ceys 1500 °C. En su cara expuesta al fuego (Chapa N°2) está conformada por una plancha micro-nervada de acero Zincalum de 0.5 mm de espesor, pre pintada, pegada al núcleo con adhesivo…",
    "coreType": "panel_sip",
    "coreDepthMm": 80,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 81
  },
  {
    "id": "f-asim-1-60-41",
    "code": "ASIM.1.60.41",
    "title": "ASIM: Panel ISOLANA 80 mm – Lana de roca densidad 100 kg/m3",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.573.022",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 163,
    "description": "La unión de paneles es del tipo machihembrado, sellado con masilla refractaria “Ceys® 1500°C”. En su Cara expuesta al fuego (Chapa N°1) se compone de Plancha micro-nervada de acero Zincalum® de 0,5 [mm] de espesor, pre-pintada, pegada al núcleo con…",
    "coreType": "panel_sip",
    "coreDepthMm": 80,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 81
  },
  {
    "id": "f-asim-1-60-42",
    "code": "ASIM.1.60.42",
    "title": "ASIM: Tabique Perimetral con placa Knauf Impact de 15 mm + placa de cemento Aquapanel Outdoor de 12,5 mm e=87,5 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.561.341",
    "laboratory": "DICTUC",
    "testDate": "19-10-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 164,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x8x0.85 mm de espesor, separados a eje cada 40 cms aprox. y fijados a soleras con tornillos cabeza de lenteja de #8 x ½”. En su cara expuesta al fuego se conforma por una plancha de…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 87.5
  },
  {
    "id": "f-asim-1-60-43",
    "code": "ASIM.1.60.43",
    "title": "ASIM: Tabique interior con placa Knauf ST de 15 mm + placa de yeso cartón Knauf ST de 10 mm, placa yeso cartón Knauf ST 15 mm e=102 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.039",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 164,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 102
  },
  {
    "id": "f-asim-1-60-44",
    "code": "ASIM.1.60.44",
    "title": "ASIM: Tabique interior con placa Knauf ST de 12,5 mm + placa de yeso cartón Knauf ST de 10 mm, placa yeso cartón Knauf ST 12,5 mm e=102 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.040",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 164,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 102
  },
  {
    "id": "f-asim-1-60-45",
    "code": "ASIM.1.60.45",
    "title": "ASIM: Tabique interior con placa Knauf RH de 15 mm + placa de yeso cartón Knauf ST de 10 mm, placa yeso cartón Knauf RH 15 mm e=97 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.043",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 165,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 97
  },
  {
    "id": "f-asim-1-60-46",
    "code": "ASIM.1.60.46",
    "title": "ASIM: Tabique interior con placa Knauf ST de 12,5 mm + placa de yeso cartón Knauf ST de 10 mm, placa yeso cartón Knauf RH 12,5 mm e=97 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.044",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 165,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 97
  },
  {
    "id": "f-asim-1-60-47",
    "code": "ASIM.1.60.47",
    "title": "ASIM: Tabique interior con placa Knauf RH de 15 mm + placa de yeso cartón Knauf ST de 10 mm, placa yeso cartón Knauf ST 15 mm + placa yeso cartón Knauf ST 10 mm e=112 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.046",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 165,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 112
  },
  {
    "id": "f-asim-1-60-48",
    "code": "ASIM.1.60.48",
    "title": "ASIM: Tabique interior con placa Knauf ST de 15 mm + placa de yeso cartón Knauf ST de 10 mm, placa yeso cartón Knauf ST 15 mm + placa yeso cartón Knauf ST 10 mm e=112 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.047",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 166,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 112
  },
  {
    "id": "f-asim-1-60-49",
    "code": "ASIM.1.60.49",
    "title": "ASIM: Tabique interior con placa Knauf Diamant 15 mm e=69 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.049",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 166,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 38x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 39x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 69
  },
  {
    "id": "f-asim-1-60-50",
    "code": "ASIM.1.60.50",
    "title": "ASIM: Tabique interior con placa Knauf Diamant 15 mm e=92 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.051",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 166,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x39x0.5 mm de espesor, separados a eje cada 40 cms aprox., soleras de acero galvanizado tipo U de 62x20x0.5 mm ubicadas en la parte superior e inferior del tabique. En su cara expuesta al…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 92
  },
  {
    "id": "f-asim-1-60-51",
    "code": "ASIM.1.60.51",
    "title": "ASIM: Tabique interior con placa Knauf RH de 15 mm + placa de yeso cartón Knauf ST de 10 mm + placa yeso cartón Knauf RH 15 mm sin estructura e=42 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.052",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 167,
    "description": "Sin estructura. En su cara expuesta y no expuesta al fuego se conforma por una plancha de yeso cartón Knauf RH de 15 mm de espesor + plancha de yeso cartón Knauf ST de 10 mm de espesor + plancha de yeso cartón Knauf RH de 15 mm de espesor, traslapadas y…",
    "coreType": "sin_nucleo",
    "coreDepthMm": 0,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 42
  },
  {
    "id": "f-asim-1-60-52",
    "code": "ASIM.1.60.52",
    "title": "ASIM: Tabique interior con placa Knauf Impact de 15 mm e=92 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.056",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 167,
    "description": "Estructura conformada por montantes de acero galvanizado tipo C de 60x38x5x0.5 mm de espesor, separados a eje cada 40 cms aprox., fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x 1 ½”. soleras de acero galvanizado tipo U de 39x20x0.5…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_impact",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 92
  },
  {
    "id": "f-asim-1-60-53",
    "code": "ASIM.1.60.53",
    "title": "ASIM: Tabique interior shaft, con dos placas Knauf RH de 15 mm + una placa Knauf ST de 10 mm e=102 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.532.130",
    "laboratory": "DICTUC",
    "testDate": "18-11-2019",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 167,
    "description": "Estructura de montantes con perfiles de acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms con soleras de acero galvanizado tipo U de 92x30x0.5 mm ubicadas en la parte inferior y superior del tabique , estructura fijada con tornillos…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 102
  },
  {
    "id": "f-asim-1-60-54",
    "code": "ASIM.1.60.54",
    "title": "ASIM: Tabique interior shaft, con dos placas Knauf RH de 15 mm + una placa Knauf ST de 10 mm e=102 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.041",
    "laboratory": "DICTUC",
    "testDate": "16-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 168,
    "description": "Estructura de montantes con perfiles de acero galvanizado tipo C de 60x38x0.5 mm, separados a eje cada 40 cms con soleras de acero galvanizado tipo U de 61x20x0.5 mm ubicadas en la parte inferior y superior del tabique. En su cara expuesta al fuego se…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 102
  },
  {
    "id": "f-asim-1-60-55",
    "code": "ASIM.1.60.55",
    "title": "ASIM: Tabique Interior, Gyplac ST 10 mm (int) + Gyplac RH 12.5 mm (ext), e=73 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.708",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 168,
    "description": "Estructura metálica que consta de 7 montantes verticales(pie-derechos) hechos con perfiles de acero galvanizado tipo C de 38x38x6x0.5 mm de espesor, distanciados entre ejes cada 0.4 m aproximadamente y de 2 soleras (inferior y superior) de 39x20x0.5 mm de…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      },
      {
        "type": "yc_rh",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 73
  },
  {
    "id": "f-asim-1-60-56",
    "code": "ASIM.1.60.56",
    "title": "ASIM: Tabique Mixto, Gyplac ER 15 mm (int) + Aquaboard AQ 12.5 mm (ext), e=85.5 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "interior",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.711",
    "laboratory": "IDIEM",
    "testDate": "06-07-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 168,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 60x38x8x0.85 mm de espesor, distanciados entre ejes cada 0.4 m y fijados a 2 soleras (inferior y superior) de acero galvanizado tipo U de 62x25x0.85 mm de espesor. En su cara expuesta se compone de una…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_aq",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 60,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 85.5
  },
  {
    "id": "f-asim-1-90-01",
    "code": "ASIM.1.90.01",
    "title": "ASIM: Muro de Hormigón liviano “Crupe Protect”",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "interior",
    "institution": "ANB Chile SpA.",
    "reportNumber": "956.261",
    "laboratory": "IDIEM",
    "testDate": "29-01-15",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 169,
    "description": "La estructura es de perfiles de acero galvanizado con montantes perfil tipo “C” de 75 mm de ancho y 0,95 mm de espesor, distanciados cada 0,6 m, su terminación por ambas caras de mortero “Finish” de 25 mm de espesor, cuenta con malla de acero galvanizado…",
    "coreType": "acero",
    "coreDepthMm": 150,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "estuco",
        "thicknessMm": 25
      }
    ],
    "faceB": [
      {
        "type": "estuco",
        "thicknessMm": 25
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 200
  },
  {
    "id": "f-asim-1-90-02",
    "code": "ASIM.1.90.02",
    "title": "ASIM: Tabique Perimetral ZH 1 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Volcán® RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 169,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4 ” , con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.2
  },
  {
    "id": "f-asim-1-90-03",
    "code": "ASIM.1.90.03",
    "title": "ASIM: Tabique Perimetral ZH 2 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 169,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.2
  },
  {
    "id": "f-asim-1-90-04",
    "code": "ASIM.1.90.04",
    "title": "ASIM: Tabique Perimetral ZH 3 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 170,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.2
  },
  {
    "id": "f-asim-1-90-05",
    "code": "ASIM.1.90.05",
    "title": "ASIM: Tabique Perimetral ZH 4 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Volcán RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 170,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.2
  },
  {
    "id": "f-asim-1-90-06",
    "code": "ASIM.1.90.06",
    "title": "ASIM: Tabique Perimetral ZH 5 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 170,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.2
  },
  {
    "id": "f-asim-1-90-07",
    "code": "ASIM.1.90.07",
    "title": "ASIM: Tabique Perimetral ZH 6 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 171,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 150.2
  },
  {
    "id": "f-asim-1-90-08",
    "code": "ASIM.1.90.08",
    "title": "ASIM: Tabique Perimetral ZH 7 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Volcán RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 171,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 350.2
  },
  {
    "id": "f-asim-1-90-09",
    "code": "ASIM.1.90.09",
    "title": "ASIM: Tabique Perimetral ZH 8 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 171,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 350.2
  },
  {
    "id": "f-asim-1-90-10",
    "code": "ASIM.1.90.10",
    "title": "ASIM: Tabique Perimetral ZH 9 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 172,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 350.2
  },
  {
    "id": "f-asim-1-90-11",
    "code": "ASIM.1.90.11",
    "title": "ASIM: Tabique Perimetral ZH 10 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Volcán RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 172,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 350.2
  },
  {
    "id": "f-asim-1-90-12",
    "code": "ASIM.1.90.12",
    "title": "ASIM: Tabique Perimetral ZH 11 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 172,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 350.2
  },
  {
    "id": "f-asim-1-90-13",
    "code": "ASIM.1.90.13",
    "title": "ASIM: Tabique Perimetral ZH 12 – Placa OSB de 11,1 mm más más Doble plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-1",
    "laboratory": "IDIEM",
    "testDate": "24-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 173,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 350.2
  },
  {
    "id": "f-asim-1-120-01",
    "code": "ASIM.1.120.01",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.229.881",
    "laboratory": "DICTUC",
    "testDate": "12-12-14",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 174,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x6 mm y de 0,85 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, En una cara del panel se…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 35,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-1-120-02",
    "code": "ASIM.1.120.02",
    "title": "ASIM: Muro divisorio Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "Romeral S.A.",
    "reportNumber": "1.184.386",
    "laboratory": "DICTUC",
    "testDate": "29-04-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 174,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 60 por 38 por 6 y 0,5 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo C de 61 por 20 y 0,5 mm, En cada cara del panel se colocan…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-1-120-03",
    "code": "ASIM.1.120.03",
    "title": "ASIM: Muro divisorio Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "Romeral S.A.",
    "reportNumber": "1.217.090",
    "laboratory": "DICTUC",
    "testDate": "30-09-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 174,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 150x40x12 x 0,85 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 153x30x1 mm, En cada cara del panel se colocan 2 placas de…",
    "coreType": "acero",
    "coreDepthMm": 150,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 200
  },
  {
    "id": "f-asim-1-120-04",
    "code": "ASIM.1.120.04",
    "title": "ASIM: Muro divisorio Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "Romeral S.A.",
    "reportNumber": "1.221.729",
    "laboratory": "DICTUC",
    "testDate": "24-10-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 175,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x12mm y de 0,85 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm, En una cara se colocó 2 placas…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-1-120-05",
    "code": "ASIM.1.120.05",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.221.731",
    "laboratory": "DICTUC",
    "testDate": "24-10-14",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 175,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 60x38x8 mm y de 0,85 mm de espesor separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 62x25x0,85 mm de espesor, En una cara del panel se…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_er",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_erh",
        "thicknessMm": 15
      },
      {
        "type": "yc_erh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 60,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 120
  },
  {
    "id": "f-asim-1-120-06",
    "code": "ASIM.1.120.06",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "1.237.529",
    "laboratory": "DICTUC",
    "testDate": "06-01-15",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 175,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x12 mm y de 0,85 mm fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½” separados entre sí cada 0,6 m, cuenta con soleras inferior y superior…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_er",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 180
  },
  {
    "id": "f-asim-1-120-07",
    "code": "ASIM.1.120.07",
    "title": "ASIM: Muro estructural Romeral",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "estructural",
    "institution": "Romeral S.A.",
    "reportNumber": "925.583",
    "laboratory": "DICTUC",
    "testDate": "23-12-10",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 176,
    "description": "Tipo de estructura de perfiles de acero galvanizado, donde sus montantes son Tipo C de 90x38x12 mm y de 0,85 mm separados entre sí cada 0,4 m, cuenta con soleras inferior y superior tipo U de 92x30x0,85 mm de espesor, su revestimiento es con 2 planchas de…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 140
  },
  {
    "id": "f-asim-1-120-08",
    "code": "ASIM.1.120.08",
    "title": "ASIM: Tabique Perimetral con doble placa de yeso cartón Knauf RF de 15 mm + placa de cemento Aquapanel Outdoor de 12,5 mm e=132,5mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.191.719",
    "laboratory": "DICTUC",
    "testDate": "07-04-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 176,
    "description": "Estructura conformada por perfiles de acero galvanizado tipo C de 90x40x0.85 mm, soleras de acero galvanizado tipo U de 90x50x0.85 mm. En su cara expuesta al fuego se conforma por 2 placas de yeso cartón RF Knauf de 15 mm de espesor con fijaciones de 25 y…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 132.5
  },
  {
    "id": "f-asim-1-120-09",
    "code": "ASIM.1.120.09",
    "title": "ASIM: Tabique Perimetral con doble placa de yeso cartón Knauf RF de 15 mm + doble placa de cemento Aquapanel Outdoor de 12,5 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.434.916",
    "laboratory": "DICTUC",
    "testDate": "02-10-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 176,
    "description": "Estructura conformada por perfiles de acero galvanizado de 60x38x6x0.85 mm separados entre ejes a 40 cms uno del otro, soleras de acero galvanizado tipo U de 62x25x0.85 mm. En su cara expuesta al fuego se conforma por 2 placas de yeso cartón RF Knauf de 15…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 115
  },
  {
    "id": "f-asim-1-120-10",
    "code": "ASIM.1.120.10",
    "title": "ASIM: Tabique Interior con doble placa de yeso cartón Knauf ST de 15 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.524.999",
    "laboratory": "DICTUC",
    "testDate": "09-07-2019",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 177,
    "description": "Estructura conformada por perfiles de acero galvanizado de 90x38x8x0.85 mm separados entre ejes a 40 cms uno del otro fojados a soleras con tornillos cabeza de lenteja puta broca de #8 x ½” y soleras de acero galvanizado tipo U de 62x25x0.85 mm. En su cara…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 15
      },
      {
        "type": "yc_st",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-1-120-11",
    "code": "ASIM.1.120.11",
    "title": "ASIM: Tabique Interior con doble placa de cemento Aquapanel Indoor de 12,5 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.527.472",
    "laboratory": "DICTUC",
    "testDate": "21-08-2019",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 177,
    "description": "Estructura conformada por perfiles de acero galvanizado de 60x38x16x0.5 mm y 2.4 mts de altura, separados entre ejes a 40 cms , fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½”, soleras superior e inferior de acero galvanizado tipo…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_in",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 110
  },
  {
    "id": "f-asim-1-120-12",
    "code": "ASIM.1.120.12",
    "title": "ASIM: Tabique Perimetral con doble placa de yeso cartón Knauf RF de 15 mm + doble placa de cemento Aquapanel Outdoor de 12,5 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.527.843",
    "laboratory": "DICTUC",
    "testDate": "27-08-2019",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 177,
    "description": "Estructura conformada por perfiles de acero galvanizado de 90x50x0.85 mm separados entre ejes a 60 cms uno del otro, soleras de acero galvanizado tipo U de 90x40x0.85 mm. En su cara expuesta al fuego se conforma por 2 placas de yeso cartón RF Knauf de 15…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 145
  },
  {
    "id": "f-asim-1-120-13",
    "code": "ASIM.1.120.13",
    "title": "ASIM: Tabique Perimetral ZH 1 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Volcán® RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 178,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 165.2
  },
  {
    "id": "f-asim-1-120-14",
    "code": "ASIM.1.120.14",
    "title": "ASIM: Tabique Perimetral ZH 2 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 178,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 165.2
  },
  {
    "id": "f-asim-1-120-15",
    "code": "ASIM.1.120.15",
    "title": "ASIM: Tabique Perimetral ZH 3 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 178,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 165.2
  },
  {
    "id": "f-asim-1-120-16",
    "code": "ASIM.1.120.16",
    "title": "ASIM: Tabique Perimetral ZH 4 – Placa OSB de 11,1 mm más triple plancha de yeso-cartón Volcán RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 179,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 165.2
  },
  {
    "id": "f-asim-1-120-17",
    "code": "ASIM.1.120.17",
    "title": "ASIM: Tabique Perimetral ZH 5 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 179,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 165.2
  },
  {
    "id": "f-asim-1-120-18",
    "code": "ASIM.1.120.18",
    "title": "ASIM: Tabique Perimetral ZH 6 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 179,
    "description": "Estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 30 cms a eje. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 165.2
  },
  {
    "id": "f-asim-1-120-19",
    "code": "ASIM.1.120.19",
    "title": "ASIM: Tabique Perimetral ZH 7 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Volcán RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 180,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 40 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 365.2
  },
  {
    "id": "f-asim-1-120-20",
    "code": "ASIM.1.120.20",
    "title": "ASIM: Tabique Perimetral ZH 8 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 180,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 40 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 365.2
  },
  {
    "id": "f-asim-1-120-21",
    "code": "ASIM.1.120.21",
    "title": "ASIM: Tabique Perimetral ZH 9 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 180,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 40 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 365.2
  },
  {
    "id": "f-asim-1-120-22",
    "code": "ASIM.1.120.22",
    "title": "ASIM: Tabique Perimetral ZH 10 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Volcán RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 181,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 30 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 365.2
  },
  {
    "id": "f-asim-1-120-23",
    "code": "ASIM.1.120.23",
    "title": "ASIM: Tabique Perimetral ZH 11 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Gyplac RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 181,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 30 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 365.2
  },
  {
    "id": "f-asim-1-120-24",
    "code": "ASIM.1.120.24",
    "title": "ASIM: Tabique Perimetral ZH 12 – Placa OSB de 11,1 mm más triple plancha de yeso- cartón Knauf RH” de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 181,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 6”, con pies derechos distanciados cada 30 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "doble",
    "spacingCm": 30,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 365.2
  },
  {
    "id": "f-asim-1-120-25",
    "code": "ASIM.1.120.25",
    "title": "ASIM: Tabique Perimetral ZS 13 – Placa OSB de 11,1 mm más triple plancha de yeso-cartón Volcán RF de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 182,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 60 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 265.2
  },
  {
    "id": "f-asim-1-120-26",
    "code": "ASIM.1.120.26",
    "title": "ASIM: Tabique Perimetral ZS 14 – Placa OSB de 11,1 mm más triple plancha de yeso-cartón Volcán RF de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 182,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 265.2
  },
  {
    "id": "f-asim-1-120-27",
    "code": "ASIM.1.120.27",
    "title": "ASIM: Tabique Perimetral ZS 15 – Placa OSB de 11,1 mm más triple plancha de yeso-cartón Gyplac RF de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 182,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 265.2
  },
  {
    "id": "f-asim-1-120-28",
    "code": "ASIM.1.120.28",
    "title": "ASIM: Tabique Perimetral ZS 16 – Placa OSB de 11,1 mm más triple plancha de yeso-cartón Knauf RF de 15 [mm], Placa OSB de 11,1 [mm] más Placa de fibrocemento de 8 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.367.301-3",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 183,
    "description": "Doble estructura de soleras y pies derechos de piezas de madera de pino radiata cepillado de escuadría de 2 x 4”, con pies derechos distanciados cada 40 cms. En su cara expuesta al fuego está compuesto Placa OSB de 11,1 [mm] de espesor, traslapada y fijada…",
    "coreType": "madera",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "fc_permanit",
        "thicknessMm": 8
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 265.2
  },
  {
    "id": "f-asim-1-120-30",
    "code": "ASIM.1.120.30",
    "title": "ASIM: Tabique Divisorio Zig – Zag 2 Placas Gyplac RF",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "MINVU",
    "reportNumber": "1.367.301-2",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 183,
    "description": "Estructura de soleras de piezas de madera de pino radiata de escuadría de 2 x 6” y pies derechos de piezas de madera de pino radiata de escuadría 2 x 6” en Zig -Zag distanciados a eje a 20 cms. Revestimiento en su interior Placa OSB de 11,1 [mm] de…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "zigzag",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 292.2
  },
  {
    "id": "f-asim-1-120-31",
    "code": "ASIM.1.120.31",
    "title": "ASIM: Tabique Divisorio Zig – Zag 3 Placas Knauf RH RF",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "MINVU",
    "reportNumber": "1.367.301-2",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 184,
    "description": "Estructura de soleras de piezas de madera de pino radiata de escuadría de 2 x 6” y pies derechos de piezas de madera de pino radiata de escuadría 2 x 5” en Zig -Zag distanciados a eje a 20 cms. Revestimiento en su interior Placa OSB de 11,1 [mm] de…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "zigzag",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 292.2
  },
  {
    "id": "f-asim-1-120-32",
    "code": "ASIM.1.120.32",
    "title": "ASIM: Tabique Divisorio Zig – Zag 4 Placas Volcán RH RF",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "MINVU",
    "reportNumber": "1.367.301-2",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 184,
    "description": "Estructura de soleras de piezas de madera de pino radiata de escuadría de 2 x 6” y pies derechos de piezas de madera de pino radiata de escuadría 2 x 6” en Zig -Zag distanciados a eje a 20 cms. Revestimiento en su interior Placa OSB de 11,1 [mm] de…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "zigzag",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 292.2
  },
  {
    "id": "f-asim-1-120-33",
    "code": "ASIM.1.120.33",
    "title": "ASIM: Tabique Divisorio Zig – Zag 5 Placas Knauf RH",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "MINVU",
    "reportNumber": "1.367.301-2",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 184,
    "description": "Estructura de soleras de piezas de madera de pino radiata de escuadría de 2 x 6” y pies derechos de piezas de madera de pino radiata de escuadría 2 x 5” en Zig -Zag distanciados a eje a 20 cms. Revestimiento en su interior Placa OSB de 11,1 [mm] de…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "zigzag",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 292.2
  },
  {
    "id": "f-asim-1-120-34",
    "code": "ASIM.1.120.34",
    "title": "ASIM: Tabique Divisorio Zig – Zag 6 Placas Gyplac RH",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "divisorio",
    "institution": "MINVU",
    "reportNumber": "1.367.301-2",
    "laboratory": "IDIEM",
    "testDate": "23-09-2019",
    "validity": "Actualizar (Res Ex N°1.693 de 2024)",
    "pdfPage": 185,
    "description": "Estructura de soleras de piezas de madera de pino radiata de escuadría de 2 x 6” y pies derechos de piezas de madera de pino radiata de escuadría 2 x 6” en Zig -Zag distanciados a eje a 20 cms. Revestimiento en su interior Placa OSB de 11,1 [mm] de…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "zigzag",
    "spacingCm": 20,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 292.2
  },
  {
    "id": "f-asim-1-120-35",
    "code": "ASIM.1.120.35",
    "title": "ASIM: Tabique interior con doble placa Knauf RH de 15 mm, doble placa Knauf Impact de 15 mm e=150 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.561.866",
    "laboratory": "DICTUC",
    "testDate": "03-06-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 185,
    "description": "Estructura conformada por acero galvanizado tipo C de 90x38x12x0.85 mm de espesor, separados a eje cada 40 cms aprox., fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fuego se conforma por una doble placa de…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_impact",
        "thicknessMm": 15
      },
      {
        "type": "yc_impact",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-1-120-36",
    "code": "ASIM.1.120.36",
    "title": "ASIM: Tabique interior con doble placa Knauf RH de 15 mm e=150 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.561.867",
    "laboratory": "DICTUC",
    "testDate": "03-06-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 185,
    "description": "Estructura conformada por acero galvanizado tipo C de 90x38x12x0.85 mm de espesor, separados a eje cada 40 cms aprox., fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fuego se conforma por una doble placa de…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-1-120-38",
    "code": "ASIM.1.120.38",
    "title": "ASIM: Tabique interior con doble placa Knauf Impact de 15 mm, doble placa yeso cartón Knauf RH de 15mm e=250 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.561.870",
    "laboratory": "DICTUC",
    "testDate": "03-06-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 186,
    "description": "Doble estructura conformada por acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms, fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½”, ambas estructuras separadas por una cámara de aire de 10 mm de espesor. En…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact",
        "thicknessMm": 15
      },
      {
        "type": "yc_impact",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "doubleInsulation": true,
    "totalThicknessMm": 250
  },
  {
    "id": "f-asim-1-120-39",
    "code": "ASIM.1.120.39",
    "title": "ASIM: Tabique interior con doble placa Knauf RH de 15 mm e=250 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.561.871",
    "laboratory": "DICTUC",
    "testDate": "03-06-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 186,
    "description": "Doble estructura conformada por acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms, fijados a soleras con tornillos cabeza de lenteja punta broca de #8 x ½”, ambas estructuras separadas por una cámara de aire de 10 mm de espesor. En…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "doubleInsulation": true,
    "totalThicknessMm": 250
  },
  {
    "id": "f-asim-1-120-41",
    "code": "ASIM.1.120.41",
    "title": "ASIM: Tabique interior con doble placa Knauf RF de 15 mm e=210 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.561.874",
    "laboratory": "DICTUC",
    "testDate": "03-06-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 187,
    "description": "Doble estructura conformada por acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 60 cms, fijados a soleras con tornillos cabeza de lenteja punta broca de #8 y perfil de acero galvanizado tipo C de 60x38x6x0.5 separados a eje cada 60 cms,…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "doubleInsulation": true,
    "totalThicknessMm": 210
  },
  {
    "id": "f-asim-1-120-42",
    "code": "ASIM.1.120.42",
    "title": "ASIM: KOVERLANA L-804 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 100 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.565.982",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 187,
    "description": "La unión de paneles es del tipo machihembrado, sellado con masilla refractaria “Ceys® 1500°C”. La fijación de juntas en la cara no expuesta es con tornillos autoperforantes cabeza hexagonal y golilla de goma de #8 x 5/8” cada 0,3 [m]. en cara expuesta…",
    "coreType": "panel_sip",
    "coreDepthMm": 100,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 101
  },
  {
    "id": "f-asim-1-120-43",
    "code": "ASIM.1.120.43",
    "title": "ASIM: KOVERLANA L-806 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 100 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.569.408",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 188,
    "description": "Unión de paneles del tipo machiembrado, sellado con masilla refractaria Ceys 1500 °C. En su cara expuesta al fuego (Chapa N°2) está conformada por una plancha micro-nervada de acero Zincalum de 0.5 mm de espesor, pre pintada, pegada al núcleo con adhesivo…",
    "coreType": "panel_sip",
    "coreDepthMm": 100,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 101
  },
  {
    "id": "f-asim-1-120-44",
    "code": "ASIM.1.120.44",
    "title": "ASIM: Tabique interior con doble placa Knauf Impact de 12,5 mm e=250,8 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.038",
    "laboratory": "DICTUC",
    "testDate": "29-03-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 188,
    "description": "Doble estructura conformada por acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms. En su cara expuesta al fuego se conforma por una doble placa de yeso cartón Knauf Impact de 12,5 mm de espesor cada una dispuestas en ambas caras y f…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 250.8
  },
  {
    "id": "f-asim-1-120-45",
    "code": "ASIM.1.120.45",
    "title": "ASIM: Tabique interior con doble placa Knauf Impact de 12,5 mm e=89 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.048",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 188,
    "description": "Estructura conformada por acero galvanizado tipo C de 38x38x6x0.5 mm, separados a eje cada 40 cms y fijados a soleras de perfil de acero galvanizado tipo U de 39x20x0.5 mm con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fuego…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 89
  },
  {
    "id": "f-asim-1-120-46",
    "code": "ASIM.1.120.46",
    "title": "ASIM: Tabique interior con doble placa Knauf Diamant de 12,5 mm e=89 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.593.053",
    "laboratory": "DICTUC",
    "testDate": "29-06-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 189,
    "description": "Estructura conformada por acero galvanizado tipo C de 38x38x0.5 mm, separados a eje cada 40 cms, soleras de perfil de acero galvanizado tipo U de 39x20x0.5 mm con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fuego se conforma…",
    "coreType": "acero",
    "coreDepthMm": 38,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_diamant",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_diamant",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_diamant",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_diamant",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 40,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 89
  },
  {
    "id": "f-asim-1-120-47",
    "code": "ASIM.1.120.47",
    "title": "ASIM: Tabique Perimetral con doble placa Knauf Impact de 12,5 mm, doble placa de cemento Aquapanel Outdoor de 12,5 mm e=200 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.596.022",
    "laboratory": "DICTUC",
    "testDate": "21-02-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 189,
    "description": "Estructura conformada por acero galvanizado tipo C de 150x38x0.85 mm, separados a eje cada 40 cms, soleras de perfil de acero galvanizado tipo U de 153x50x1.0 ubicadas en la parte inferior y superior del tabique. En su cara expuesta al fuego se conforma…",
    "coreType": "acero",
    "coreDepthMm": 150,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_impact",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 140,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 200
  },
  {
    "id": "f-asim-1-120-48",
    "code": "ASIM.1.120.48",
    "title": "ASIM: Tabique Perimetral con doble placa Knauf RF de 15 mm, doble placa de cemento Aquapanel Outdoor de 12,5 mm e=200 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.609.913",
    "laboratory": "DICTUC",
    "testDate": "06-11-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 189,
    "description": "Doble estructura de montantes estructurada en perfiles de acero galvanizado tipo C de 60x38x6x0.85 mm y 2.4 m de altura, separados a eje cada 40 cms uno de otro, soleras doble estructura de perfil de acero galvanizado tipo U de 62x25x0.85 mm. En su cara…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "doble",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 60,
    "insulationDensityKgM3": 11,
    "doubleInsulation": true,
    "totalThicknessMm": 185
  },
  {
    "id": "f-asim-1-120-50",
    "code": "ASIM.1.120.50",
    "title": "ASIM: Tabique Interior con doble placa Knauf RF de 12,5 mm e=110 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.614.986",
    "laboratory": "DICTUC",
    "testDate": "18-01-2024",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 190,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 60x38x0.5 mm, separados a eje cada 40 cms. En su cara expuesta al fuego se conforma por una doble placa de yeso cartón Knauf RF de 12,5 mm de espesor cada una, dispuestas en ambas caras y fijadas con to…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 110
  },
  {
    "id": "f-asim-1-120-51",
    "code": "ASIM.1.120.51",
    "title": "ASIM: Tabique Perimetral con doble placa Knauf RH de 12,5 mm, doble placa de cemento Aquapanel Outdoor de 12,5 mm e=142 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.618.284",
    "laboratory": "DICTUC",
    "testDate": "20-03-2024",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 190,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms y fijados a soleras de perfil de acero galvanizado tipo U de 92x30x0.85 mm con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fu…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_impact_rh",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_impact_rh",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 142
  },
  {
    "id": "f-asim-1-120-52",
    "code": "ASIM.1.120.52",
    "title": "ASIM: Tabique Perimetral con doble placa de cemento Aquapanel Outdoor de 12,5 mm, doble placa de cemento Aquapanel Outdoor de 12,5 mm e=142 mm",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "perimetral",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.618.603",
    "laboratory": "DICTUC",
    "testDate": "08-04-2024",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 191,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms y fijados a soleras de perfil de acero galvanizado tipo U de 92x30x0.85 mm con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fu…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "faceB": [
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      },
      {
        "type": "aquapanel_out",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 142
  },
  {
    "id": "f-asim-1-150-02",
    "code": "ASIM.1.150.02",
    "title": "ASIM: Tabique Interior con doble placa de yeso cartón Knauf Diamant de 15 mm e =122 mm",
    "source": "asimilacion",
    "fireRating": "F-150",
    "fireMinutes": 150,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.615.754",
    "laboratory": "DICTUC",
    "testDate": "01-02-2024",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 192,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 60x38x6x0.5 mm, separados a eje cada 40 cms y fijados a soleras de perfil de acero galvanizado tipo U de 61x20x0.5 mm con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fuego…",
    "coreType": "acero",
    "coreDepthMm": 60,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      },
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      },
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 122
  },
  {
    "id": "f-asim-1-150-03",
    "code": "ASIM.1.150.03",
    "title": "ASIM: Tabique Interior con doble placa de yeso cartón Knauf Diamant de 15 mm e =152 mm",
    "source": "asimilacion",
    "fireRating": "F-150",
    "fireMinutes": 150,
    "category": "interior",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.615.755",
    "laboratory": "DICTUC",
    "testDate": "01-02-2024",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 192,
    "description": "Estructura de perfiles de acero galvanizado tipo C de 90x38x12x0.85 mm, separados a eje cada 40 cms y fijados a soleras de perfil de acero galvanizado tipo U de 92x30x0.85 mm con tornillos cabeza de lenteja punta broca de #8 x ½”. En su cara expuesta al fu…",
    "coreType": "acero",
    "coreDepthMm": 90,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      },
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      },
      {
        "type": "yc_diamant",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 12,
    "totalThicknessMm": 152
  },
  {
    "id": "f-asim-2-30-01",
    "code": "ASIM.2.30.01",
    "title": "ASIM: S2 Entrepiso entramado liviano en madera para vivienda",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "entrepiso",
    "institution": "Polomadera / U. de Concepción",
    "reportNumber": "1.358.276",
    "laboratory": "IDIEM",
    "testDate": "06-11-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 194,
    "description": "La estructura anexa por la cara no expuesta al fuego es de placa estructural de terciado de 12 mm de espesor, cuyo revestimiento interior es de Membrana de Polietileno “Genérica” de alta resistencia, cuya aislación es con Lana mineral rígida “Genérica” de…",
    "coreType": "madera",
    "coreDepthMm": 190,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 15
      },
      {
        "type": "terciado",
        "thicknessMm": 12
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_mineral",
    "insulationThicknessMm": 30,
    "insulationDensityKgM3": 80,
    "totalThicknessMm": 232
  },
  {
    "id": "f-asim-2-60-01",
    "code": "ASIM.2.60.01",
    "title": "ASIM: Entrepiso Vigas I-Joists 241 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "entrepiso",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.454.801",
    "laboratory": "DICTUC",
    "testDate": "11-01-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 195,
    "description": "Estructura compuesta por vigas I-Joists de 241 mm de alto cada 40 cm, entramado de cielo con distanciadores de pino y escuadría 20 x41 mm cada 40 cm. Cielo conformado por doble placa de yeso cartón Gyplac RF de 15 mm de espesor traslapadas, atornilladas y…",
    "coreType": "madera",
    "coreDepthMm": 241,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "terciado",
        "thicknessMm": 15
      },
      {
        "type": "estuco",
        "thicknessMm": 41
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 327
  },
  {
    "id": "f-asim-2-60-02",
    "code": "ASIM.2.60.02",
    "title": "ASIM: Entrepiso Vigas Pino Radiata 33 x 185 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "entrepiso",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.454.802",
    "laboratory": "DICTUC",
    "testDate": "11-01-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 195,
    "description": "Estructura compuesta por vigas de pino radiata de 33 x 185 mm cada 40 cm con luz libre de 2,70 mt, entramado de cielo con distanciadores de pino y escuadría 20 x41 mm cada 40 cm. Cielo conformado por doble placa de yeso cartón Gyplac RF de 15 mm de espesor…",
    "coreType": "madera",
    "coreDepthMm": 185,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "terciado",
        "thicknessMm": 15
      },
      {
        "type": "estuco",
        "thicknessMm": 41
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 271
  },
  {
    "id": "f-asim-2-60-03",
    "code": "ASIM.2.60.03",
    "title": "ASIM: Entrepiso Vigas Pino Radiata 35 x 164 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "entrepiso",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.454.803",
    "laboratory": "DICTUC",
    "testDate": "11-01-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 195,
    "description": "Estructura compuesta por vigas de pino radiata de 35 x 164 mm cada 40 cm con luz libre de 2,70 mt, entramado de cielo con distanciadores de pino y escuadría 20 x41 mm cada 40 cm. Cielo conformado por doble placa de yeso cartón Gyplac RF de 15 mm de espesor…",
    "coreType": "madera",
    "coreDepthMm": 164,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "terciado",
        "thicknessMm": 15
      },
      {
        "type": "estuco",
        "thicknessMm": 41
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 250
  },
  {
    "id": "f-asim-2-60-04",
    "code": "ASIM.2.60.04",
    "title": "ASIM: Entrepiso Vigas Pino Radiata 41 x 185 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "entrepiso",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.454.804",
    "laboratory": "DICTUC",
    "testDate": "11-01-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 196,
    "description": "Estructura compuesta por vigas de pino radiata de 41 x 185 mm cada 40 cm con luz libre de 2,70 mt, entramado de cielo con distanciadores de pino y escuadría 20 x41 mm cada 40 cm. Cielo conformado por doble placa de yeso cartón Gyplac RF de 15 mm de espesor…",
    "coreType": "madera",
    "coreDepthMm": 185,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "terciado",
        "thicknessMm": 15
      },
      {
        "type": "estuco",
        "thicknessMm": 41
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 271
  },
  {
    "id": "f-asim-2-60-05",
    "code": "ASIM.2.60.05",
    "title": "ASIM: S1 Entrepiso de madera contralaminada CLT para vivienda",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "entrepiso",
    "institution": "Polomadera / U. de Concepción",
    "reportNumber": "1.358.276",
    "laboratory": "IDIEM",
    "testDate": "06-11-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 196,
    "description": "La estructura anexa por la cara no expuesta al fuego es de placa estructural de terciado de 12 mm de espesor, cuyo revestimiento interior es de Membrana de Polietileno “Genérica” de alta resistencia, cuya aislación es con Lana mineral rígida “Genérica” de…",
    "coreType": "madera",
    "coreDepthMm": 150,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "terciado",
        "thicknessMm": 12
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_mineral",
    "insulationThicknessMm": 30,
    "insulationDensityKgM3": 80,
    "totalThicknessMm": 192
  },
  {
    "id": "f-asim-3-15-01",
    "code": "ASIM.3.15.01",
    "title": "ASIM: Cielo Raso, Gyplac Acústica ACU 10 mm + Lana de vidrio Gyplac 80 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "cielo",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.702",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 197,
    "description": "Estructura soportante según solución constructiva de cielo o entrepiso. Estructura de cielo de perfil omega de 40x18x10x0.5 mm de espesor, distanciados cada 400 mm. En su cara expuesta forrada con placa de yeso cartón Gyplac Acústica de 10 mm de espesor,…",
    "coreType": "acero",
    "coreDepthMm": 18,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [],
    "faceB": [
      {
        "type": "yc_acu",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 28
  },
  {
    "id": "f-asim-3-15-02",
    "code": "ASIM.3.15.02",
    "title": "ASIM: Cielo Raso, Gyplac ST 10 mm + Lana de vidrio Gyplac 80 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "cielo",
    "institution": "Sociedad Industrial Pizarreño S.A.",
    "reportNumber": "1.709.703",
    "laboratory": "IDIEM",
    "testDate": "27-05-2022",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 197,
    "description": "Estructura soportante según solución constructiva de cielo o entrepiso. Estructura de cielo de listones de madera de 2x2”, distanciados cada 400 mm. En su cara expuesta forrada con placa de yeso cartón Gyplac ST de 10 mm de espesor, fijada con tornillos…",
    "coreType": "madera",
    "coreDepthMm": 45,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 55
  },
  {
    "id": "f-asim-3-120-01",
    "code": "ASIM.3.120.01",
    "title": "ASIM: Panel ISOLANA – Panel aislado de lana mineral 100 kg/m3 – Uso revestimiento o cielo falso",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "cielo",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.916.392",
    "laboratory": "IDIEM",
    "testDate": "17-08-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 198,
    "description": "El panel en su cara expuesta al fuego se conforma de: Opción 1: Plancha de acero galvanizado micro-nervada de 0,6 [mm] de espesor, pre-pintada, pegada al núcleo con adhesivo “KLEIBERIT® Clase A2”. Opción 2: Plancha de acero galvanizado micro-nervada de 0,5…",
    "coreType": "panel_sip",
    "coreDepthMm": 100,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.6
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.6
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 101.2
  },
  {
    "id": "f-asim-4-15-01",
    "code": "ASIM.4.15.01",
    "title": "ASIM: Complejo Techumbre - cielo falso, con placa de fibrocemento acanalado de 4 mm, placa yeso cartón ST de 10 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "techumbre",
    "institution": "MINVU",
    "reportNumber": "1.813.039",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024)",
    "pdfPage": 199,
    "description": "La techumbre conformada por cerchas y costaneras tiene en su cara no expuesta al fuego una cumbrera tipo caballete de fibrocemento de 5 mm de espesor, revestida exteriormente por una plancha de fibrocemento acanalado de 4 mm de espesor e interiormente…",
    "coreType": "madera",
    "coreDepthMm": 115,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "fc_superboard",
        "thicknessMm": 4
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 129
  },
  {
    "id": "f-asim-4-15-02",
    "code": "ASIM.4.15.02",
    "title": "ASIM: Complejo Techumbre - cielo falso, con placa de ondulada de Zinc 0.35 mm, placa yeso cartón ST de 10 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "techumbre",
    "institution": "MINVU",
    "reportNumber": "1.813.040",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024)",
    "pdfPage": 199,
    "description": "La techumbre conformada por cerchas y costaneras tiene en su cara no expuesta al fuego una cumbrera tipo caballete de acero galvanizado de de 0.35 mm de espesor, revestida exteriormente por una plancha de plancha ondulada de zinc de 0,35 [mm] de espesor.…",
    "coreType": "madera",
    "coreDepthMm": 115,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "acero_galv",
        "thicknessMm": 0.35
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 136.5
  },
  {
    "id": "f-asim-4-15-03",
    "code": "ASIM.4.15.03",
    "title": "ASIM: Complejo Techumbre - cielo falso, con placa ondulada de Zinc 0.35 mm, placa yeso cartón ST de 10 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "techumbre",
    "institution": "MINVU",
    "reportNumber": "1.813.041",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024)",
    "pdfPage": 200,
    "description": "La techumbre conformada por cerchas y costaneras tiene en su cara no expuesta al fuego una cumbrera tipo caballete de acero galvanizado de de 0.40 mm de espesor, revestida exteriormente por una plancha de plancha ondulada de zinc de 0,35 [mm] de espesor.…",
    "coreType": "madera",
    "coreDepthMm": 115,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "acero_galv",
        "thicknessMm": 0.35
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 136.5
  },
  {
    "id": "f-asim-4-15-04",
    "code": "ASIM.4.15.04",
    "title": "ASIM: Complejo Techumbre - cielo falso con placa ondulada de Zinc 0.35 mm, placa yeso cartón ST de 10 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "techumbre",
    "institution": "MINVU",
    "reportNumber": "1.813.042",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024)",
    "pdfPage": 200,
    "description": "La techumbre conformada por cerchas y costaneras tiene en su cara no expuesta al fuego una cumbrera tipo caballete de acero galvanizado de de 0.40 mm de espesor, revestida exteriormente por una plancha de plancha ondulada de zinc de 0,35 [mm] de espesor.…",
    "coreType": "madera",
    "coreDepthMm": 115,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      },
      {
        "type": "acero_galv",
        "thicknessMm": 0.35
      }
    ],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 136.5
  },
  {
    "id": "f-asim-4-15-05",
    "code": "ASIM.4.15.05",
    "title": "ASIM: KOVERPIR – Panel sándwich de acero, aislado con poliisocianurato 40 kg/m3, espesor 50 mm",
    "source": "asimilacion",
    "fireRating": "F-15",
    "fireMinutes": 15,
    "category": "techumbre",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.600.605",
    "laboratory": "DICTUC",
    "testDate": "17-05-2023",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 200,
    "description": "La configuración del sistema panel KOVERPIR L804, KOVERPIR L806 corresponde a paneles tipo sándwich de 50 mm de espesor, con núcleo de espuma PIR y caras metálicas de acero de 0.5 mm de espesor. En su cara expuesta al fuego se conforma de una lamina…",
    "coreType": "panel_sip",
    "coreDepthMm": 50,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "pir",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 40,
    "totalThicknessMm": 51
  },
  {
    "id": "f-asim-4-30-01",
    "code": "ASIM.4.30.01",
    "title": "ASIM: Sistema de Techumbre 33 x 138 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "techumbre",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.085",
    "laboratory": "DICTUC",
    "testDate": "23-08-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 201,
    "description": "Vigas de piezas de pino radiata cepillado seco de escuadría 33 x 138 mm, separadas cada 40 cm. Con distanciadores bajo las vigas de piezas de pino radiata cepillado seco de 41 x 19 mm. El sistema de cielo se conforma de doble placa de yeso cartón Gyplac RF…",
    "coreType": "madera",
    "coreDepthMm": 138,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 174.1
  },
  {
    "id": "f-asim-4-30-02",
    "code": "ASIM.4.30.02",
    "title": "ASIM: Sistema de Techumbre 35 x 138 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "techumbre",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.086",
    "laboratory": "DICTUC",
    "testDate": "23-08-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 201,
    "description": "Vigas de piezas de pino radiata cepillado seco de escuadría 35 x 138 mm, separadas cada 40 cm. Con distanciadores bajo las vigas de piezas de pino radiata cepillado seco de 41 x 19 mm. El sistema de cielo se conforma de doble placa de yeso cartón Gyplac RF…",
    "coreType": "madera",
    "coreDepthMm": 138,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 174.1
  },
  {
    "id": "f-asim-4-30-03",
    "code": "ASIM.4.30.03",
    "title": "ASIM: Sistema de Techumbre 41 x 138 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "techumbre",
    "institution": "Centro UC de Innovación en Madera",
    "reportNumber": "1.428.087",
    "laboratory": "DICTUC",
    "testDate": "23-08-17",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 201,
    "description": "Vigas de piezas de pino radiata cepillado seco de escuadría 41 x 138 mm, separadas cada 40 cm. Con distanciadores bajo las vigas de piezas de pino radiata cepillado seco de 41 x 19 mm. El sistema de cielo se conforma de doble placa de yeso cartón Gyplac RF…",
    "coreType": "madera",
    "coreDepthMm": 138,
    "studConfig": "simple",
    "spacingCm": 40,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 11.1
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      },
      {
        "type": "yc_rf",
        "thicknessMm": 12.5
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 120,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 174.1
  },
  {
    "id": "f-asim-4-30-04",
    "code": "ASIM.4.30.04",
    "title": "ASIM: S1 Techumbre de madera contralaminada para vivienda",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "techumbre",
    "institution": "Polomadera / U. de Concepción",
    "reportNumber": "1.359.730",
    "laboratory": "IDIEM",
    "testDate": "26-12-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 202,
    "description": "Su estructura anexa, la Cara no expuesta al fuego es con Membrana Hidrófuga (SD entre 0,0 y 0,3), su aislación es con 2 placas de Lana mineral “Genérica” de 50 mm de espesor y de densidad nominal 40 kg/m3, y listones de Perfiles de Pino Radiata cepillado…",
    "coreType": "madera",
    "coreDepthMm": 100,
    "studConfig": "simple",
    "spacingCm": 53,
    "faceA": [],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_mineral",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 40,
    "totalThicknessMm": 130
  },
  {
    "id": "f-asim-4-30-05",
    "code": "ASIM.4.30.05",
    "title": "ASIM: S2 Techumbre de entramado liviano en madera para vivienda",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "techumbre",
    "institution": "Polomadera / U. de Concepción",
    "reportNumber": "1.359.730",
    "laboratory": "IDIEM",
    "testDate": "26-12-18",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 202,
    "description": "La cara no expuesta al fuego es con Membrana Hidrófuga (SD entre 25 y 50) más cinta metálica perforada a tracción a 45° cada 850 mm, su aislación es con 3 capas de lana mineral “Genérica” de 50 mm de espesor y de densidad nominal 40 kg/m3, y envigado de…",
    "coreType": "madera",
    "coreDepthMm": 140,
    "studConfig": "simple",
    "spacingCm": 53,
    "faceA": [
      {
        "type": "osb",
        "thicknessMm": 15
      }
    ],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rf",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_mineral",
    "insulationThicknessMm": 150,
    "insulationDensityKgM3": 40,
    "totalThicknessMm": 185
  },
  {
    "id": "f-asim-4-30-06",
    "code": "ASIM.4.30.06",
    "title": "ASIM: KOVERLANA L-806 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 50 mm",
    "source": "asimilacion",
    "fireRating": "F-30",
    "fireMinutes": 30,
    "category": "techumbre",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.569.409",
    "laboratory": "IDIEM",
    "testDate": "04-06-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 202,
    "description": "Unión de paneles del tipo machiembrado, sellado con masilla refractaria Ceys 1500 °C. En su cara expuesta al fuego (Chapa N°2) está conformada por una plancha micro-nervada de acero Zincalum de 0.5 mm de espesor, pre pintada, pegada al núcleo con adhesivo…",
    "coreType": "panel_sip",
    "coreDepthMm": 50,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 51
  },
  {
    "id": "f-asim-4-60-01",
    "code": "ASIM.4.60.01",
    "title": "ASIM: Cielo Techumbre con doble placa de yeso cartón Knauf RH de 15 mm + placa de yeso cartón Knauf RF 15 mm, con lana de vidrio de 100mm y entramado de pino 3x2”",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "techumbre",
    "institution": "Knauf Chile SpA.",
    "reportNumber": "1.405.339",
    "laboratory": "DICTUC",
    "testDate": "26-04-2017",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 203,
    "description": "Estructura de piezas de pino seco, dimensionado de 69 x 45mm (3x2”), separadas cada 60 cms, transversalmente se coloca listoneado de piezas de 45 x 45 mm (2x2”) separadas cada 30 cms. Se conforma de doble placa de yeso cartón Knauf tipo RH de 15 mm de…",
    "coreType": "madera",
    "coreDepthMm": 45,
    "studConfig": "simple",
    "spacingCm": 60,
    "faceA": [],
    "faceB": [
      {
        "type": "yc_rf",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      },
      {
        "type": "yc_rh",
        "thicknessMm": 15
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 100,
    "insulationDensityKgM3": 11,
    "totalThicknessMm": 90
  },
  {
    "id": "f-asim-4-60-02",
    "code": "ASIM.4.60.02",
    "title": "ASIM: KOVERLANA L-806 – Panel sándwich de acero, aislado con lana de roca 100 kg/m3 espesor 80 mm",
    "source": "asimilacion",
    "fireRating": "F-60",
    "fireMinutes": 60,
    "category": "techumbre",
    "institution": "CINTAC S.A.I.C.",
    "reportNumber": "1.569.410",
    "laboratory": "IDIEM",
    "testDate": "06-07-2021",
    "validity": "Actualizar Res Ex N°1.693/2024",
    "pdfPage": 203,
    "description": "Unión de paneles del tipo machiembrado, sellado con masilla refractaria Ceys 1500 °C. En su cara expuesta al fuego (Chapa N°2) está conformada por una plancha micro-nervada de acero Zincalum de 0.5 mm de espesor, pre pintada, pegada al núcleo con adhesivo…",
    "coreType": "panel_sip",
    "coreDepthMm": 80,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "faceB": [
      {
        "type": "acero_galv",
        "thicknessMm": 0.5
      }
    ],
    "insulationType": "lana_roca",
    "insulationThicknessMm": 80,
    "insulationDensityKgM3": 100,
    "totalThicknessMm": 81
  },
  {
    "id": "f-asim-5-01",
    "code": "ASIM.5.01",
    "title": "ASIM: Losa de Hormigón Armado, e=11 [cm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.026",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 204,
    "description": "Losa de hormigón armado de espesor 11 [cm], esta tiene las siguientes características, Un espesor igual a 110 [mm], Una densidad mínima de 2300 [kg/m3], Simplemente apoyada, Flexión en dos direcciones, Condiciones normales de exposición, por ende, el…",
    "coreType": "hormigon",
    "coreDepthMm": 110,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 110
  },
  {
    "id": "f-asim-5-02",
    "code": "ASIM.5.02",
    "title": "ASIM: Losa de Hormigón Armado con cielo falso e=14 + 1 [cm] de cielo falso",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.027",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 205,
    "description": "Losa de hormigón armado de 14 cms de espesor con entramado de cielo conformado por listones de madera de dimensiones 2x2” distanciados cada 60 cms. En su cara expuesta al fuego está conformada pr una placa de yeso cartón de espesor 10 mm fijada con…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [],
    "faceB": [
      {
        "type": "yc_st",
        "thicknessMm": 10
      }
    ],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 14,
    "totalThicknessMm": 150
  },
  {
    "id": "f-asim-5-03",
    "code": "ASIM.5.03",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con cubrepiso e= 3 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.028",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 206,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de cubrepiso de 3 mm de espesor, tiene las siguientes características: Un espesor igual a 140 [mm]. Sobre la losa de hormigón armado en estudio se contempla un cubrepiso (combustible) de 3 [mm] de…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "estuco",
        "thicknessMm": 3
      }
    ],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 143
  },
  {
    "id": "f-asim-5-04",
    "code": "ASIM.5.04",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con piso de linóleo e= 2 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.029",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 207,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de piso linoleo de 2 mm de espesor, esta tiene las siguientes características: Un espesor igual a 140 [mm]. Sobre la losa de hormigón armado en estudio se contempla piso linóleo (combustible) de 2…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "estuco",
        "thicknessMm": 2
      }
    ],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 142
  },
  {
    "id": "f-asim-5-05",
    "code": "ASIM.5.05",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con piso de parquet e= 25 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.030",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 208,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de piso parquet de 25 mm de espesor, esta tiene las siguientes características: Un espesor igual a 140 [mm]. Sobre la losa de hormigón armado en estudio se contempla un piso “parquet” (combustible) de…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "madera_machihembrada",
        "thicknessMm": 25
      }
    ],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 165
  },
  {
    "id": "f-asim-5-06",
    "code": "ASIM.5.06",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con piso fotolaminado e= 8 [mm] + espuma niveladora e= 3 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.031",
    "laboratory": "IDIEM",
    "testDate": "ED17-2025",
    "validity": "Actualizar Res Ex N°1.693/2024 · Ver cuadro resumen PDF",
    "pdfPage": 209,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de piso fotolaminado de 8 mm de espesor más espuma niveladora de 3 mm, esta tiene las siguientes características: Un espesor igual a 140 [mm]. Sobre la losa de hormigón armado en estudio se contempla…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "madera_machihembrada",
        "thicknessMm": 8
      }
    ],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 148
  },
  {
    "id": "f-asim-5-07",
    "code": "ASIM.5.07",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con piso vinílico de 3 tablones e= 3 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.032",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 210,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de piso vinílico con tablones de 3 mm de espesor, esta tiene las siguientes características: Un espesor igual a 140 [mm]. Sobre la losa de hormigón armado en estudio se contempla un piso “vinílico”…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "estuco",
        "thicknessMm": 3
      }
    ],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 143
  },
  {
    "id": "f-asim-5-08",
    "code": "ASIM.5.08",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con sobrelosa e= 50 [mm] + EPS e= 50 [mm] y densidad media aparente 10 [Kg/m3]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.033",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 211,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de hormigón armado de espesor igual a 50 mm, con aislación de poliestireno expandido EPS de 50 mm de espesor y densidad media aparente de 10 kg/m3, esta tiene las siguientes características: Un…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "estuco",
        "thicknessMm": 50
      }
    ],
    "faceB": [],
    "insulationType": "eps",
    "insulationThicknessMm": 50,
    "insulationDensityKgM3": 10,
    "totalThicknessMm": 190
  },
  {
    "id": "f-asim-5-09",
    "code": "ASIM.5.09",
    "title": "ASIM: Losa de Hormigón Armado e=14 [cm] con sobrelosa e= 50 [mm] + lana de vidrio e= 25 [mm]",
    "source": "asimilacion",
    "fireRating": "F-120",
    "fireMinutes": 120,
    "category": "losa",
    "institution": "MINVU",
    "reportNumber": "1.813.034",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 212,
    "description": "Losa de hormigón armado de espesor 14 cms con sobrelosa de hormigón armado de espesor igual a 50 mm, con aislación de lana de vidrio de 25 mm de espesor y densidad media aparente de 80 kg/m3, esta tiene las siguientes características: Un espesor igual a…",
    "coreType": "hormigon",
    "coreDepthMm": 140,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "estuco",
        "thicknessMm": 50
      }
    ],
    "faceB": [],
    "insulationType": "lana_vidrio",
    "insulationThicknessMm": 25,
    "insulationDensityKgM3": 80,
    "totalThicknessMm": 190
  },
  {
    "id": "f-asim-5-10",
    "code": "ASIM.5.10",
    "title": "ASIM: Muro de Hormigón Armado e=11 [cm] con revestimiento cerámico e=9 [mm]",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "divisorio",
    "institution": "MINVU",
    "reportNumber": "1.813.035",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 213,
    "description": "Muro de hormigón armado de espesor 11 cms revestido interiormente con cerámica de 9 mm de espesor, tiene las siguientes especificaciones técnicas: Un espesor igual a 110 [mm]. Una capa de adhesivo de cerámicas de 3 [mm] de espesor + cerámica pulida de 9…",
    "coreType": "hormigon",
    "coreDepthMm": 110,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [
      {
        "type": "ceramica",
        "thicknessMm": 9
      }
    ],
    "faceB": [],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "totalThicknessMm": 119
  },
  {
    "id": "f-asim-5-11",
    "code": "ASIM.5.11",
    "title": "ASIM: Muro de Hormigón Armado e=11 [cm] con revestimiento EIFS",
    "source": "asimilacion",
    "fireRating": "F-90",
    "fireMinutes": 90,
    "category": "perimetral",
    "institution": "MINVU",
    "reportNumber": "1.813.036",
    "laboratory": "IDIEM",
    "testDate": "29-12-2022",
    "validity": "5 años (Res Ex N°786 del 2024) · Ver cuadro resumen PDF",
    "pdfPage": 214,
    "description": "Muro de hormigón armado de espesor 11 cms revestido exteriormente con sistema EIFS compuesto por estuco elastomérico de 3 mm de espesor en ambas caras del poliestireno + poliestireno expandido EPS de 110 [mm] de espesor terminado con pasta texturizada de…",
    "coreType": "hormigon",
    "coreDepthMm": 110,
    "studConfig": "macizo",
    "spacingCm": null,
    "faceA": [],
    "faceB": [
      {
        "type": "estuco",
        "thicknessMm": 5
      }
    ],
    "insulationType": "ninguna",
    "insulationThicknessMm": 0,
    "insulationDensityKgM3": null,
    "eifsThicknessMm": 110,
    "totalThicknessMm": 230
  }
];
