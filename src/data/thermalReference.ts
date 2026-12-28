import type { AssemblySpec } from '../types/assembly';
import { BOARD_MAP, CORE_MAP, INSULATION_MAP, getEffectiveSpacingCm } from './catalogOptions';
import { getAirCavityResistance, getLayerSdM } from './ditecMaterials';

import { OGUC_THERMAL_ZONES_2025 } from './res1802Cities';
import {
  getOgucLimitsForElement,
  resolveSurfaceResistances,
  resolveThermalElementType,
  type ThermalElementType,
} from './hygrothermal';
import {
  getFramingGeometry,
  solveHeterogeneousAssembly,
  type HeterogeneousLayerSpec,
} from '../utils/heterogeneousThermal';

export interface ThermalZoneReq {
  zone: string;
  label: string;
  maxUMuro: number; // W/m²K — D.S. N° 15 / Art. 4.1.10 OGUC Tabla 1 (muros perimetrales)
  minRtMuro: number; // m²K/W
  maxUTech: number; // W/m²K — Tabla 1 (techumbre)
  minRtTech: number; // m²K/W
  maxUPisoVent: number; // W/m²K — Tabla 1 (piso ventilado)
  minRtPisoVent: number; // m²K/W
  pdfSectionPage: number;
}

export const CHILE_THERMAL_ZONES: ThermalZoneReq[] = OGUC_THERMAL_ZONES_2025.map((z) => ({
  zone: z.zone,
  label: `Zona ${z.zone}`,
  maxUMuro: z.maxUMuro,
  minRtMuro: z.minRtMuro,
  maxUTech: z.maxUTech,
  minRtTech: z.minRtTech,
  maxUPisoVent: z.maxUPisoVent,
  minRtPisoVent: z.minRtPisoVent,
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
  elementType: ThermalElementType;
  elementLabel: string;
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
  const thermalElement = resolveThermalElementType(spec);
  let rTotal = rsi + rse;

  if (spec.mode === 'libres') {
    const layers = spec.freeLayers ?? [];
    const freeLayerRows: FreeLayerThermalRow[] = [];
    let sdSum = 0;
    let sdHasInf = false;
    let sdHasValue = false;
    let rHomogeneous = rsi + rse;

    const framedSpecs: HeterogeneousLayerSpec[] = [];
    const framedRowIndices = new Map<string, { indices: number[]; rawRs: number[]; label: string }>();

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
      const framingGeom = getFramingGeometry(layer.hatch);
      const isCavity = Boolean(framingGeom) || layer.hatch === 'air';

      if (isCavity) {
        const children = layer.children ?? [];
        const rawIndices: number[] = [];
        const rawRs: number[] = [];
        let cavityR = 0;

        if (children.length > 0) {
          let usedMm = 0;
          for (const child of children) {
            const childThick = Math.max(0, child.thicknessMm);
            usedMm += childThick;
            let childR = 0;
            if (child.lambdaWmK && child.lambdaWmK > 0 && childThick > 0) {
              childR = childThick / 1000 / child.lambdaWmK;
            } else if (child.thermalR !== undefined && child.thermalR !== null) {
              childR = Math.max(0, child.thermalR);
            }
            cavityR += childR;
            const childSd = getLayerSdM(child);
            addSd(childSd);
            rawIndices.push(freeLayerRows.length);
            rawRs.push(childR);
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
            rawIndices.push(freeLayerRows.length);
            rawRs.push(airR);
            freeLayerRows.push({
              id: `${layer.id}-air-rem`,
              label: `${code} · Aire residual`,
              thicknessMm: Math.round(remMm * 10) / 10,
              lambdaOrR: `R ${airR.toFixed(2)}`,
              rValue: Math.round(airR * 1000) / 1000,
              vaporMu: null,
              sdM: 0.01,
              nested: true,
            });
          }
        } else {
          const airR = getAirCavityResistance(layer.thicknessMm, heatFlow);
          cavityR = airR;
          const sd = layer.hatch === 'air' ? layer.vaporSdM ?? 0.01 : 0.01;
          addSd(sd);
          rawIndices.push(freeLayerRows.length);
          rawRs.push(airR);
          freeLayerRows.push({
            id: layer.id,
            label: `${code} · ${layer.name}`,
            thicknessMm: Math.max(0, layer.thicknessMm),
            lambdaOrR: `R ${airR.toFixed(2)}`,
            rValue: Math.round(airR * 1000) / 1000,
            vaporMu: null,
            sdM: sd,
          });
        }

        if (framingGeom && layer.thicknessMm > 0) {
          const spacingCm = getEffectiveSpacingCm(layer);
          framedSpecs.push({
            id: layer.id,
            hatch: layer.hatch,
            thicknessMm: Math.max(0, layer.thicknessMm),
            spacingCm,
            rCavity: cavityR,
            lambdaProfile:
              layer.lambdaWmK && layer.lambdaWmK > 0
                ? layer.lambdaWmK
                : framingGeom.defaultLambda,
          });
          framedRowIndices.set(layer.id, {
            indices: rawIndices,
            rawRs,
            label: `${code} @${spacingCm} cm`,
          });
        } else {
          rHomogeneous += cavityR;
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
      rHomogeneous += layerR;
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

    const het = solveHeterogeneousAssembly(rHomogeneous, framedSpecs);
    het.layers.forEach((res) => {
      const entry = framedRowIndices.get(res.id);
      if (!entry) return;
      entry.indices.forEach((rowIdx, k) => {
        const adjR = entry.rawRs[k] * res.effectiveFactor;
        freeLayerRows[rowIdx].rValue = Math.round(adjR * 1000) / 1000;
      });
    });
    rTotal = het.rTotal;

    const rt = Math.round(rTotal * 100) / 100;
    const u = Math.round((1 / rTotal) * 100) / 100;
    const sdTotalM: number | 'inf' | null = !sdHasValue
      ? null
      : sdHasInf
      ? 'inf'
      : Math.round(sdSum * 1000) / 1000;
    const compliantZones = CHILE_THERMAL_ZONES.filter(
      (z) => u <= getOgucLimitsForElement(z, thermalElement.type).maxU
    ).map((z) => z.zone);
    const nonCompliantZones = CHILE_THERMAL_ZONES.filter(
      (z) => u > getOgucLimitsForElement(z, thermalElement.type).maxU
    ).map((z) => z.zone);
    const hetNote =
      het.layers.length > 0
        ? ` Método combinado capas heterogéneas NCh 853 / ISO 6946 (R'T=${het.rUpper.toFixed(2).replace('.', ',')} · R"T=${het.rLower.toFixed(2).replace('.', ',')}, ${het.layers
            .map((l) => {
              const info = framedRowIndices.get(l.id);
              return `${info?.label ?? `@${l.spacingCm} cm`} fp=${(l.bridgeFraction * 100).toFixed(2).replace('.', ',')}%`;
            })
            .join(', ')}).`
        : '';
    return {
      rt,
      u,
      elementType: thermalElement.type,
      elementLabel: thermalElement.label,
      sdTotalM,
      freeLayerRows,
      compliantZones,
      nonCompliantZones,
      note: `Estimación NCh853 / ISO 10456 para capas libres (flujo ${flowLabel.toLowerCase()}: Rsi=${rsi.toFixed(2).replace('.', ',')} + Rse=${rse.toFixed(2).replace('.', ',')}).${hetNote} Incluye λ, R de cámaras de aire, aislantes en cavidad y espesor equivalente de vapor Sd.`,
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

  // Optional exterior EIFS (EPS lambda ~0.041)
  if (spec.eifsThicknessMm && spec.eifsThicknessMm > 0) {
    rTotal += spec.eifsThicknessMm / 1000 / 0.041;
  }

  let hetNote = '';
  if (isFramed) {
    const hatch = spec.coreType === 'acero' ? 'steel_stud' : 'wood_stud';
    const defaultSpacing = spec.coreType === 'acero' ? 60 : 40;
    const spacingCm = spec.spacingCm > 0 ? spec.spacingCm : defaultSpacing;
    const effectiveInsMm = spec.doubleInsulation
      ? spec.insulationThicknessMm * 2
      : spec.insulationThicknessMm;
    const hasIns = spec.insulationType !== 'ninguna' && effectiveInsMm > 0;
    const framedDepthMm =
      spec.studConfig === 'doble' ? spec.coreDepthMm * 2 : spec.coreDepthMm;
    const seriesExtraInsMm =
      spec.studConfig === 'zigzag' || spec.studConfig === 'trebolillo'
        ? Math.max(0, effectiveInsMm - spec.coreDepthMm)
        : 0;
    const framedInsMm = Math.max(0, effectiveInsMm - seriesExtraInsMm);

    if (seriesExtraInsMm > 0 && hasIns) {
      rTotal += seriesExtraInsMm / 1000 / insOpt.lambdaWmK;
    }
    if (spec.studConfig === 'doble') {
      rTotal += getAirCavityResistance(10, heatFlow);
    }

    let rCavity = 0;
    if (hasIns && framedInsMm > 0) {
      rCavity = framedInsMm / 1000 / insOpt.lambdaWmK;
      const remMm = Math.max(0, framedDepthMm - framedInsMm);
      if (remMm >= 5) {
        rCavity += getAirCavityResistance(remMm, heatFlow);
      }
    } else if (framedDepthMm > 0) {
      rCavity = getAirCavityResistance(framedDepthMm, heatFlow);
    }

    if (framedDepthMm > 0) {
      const het = solveHeterogeneousAssembly(rTotal, [
        {
          id: 'core',
          hatch,
          thicknessMm: framedDepthMm,
          spacingCm,
          rCavity,
          lambdaProfile: spec.coreType === 'acero' ? 50 : coreOpt.lambdaWmK,
        },
      ]);
      rTotal = het.rTotal;
      const l = het.layers[0];
      if (l) {
        hetNote = ` Método combinado capas heterogéneas NCh 853 / ISO 6946 (@${l.spacingCm} cm, fp=${(l.bridgeFraction * 100).toFixed(2).replace('.', ',')}%, R'T=${het.rUpper.toFixed(2).replace('.', ',')}, R"T=${het.rLower.toFixed(2).replace('.', ',')}).`;
      }
    }
  } else if (spec.coreType !== 'sin_nucleo' && spec.coreDepthMm > 0) {
    rTotal += spec.coreDepthMm / 1000 / coreOpt.lambdaWmK;
  }

  const rt = Math.round(rTotal * 100) / 100;
  const u = Math.round((1 / rTotal) * 100) / 100;

  const compliantZones = CHILE_THERMAL_ZONES.filter(
    (z) => u <= getOgucLimitsForElement(z, thermalElement.type).maxU
  ).map((z) => z.zone);
  const nonCompliantZones = CHILE_THERMAL_ZONES.filter(
    (z) => u > getOgucLimitsForElement(z, thermalElement.type).maxU
  ).map((z) => z.zone);

  return {
    rt,
    u,
    elementType: thermalElement.type,
    elementLabel: thermalElement.label,
    compliantZones,
    nonCompliantZones,
    note: isFramed
      ? `Estimación NCh853 (flujo ${flowLabel.toLowerCase()}: Rsi=${rsi.toFixed(2).replace('.', ',')} + Rse=${rse.toFixed(2).replace('.', ',')}).${hetNote} Verifica la ficha certificada en LOSCAT ED14-2026.`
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
