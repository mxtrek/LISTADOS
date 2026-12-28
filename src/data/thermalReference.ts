import type { AssemblySpec } from '../types/assembly';
import { BOARD_MAP, CORE_MAP, INSULATION_MAP } from './catalogOptions';
import { getAirCavityResistance, getLayerSdM } from './ditecMaterials';

import { OGUC_THERMAL_ZONES_2025 } from './res1802Cities';
import { resolveSurfaceResistances } from './hygrothermal';

export interface ThermalZoneReq {
  zone: string;
  label: string;
  maxUMuro: number; // W/m²K — D.S. N° 15 / Art. 4.1.10 OGUC Tabla 1 (muros perimetrales)
  minRtMuro: number; // m²K/W
  pdfSectionPage: number;
}

export const CHILE_THERMAL_ZONES: ThermalZoneReq[] = OGUC_THERMAL_ZONES_2025.map((z) => ({
  zone: z.zone,
  label: `Zona ${z.zone}`,
  maxUMuro: z.maxUMuro,
  minRtMuro: z.minRtMuro,
  pdfSectionPage: 26,
}));

export interface FreeLayerThermalRow {
  id: string;
  label: string;
  thicknessMm: number;
  lambdaOrR: string;
  rValue: number;
  vaporMu: number | 'inf' | null;
  sdM: number | 'inf' | null;
  nested?: boolean;
}

export interface ThermalEstimate {
  rt: number; // m²K/W
  u: number; // W/m²K
  sdTotalM?: number | 'inf' | null;
  freeLayerRows?: FreeLayerThermalRow[];
  compliantZones: string[];
  nonCompliantZones: string[];
  note: string;
}

/**
 * Simplified steady-state NCh853 thermal resistance estimator (Rsi=0.13, Rse=0.04 per Res. Ex. 1802 Anexo 2).
 * Provides an architectural orientation value alongside direct link to LOSCAT ED14-2026 PDF.
 */
export function estimateThermalPerformance(spec: AssemblySpec): ThermalEstimate {
  const { heatFlow, rsi, rse, label: flowLabel } = resolveSurfaceResistances(spec);
  let rTotal = rsi + rse;

  if (spec.mode === 'libres') {
    const layers = spec.freeLayers ?? [];
    const freeLayerRows: FreeLayerThermalRow[] = [];
    let sdSum = 0;
    let sdHasInf = false;
    let sdHasValue = false;

    const addSd = (sd: number | 'inf' | null) => {
      if (sd === 'inf') {
        sdHasInf = true;
        sdHasValue = true;
      } else if (typeof sd === 'number') {
        sdSum += sd;
        sdHasValue = true;
      }
    };

    layers.forEach((layer, idx) => {
      const code = `C${idx + 1}`;
      const isSteelCavity =
        layer.hatch === 'steel_stud' ||
        layer.hatch === 'steel_r35' ||
        layer.hatch === 'steel_r40';
      const isCavity = isSteelCavity || layer.hatch === 'wood_stud' || layer.hatch === 'air';

      if (isCavity) {
        const children = layer.children ?? [];
        if (children.length > 0) {
          const bridgeFactor =
            isSteelCavity ? 0.72 : layer.hatch === 'wood_stud' ? 0.88 : 1;
          let usedMm = 0;
          let cavityR = 0;

          for (const child of children) {
            const childThick = Math.max(0, child.thicknessMm);
            usedMm += childThick;
            let childR = 0;
            if (child.lambdaWmK && child.lambdaWmK > 0 && childThick > 0) {
              childR = (childThick / 1000 / child.lambdaWmK) * bridgeFactor;
            } else if (child.thermalR !== undefined && child.thermalR !== null) {
              childR = child.thermalR * bridgeFactor;
            }
            cavityR += childR;
            const childSd = getLayerSdM(child);
            addSd(childSd);
            freeLayerRows.push({
              id: child.id,
              label: `${code} ↳ ${child.name}`,
              thicknessMm: childThick,
              lambdaOrR:
                child.lambdaWmK && child.lambdaWmK > 0
                  ? `λ ${child.lambdaWmK}`
                  : `R ${(child.thermalR ?? 0).toFixed(2)}`,
              rValue: Math.round(childR * 1000) / 1000,
              vaporMu: child.vaporMu ?? null,
              sdM: childSd,
              nested: true,
            });
          }

          const remMm = Math.max(0, layer.thicknessMm - usedMm);
          if (remMm >= 5) {
            const airR = getAirCavityResistance(remMm, heatFlow);
            cavityR += airR;
            addSd(0.01);
            freeLayerRows.push({
              id: `${layer.id}-air-rem`,
              label: `${code} · Aire residual`,
              thicknessMm: Math.round(remMm * 10) / 10,
              lambdaOrR: `R ${airR.toFixed(2)}`,
              rValue: airR,
              vaporMu: null,
              sdM: 0.01,
              nested: true,
            });
          }

          rTotal += cavityR;
        } else {
          const airR = getAirCavityResistance(layer.thicknessMm);
          rTotal += airR;
          const sd = layer.hatch === 'air' ? layer.vaporSdM ?? 0.01 : 0.01;
          addSd(sd);
          freeLayerRows.push({
            id: layer.id,
            label: `${code} · ${layer.name}`,
            thicknessMm: Math.max(0, layer.thicknessMm),
            lambdaOrR: `R ${airR.toFixed(2)}`,
            rValue: airR,
            vaporMu: null,
            sdM: sd,
          });
        }
        return;
      }

      let layerR = 0;
      let lambdaOrR = '—';
      if (layer.lambdaWmK && layer.lambdaWmK > 0 && layer.thicknessMm > 0) {
        layerR = layer.thicknessMm / 1000 / layer.lambdaWmK;
        lambdaOrR = `λ ${layer.lambdaWmK}`;
      } else if (layer.thermalR !== undefined && layer.thermalR !== null) {
        layerR = Math.max(0, layer.thermalR);
        lambdaOrR = `R ${layerR.toFixed(2)}`;
      }
      rTotal += layerR;
      const sd = getLayerSdM(layer);
      addSd(sd);
      freeLayerRows.push({
        id: layer.id,
        label: `${code} · ${layer.name}`,
        thicknessMm: Math.max(0, layer.thicknessMm),
        lambdaOrR,
        rValue: Math.round(layerR * 1000) / 1000,
        vaporMu: layer.vaporMu ?? null,
        sdM: sd,
      });
    });

    const rt = Math.round(rTotal * 100) / 100;
    const u = Math.round((1 / rTotal) * 100) / 100;
    const sdTotalM: number | 'inf' | null = !sdHasValue
      ? null
      : sdHasInf
      ? 'inf'
      : Math.round(sdSum * 1000) / 1000;
    const compliantZones = CHILE_THERMAL_ZONES.filter((z) => u <= z.maxUMuro).map((z) => z.zone);
    const nonCompliantZones = CHILE_THERMAL_ZONES.filter((z) => u > z.maxUMuro).map((z) => z.zone);
    return {
      rt,
      u,
      sdTotalM,
      freeLayerRows,
      compliantZones,
      nonCompliantZones,
      note: `Estimación NCh853 / ISO 10456 para capas libres (flujo ${flowLabel.toLowerCase()}: Rsi=${rsi.toFixed(2).replace('.', ',')} + Rse=${rse.toFixed(2).replace('.', ',')}). Incluye λ, R de cámaras de aire, aislantes en cavidad (con corrección por puente térmico en acero/madera) y espesor equivalente de vapor Sd.`,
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
      : `Estimación preliminar NCh853 (flujo ${flowLabel.toLowerCase()}: Rsi=${rsi.toFixed(2).replace('.', ',')} + Rse=${rse.toFixed(2).replace('.', ',')}). Verifica la ficha exacta en el PDF oficial LOSCAT ED14-2026.`,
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
