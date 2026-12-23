import type { AssemblySpec } from '../types/assembly';
import { BOARD_MAP, CORE_MAP, INSULATION_MAP } from './catalogOptions';

export interface ThermalZoneReq {
  zone: string;
  label: string;
  maxUMuro: number; // W/m²K — OGUC Art. 4.1.10 referencia muros
  minRtMuro: number; // m²K/W
  pdfSectionPage: number;
}

export const CHILE_THERMAL_ZONES: ThermalZoneReq[] = [
  { zone: '1', label: 'Zona 1 (Norte costero)', maxUMuro: 4.0, minRtMuro: 0.25, pdfSectionPage: 26 },
  { zone: '2', label: 'Zona 2 (Norte interior)', maxUMuro: 3.0, minRtMuro: 0.33, pdfSectionPage: 26 },
  { zone: '3', label: 'Zona 3 (Centro / RM)', maxUMuro: 1.9, minRtMuro: 0.53, pdfSectionPage: 26 },
  { zone: '4', label: 'Zona 4 (Centro-Sur)', maxUMuro: 1.7, minRtMuro: 0.59, pdfSectionPage: 26 },
  { zone: '5', label: 'Zona 5 (Sur)', maxUMuro: 1.6, minRtMuro: 0.63, pdfSectionPage: 26 },
  { zone: '6', label: 'Zona 6 (Sur austral)', maxUMuro: 1.1, minRtMuro: 0.91, pdfSectionPage: 26 },
  { zone: '7', label: 'Zona 7 (Extremo austral)', maxUMuro: 0.6, minRtMuro: 1.67, pdfSectionPage: 26 },
];

export interface ThermalEstimate {
  rt: number; // m²K/W
  u: number; // W/m²K
  compliantZones: string[];
  nonCompliantZones: string[];
  note: string;
}

/**
 * Simplified steady-state NCh853 thermal resistance estimator (Rsi=0.12, Rse=0.05).
 * Provides an architectural orientation value alongside direct link to LOSCAT ED14-2026 PDF.
 */
export function estimateThermalPerformance(spec: AssemblySpec): ThermalEstimate {
  const rsi = 0.12;
  const rse = 0.05;
  let rTotal = rsi + rse;

  if (spec.mode === 'libres') {
    const layers = spec.freeLayers ?? [];
    for (const layer of layers) {
      const isCavity =
        layer.hatch === 'steel_stud' || layer.hatch === 'wood_stud' || layer.hatch === 'air';
      if (isCavity) {
        const children = layer.children ?? [];
        if (children.length > 0) {
          const bridgeFactor =
            layer.hatch === 'steel_stud' ? 0.72 : layer.hatch === 'wood_stud' ? 0.88 : 1;
          let usedMm = 0;
          for (const child of children) {
            usedMm += Math.max(0, child.thicknessMm);
            if (child.lambdaWmK && child.lambdaWmK > 0 && child.thicknessMm > 0) {
              rTotal += (child.thicknessMm / 1000 / child.lambdaWmK) * bridgeFactor;
            }
          }
          if (layer.thicknessMm - usedMm >= 5) {
            rTotal += 0.18;
          }
        } else {
          rTotal += 0.18;
        }
      } else if (layer.lambdaWmK && layer.lambdaWmK > 0 && layer.thicknessMm > 0) {
        rTotal += layer.thicknessMm / 1000 / layer.lambdaWmK;
      }
    }
    const rt = Math.round(rTotal * 100) / 100;
    const u = Math.round((1 / rTotal) * 100) / 100;
    const compliantZones = CHILE_THERMAL_ZONES.filter((z) => u <= z.maxUMuro).map((z) => z.zone);
    const nonCompliantZones = CHILE_THERMAL_ZONES.filter((z) => u > z.maxUMuro).map((z) => z.zone);
    return {
      rt,
      u,
      compliantZones,
      nonCompliantZones,
      note: 'Estimación preliminar NCh853 para capas libres (Rsi=0,12 + Rse=0,05). Incluye aislantes dentro de cavidades (con corrección simplificada por puente térmico en acero/madera).',
    };
  }

  // Face A boards
  for (const b of spec.faceABoards) {
    const lambda = BOARD_MAP[b.type]?.lambdaWmK ?? 0.25;
    rTotal += b.thicknessMm / 1000 / lambda;
  }

  // Face B boards
  for (const b of spec.faceBBoards) {
    const lambda = BOARD_MAP[b.type]?.lambdaWmK ?? 0.25;
    rTotal += b.thicknessMm / 1000 / lambda;
  }

  // Core / insulation cavity
  const coreOpt = CORE_MAP[spec.coreType];
  const insOpt = INSULATION_MAP[spec.insulationType];
  const isFramed = spec.coreType === 'acero' || spec.coreType === 'madera';

  if (isFramed) {
    const effectiveInsMm = spec.doubleInsulation
      ? spec.insulationThicknessMm * 2
      : spec.insulationThicknessMm;
    if (spec.insulationType !== 'ninguna' && effectiveInsMm > 0) {
      // Conservative framing thermal bridge correction factor (~0.72 steel, ~0.88 wood)
      const bridgeFactor = spec.coreType === 'acero' ? 0.72 : 0.88;
      const rIns = effectiveInsMm / 1000 / insOpt.lambdaWmK;
      rTotal += rIns * bridgeFactor;
    } else if (spec.coreDepthMm > 0) {
      // Unventilated air cavity ~0.18 m²K/W per NCh853
      rTotal += 0.18;
    }
  } else if (spec.coreType !== 'sin_nucleo' && spec.coreDepthMm > 0) {
    rTotal += spec.coreDepthMm / 1000 / coreOpt.lambdaWmK;
  }

  // Optional exterior EIFS (EPS lambda ~0.041)
  if (spec.eifsThicknessMm && spec.eifsThicknessMm > 0) {
    rTotal += spec.eifsThicknessMm / 1000 / 0.041;
  }

  const rt = Math.round(rTotal * 100) / 100;
  const u = Math.round((1 / rTotal) * 100) / 100;

  const compliantZones = CHILE_THERMAL_ZONES.filter((z) => u <= z.maxUMuro).map((z) => z.zone);
  const nonCompliantZones = CHILE_THERMAL_ZONES.filter((z) => u > z.maxUMuro).map((z) => z.zone);

  return {
    rt,
    u,
    compliantZones,
    nonCompliantZones,
    note: isFramed && spec.coreType === 'acero'
      ? 'Estimación NCh853 con corrección simplificada por puente térmico en perfil C galvanizado. Verifica la ficha certificada en LOSCAT ED14-2026.'
      : 'Estimación preliminar NCh853 (Rsi=0,12 + Rse=0,05). Verifica la ficha exacta en el PDF oficial LOSCAT ED14-2026.',
  };
}

export const LOSCAT_CHAPTER_INDEX = [
  { label: 'Muros Hormigón Armado (genéricos)', code: '1.2.G.A', page: 26 },
  { label: 'Muros Albañilería (genéricos)', code: '1.2.G.B', page: 29 },
  { label: 'Tabiques Madera / Acero (genéricos)', code: '1.2.G.C', page: 33 },
  { label: 'Muros H.A. (soluciones de marca)', code: '1.2.M.A', page: 40 },
  { label: 'Muros Albañilería Santiago / Santiagote', code: '1.2.M.B', page: 52 },
  { label: 'Tabiques EPS / Fibrocemento / Siding', code: '1.2.M.C', page: 68 },
  { label: 'Paneles Covintec / Monoplac / Syntheon', code: '1.2.M.F', page: 130 },
  { label: 'Paneles SIP y acero aislado', code: '1.2.M.G / I', page: 158 },
];
