import type {
  AdjacentBoundary,
  AssemblySpec,
  FreeLayerHatch,
  FreeModeOptions,
  HeatFlowDirection,
  HygrothermalClimate,
  WallCategory,
} from '../types/assembly';
import { getEffectiveSpacingCm, isHorizontalCategory } from './catalogOptions';
import { getAirCavityResistance, getLayerSdM } from './ditecMaterials';
import {
  getFramingGeometry,
  solveHeterogeneousAssembly,
  type HeterogeneousLayerSpec,
} from '../utils/heterogeneousThermal';
import {
  LEGACY_CITY_ID_MAP,
  PPDA_AYSEN_REQUIREMENT,
  RES_1802_CITIES,
  RES_1802_CITY_MAP,
  RES_1802_INDOOR_DEFAULTS,
  RES_1802_MACROZONAS,
  type ClimateCityPreset,
  type OgucThermalZoneReq,
} from './res1802Cities';

export type { ClimateCityPreset };
export const CHILE_CLIMATE_CITIES: ClimateCityPreset[] = RES_1802_CITIES;

export const DEFAULT_FREE_MODE_OPTIONS: FreeModeOptions = {
  verifyFire: false,
  verifyAcoustic: false,
  verifyThermal: false,
  hygrothermalCalc: true,
};

export const DEFAULT_CLIMATE: HygrothermalClimate = {
  cityId: 'd_santiago',
  tiC: RES_1802_INDOOR_DEFAULTS.tiC, // 19 °C (Res. Ex. 1802 §1.2)
  hriPct: RES_1802_INDOOR_DEFAULTS.hriPct, // 75% (Res. Ex. 1802 §1.2)
  teC: 2.2, // Santiago Zona D (Res. Ex. 1802 Anexo 1)
  hrePct: 92, // Santiago Zona D (Res. Ex. 1802 Anexo 1)
};

export interface SurfaceResistancesInfo {
  heatFlow: HeatFlowDirection;
  adjacentBoundary: AdjacentBoundary;
  rsi: number;
  rse: number;
  label: string;
}

export const HEAT_FLOW_OPTIONS: {
  value: HeatFlowDirection;
  label: string;
  shortLabel: string;
  description: string;
  rsi: number;
  rseExterior: number;
}[] = [
  {
    value: 'horizontal',
    label: 'Flujo horizontal (Muro)',
    shortLabel: 'Horizontal',
    description: 'Paramento vertical',
    rsi: RES_1802_INDOOR_DEFAULTS.rsiMuro,
    rseExterior: RES_1802_INDOOR_DEFAULTS.rse,
  },
  {
    value: 'ascendente',
    label: 'Flujo ascendente (Techumbre / Cielo)',
    shortLabel: 'Ascendente ↑',
    description: 'Calor hacia arriba',
    rsi: RES_1802_INDOOR_DEFAULTS.rsiAscendente,
    rseExterior: RES_1802_INDOOR_DEFAULTS.rse,
  },
  {
    value: 'descendente',
    label: 'Flujo descendente (Piso / Losa)',
    shortLabel: 'Descendente ↓',
    description: 'Calor hacia abajo',
    rsi: RES_1802_INDOOR_DEFAULTS.rsiDescendente,
    rseExterior: RES_1802_INDOOR_DEFAULTS.rse,
  },
];

export function inferHeatFlowFromCategory(category: WallCategory): HeatFlowDirection {
  if (category === 'techumbre' || category === 'cielo') return 'ascendente';
  if (category === 'losa' || category === 'entrepiso') return 'descendente';
  return 'horizontal';
}

export function resolveSurfaceResistances(spec: AssemblySpec): SurfaceResistancesInfo {
  const opts = spec.freeModeOptions;
  const heatFlow: HeatFlowDirection =
    opts?.heatFlow === 'horizontal' ||
    opts?.heatFlow === 'ascendente' ||
    opts?.heatFlow === 'descendente'
      ? opts.heatFlow
      : inferHeatFlowFromCategory(spec.category);

  const adjacentBoundary: AdjacentBoundary =
    opts?.adjacentBoundary === 'interior' ? 'interior' : 'exterior';

  const rsi =
    heatFlow === 'ascendente'
      ? RES_1802_INDOOR_DEFAULTS.rsiAscendente
      : heatFlow === 'descendente'
      ? RES_1802_INDOOR_DEFAULTS.rsiDescendente
      : RES_1802_INDOOR_DEFAULTS.rsiMuro;

  const rse = adjacentBoundary === 'interior' ? rsi : RES_1802_INDOOR_DEFAULTS.rse;

  const label =
    heatFlow === 'ascendente'
      ? 'Ascendente'
      : heatFlow === 'descendente'
      ? 'Descendente'
      : 'Horizontal';

  return { heatFlow, adjacentBoundary, rsi, rse, label };
}

export function resolveFreeModeOptions(spec: AssemblySpec): FreeModeOptions {
  return {
    verifyFire: spec.freeModeOptions?.verifyFire ?? DEFAULT_FREE_MODE_OPTIONS.verifyFire,
    verifyAcoustic: spec.freeModeOptions?.verifyAcoustic ?? DEFAULT_FREE_MODE_OPTIONS.verifyAcoustic,
    verifyThermal: spec.freeModeOptions?.verifyThermal ?? DEFAULT_FREE_MODE_OPTIONS.verifyThermal,
    hygrothermalCalc: spec.freeModeOptions?.hygrothermalCalc ?? DEFAULT_FREE_MODE_OPTIONS.hygrothermalCalc,
    ...(spec.freeModeOptions?.heatFlow ? { heatFlow: spec.freeModeOptions.heatFlow } : {}),
    ...(spec.freeModeOptions?.adjacentBoundary
      ? { adjacentBoundary: spec.freeModeOptions.adjacentBoundary }
      : {}),
  };
}

export function resolveClimate(spec: AssemblySpec): HygrothermalClimate {
  const c = spec.climate;
  if (!c) return DEFAULT_CLIMATE;
  const mappedId = LEGACY_CITY_ID_MAP[c.cityId] ?? c.cityId;
  if (mappedId !== c.cityId && RES_1802_CITY_MAP[mappedId]) {
    const preset = RES_1802_CITY_MAP[mappedId];
    return {
      cityId: preset.id,
      tiC: preset.tiC,
      hriPct: preset.hriPct,
      teC: preset.teC,
      hrePct: preset.hrePct,
    };
  }
  return c;
}

export function findCityOrMacro(cityId: string): {
  kind: 'city' | 'macro' | 'custom';
  city?: ClimateCityPreset;
  label: string;
  zoneLabel?: string;
} {
  const mapped = LEGACY_CITY_ID_MAP[cityId] ?? cityId;
  const city = RES_1802_CITY_MAP[mapped];
  if (city) {
    return { kind: 'city', city, label: city.label, zoneLabel: `Zona ${city.zoneLabel}` };
  }
  const macro = RES_1802_MACROZONAS.find((m) => m.id === cityId);
  if (macro) {
    return { kind: 'macro', label: macro.label };
  }
  return { kind: 'custom', label: 'Personalizada' };
}

export type ThermalElementType = 'muro' | 'techumbre' | 'piso_ventilado';

export interface ThermalElementInfo {
  type: ThermalElementType;
  label: string;
  shortLabel: string;
}

/**
 * Classifies an assembly as techumbre (horizontal with exterior above / ascending heat flow),
 * piso ventilado (horizontal with exterior below / descending heat flow), or muro.
 */
export function resolveThermalElementType(spec: AssemblySpec): ThermalElementInfo {
  const surf = resolveSurfaceResistances(spec);
  const isHoriz =
    isHorizontalCategory(spec.category) ||
    surf.heatFlow === 'ascendente' ||
    surf.heatFlow === 'descendente';

  if (isHoriz && surf.adjacentBoundary === 'exterior') {
    if (surf.heatFlow === 'descendente') {
      return {
        type: 'piso_ventilado',
        label: 'Piso ventilado',
        shortLabel: 'Piso vent.',
      };
    }
    if (surf.heatFlow === 'ascendente') {
      return {
        type: 'techumbre',
        label: 'Techumbre',
        shortLabel: 'Techumbre',
      };
    }
  }

  return {
    type: 'muro',
    label: 'Muros perimetrales',
    shortLabel: 'Muro',
  };
}

export function getOgucLimitsForElement(
  zoneReq: Pick<
    OgucThermalZoneReq,
    'maxUMuro' | 'minRtMuro' | 'maxUTech' | 'minRtTech' | 'maxUPisoVent' | 'minRtPisoVent'
  >,
  elementType: ThermalElementType
): { maxU: number; minRt: number; label: string; shortLabel: string } {
  if (elementType === 'techumbre') {
    return {
      maxU: zoneReq.maxUTech,
      minRt: zoneReq.minRtTech,
      label: 'Techumbre',
      shortLabel: 'Techumbre',
    };
  }
  if (elementType === 'piso_ventilado') {
    return {
      maxU: zoneReq.maxUPisoVent,
      minRt: zoneReq.minRtPisoVent,
      label: 'Piso ventilado',
      shortLabel: 'Piso vent.',
    };
  }
  return {
    maxU: zoneReq.maxUMuro,
    minRt: zoneReq.minRtMuro,
    label: 'Muros perimetrales',
    shortLabel: 'Muro',
  };
}

export interface WallMassClassification {
  kind: 'liviano' | 'pesado';
  label: 'Muro liviano' | 'Muro pesado';
  reason: string;
}

export interface PpdaCompliance {
  programName: string;
  reference: string;
  pdfFile: string;
  elementType: ThermalElementType;
  elementLabel: string;
  elementReason: string;
  wallMass: WallMassClassification;
  maxU: number;
  minRt: number;
  minR100: number;
  meets: boolean;
}

/**
 * Classifies a wall assembly as Muro pesado (concrete/masonry) or Muro liviano
 * (wood/steel stud framing, SIP/EPS panels, etc.) per PPDA Art. 18 footnotes.
 */
export function classifyWallMass(spec: AssemblySpec): WallMassClassification {
  if (spec.mode === 'libres') {
    const freeLayers = (spec.freeLayers ?? []).filter(
      (l) => !l.hygroExempt && l.hatch !== 'quadro_40x25'
    );
    const heavyLayer = freeLayers.find(
      (l) => (l.hatch === 'concrete' || l.hatch === 'brick') && l.thicknessMm >= 50
    );
    if (heavyLayer) {
      return {
        kind: 'pesado',
        label: 'Muro pesado',
        reason: heavyLayer.hatch === 'concrete' ? 'Contiene hormigón' : 'Contiene albañilería',
      };
    }
    return {
      kind: 'liviano',
      label: 'Muro liviano',
      reason: 'Tabiquería, entramado metálico/madera o panel liviano',
    };
  }

  if (
    spec.coreType === 'hormigon' ||
    spec.coreType === 'albanileria' ||
    spec.coreType === 'bloque_hormigon' ||
    spec.coreType === 'icf'
  ) {
    return {
      kind: 'pesado',
      label: 'Muro pesado',
      reason: 'Hormigón armado, albañilería o bloque macizo',
    };
  }

  return {
    kind: 'liviano',
    label: 'Muro liviano',
    reason: 'Tabiquería de madera, perfiles metálicos o panel SIP/EPS',
  };
}

export function evaluatePpdaRequirement(
  spec: AssemblySpec,
  cityId: string,
  uValue: number
): PpdaCompliance | null {
  const mapped = LEGACY_CITY_ID_MAP[cityId] ?? cityId;
  if (!PPDA_AYSEN_REQUIREMENT.cityIds.includes(mapped)) return null;

  const element = resolveThermalElementType(spec);
  const wallMass = classifyWallMass(spec);

  let maxU: number;
  let minRt: number;
  let minR100: number;
  let elementLabel: string;
  let elementReason: string;

  if (element.type === 'techumbre') {
    maxU = PPDA_AYSEN_REQUIREMENT.techMaxU;
    minRt = PPDA_AYSEN_REQUIREMENT.techMinRt;
    minR100 = PPDA_AYSEN_REQUIREMENT.techMinR100;
    elementLabel = 'Techumbre';
    elementReason = 'Elemento horizontal con exterior arriba (Tabla N° 11 y N° 12)';
  } else if (element.type === 'piso_ventilado') {
    maxU = PPDA_AYSEN_REQUIREMENT.pisoVentMaxU;
    minRt = PPDA_AYSEN_REQUIREMENT.pisoVentMinRt;
    minR100 = PPDA_AYSEN_REQUIREMENT.pisoVentMinR100;
    elementLabel = 'Piso ventilado';
    elementReason = 'Elemento horizontal con exterior abajo (Tabla N° 11 y N° 12)';
  } else {
    const isLight = wallMass.kind === 'liviano';
    maxU = isLight ? PPDA_AYSEN_REQUIREMENT.lightMaxU : PPDA_AYSEN_REQUIREMENT.heavyMaxU;
    minRt = isLight ? PPDA_AYSEN_REQUIREMENT.lightMinRt : PPDA_AYSEN_REQUIREMENT.heavyMinRt;
    minR100 = isLight
      ? PPDA_AYSEN_REQUIREMENT.lightMinR100
      : PPDA_AYSEN_REQUIREMENT.heavyMinR100;
    elementLabel = wallMass.label;
    elementReason = wallMass.reason;
  }

  return {
    programName: PPDA_AYSEN_REQUIREMENT.programName,
    reference: PPDA_AYSEN_REQUIREMENT.reference,
    pdfFile: PPDA_AYSEN_REQUIREMENT.pdfFile,
    elementType: element.type,
    elementLabel,
    elementReason,
    wallMass,
    maxU,
    minRt,
    minR100,
    meets: uValue <= maxU + 1e-6,
  };
}

/**
 * Saturation vapor pressure Psat(T) in Pascals [Pa] per ISO 13788 / NCh 1973.
 */
export function saturationVaporPressurePa(tempC: number): number {
  if (tempC >= 0) {
    return 610.5 * Math.exp((17.269 * tempC) / (237.3 + tempC));
  }
  return 610.5 * Math.exp((21.875 * tempC) / (265.5 + tempC));
}

/**
 * Dew-point temperature [°C] from actual vapor pressure [Pa] (inverse Magnus).
 */
export function dewPointFromVaporPa(pvPa: number): number {
  if (pvPa <= 1) return -40;
  const ln = Math.log(pvPa / 610.5);
  const tAbove = (237.3 * ln) / (17.269 - ln);
  if (tAbove >= 0) return tAbove;
  return (265.5 * ln) / (21.875 - ln);
}

export interface GlaserInterface {
  index: number;
  label: string;
  cumR: number;
  cumSdM: number | 'inf';
  tempC: number;
  psatPa: number;
  pvPa: number;
  condensation: boolean;
  excessPa: number;
}

export interface HygrothermalLayerRow {
  id: string;
  label: string;
  thicknessMm: number;
  lambdaOrR: string;
  rValue: number;
  vaporMu: number | 'inf' | null;
  sdM: number | 'inf' | null;
  nested?: boolean;
  hatch?: FreeLayerHatch;
  tempOutC: number;
  psatOutPa: number;
  pvOutPa: number;
  condensation: boolean;
}

export interface HygrothermalResult {
  heatFlow: HeatFlowDirection;
  adjacentBoundary: AdjacentBoundary;
  rsi: number;
  rse: number;
  rt: number;
  u: number;
  sdTotalM: number | 'inf' | null;
  hasInfiniteBarrier: boolean;
  interstitialExempt: boolean;
  climate: HygrothermalClimate;
  pviPa: number;
  pvePa: number;
  psatTiPa: number;
  psatTePa: number;
  tDewIntC: number;
  tDewExtC: number;
  surface: {
    tsiC: number;
    fRsi: number;
    psatTsiPa: number;
    hrsiPct: number;
    hasCondensation: boolean;
    hasMoldRisk: boolean;
  };
  interfaces: GlaserInterface[];
  layers: HygrothermalLayerRow[];
  exemptCladdingLayers: { id: string; label: string; thicknessMm: number }[];
  hasInterstitialCondensation: boolean;
  condensingInterfaces: GlaserInterface[];
}

interface FlatCalcLayer {
  id: string;
  label: string;
  thicknessMm: number;
  lambdaOrR: string;
  rValue: number;
  vaporMu: number | 'inf' | null;
  sdM: number | 'inf' | null;
  nested?: boolean;
  hatch?: FreeLayerHatch;
}

export function computeHygrothermalAnalysis(
  spec: AssemblySpec,
  climate: HygrothermalClimate
): HygrothermalResult {
  // NCh 853 / Res. Ex. 1802 ANEXO 2 — Resistencias superficiales según dirección del flujo de calor
  const { heatFlow, adjacentBoundary, rsi, rse } = resolveSurfaceResistances(spec);
  const tiC = Number.isFinite(climate.tiC) ? climate.tiC : RES_1802_INDOOR_DEFAULTS.tiC;
  const teC = Number.isFinite(climate.teC) ? climate.teC : 2.2;
  const hriPct = Math.max(
    0,
    Math.min(100, Number.isFinite(climate.hriPct) ? climate.hriPct : RES_1802_INDOOR_DEFAULTS.hriPct)
  );
  const hrePct = Math.max(0, Math.min(100, Number.isFinite(climate.hrePct) ? climate.hrePct : 92));

  const flatLayers: FlatCalcLayer[] = [];
  const exemptCladdingLayers: { id: string; label: string; thicknessMm: number }[] = [];
  const freeLayers = spec.freeLayers ?? [];
  const framedSpecs: HeterogeneousLayerSpec[] = [];
  const framedFlatIndices = new Map<string, { indices: number[]; rawRs: number[] }>();
  let rHomogeneous = rsi + rse;

  freeLayers.forEach((layer, idx) => {
    const code = `C${idx + 1}`;
    if (layer.hygroExempt || layer.hatch === 'quadro_40x25') {
      exemptCladdingLayers.push({
        id: layer.id,
        label: `${code} · ${layer.name}`,
        thicknessMm: Math.max(0, layer.thicknessMm),
      });
      return;
    }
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
          rawIndices.push(flatLayers.length);
          rawRs.push(childR);
          flatLayers.push({
            id: child.id,
            label: `${code} ↳ ${child.name}`,
            thicknessMm: childThick,
            lambdaOrR:
              child.lambdaWmK && child.lambdaWmK > 0
                ? `λ ${child.lambdaWmK}`
                : `R ${(child.thermalR ?? 0).toFixed(2)}`,
            rValue: childR,
            vaporMu: child.vaporMu ?? null,
            sdM: getLayerSdM(child),
            nested: true,
            hatch: child.hatch,
          });
        }

        const remMm = Math.max(0, layer.thicknessMm - usedMm);
        if (remMm >= 5) {
          const airR = getAirCavityResistance(remMm, heatFlow);
          cavityR += airR;
          rawIndices.push(flatLayers.length);
          rawRs.push(airR);
          flatLayers.push({
            id: `${layer.id}-air-rem`,
            label: `${code} · Aire residual`,
            thicknessMm: Math.round(remMm * 10) / 10,
            lambdaOrR: `R ${airR.toFixed(2)}`,
            rValue: airR,
            vaporMu: null,
            sdM: 0.01,
            nested: true,
            hatch: 'air',
          });
        }
      } else {
        const airR = getAirCavityResistance(layer.thicknessMm, heatFlow);
        cavityR = airR;
        rawIndices.push(flatLayers.length);
        rawRs.push(airR);
        flatLayers.push({
          id: layer.id,
          label: `${code} · ${layer.name}`,
          thicknessMm: Math.max(0, layer.thicknessMm),
          lambdaOrR: `R ${airR.toFixed(2)}`,
          rValue: airR,
          vaporMu: null,
          sdM: layer.hatch === 'air' ? layer.vaporSdM ?? 0.01 : 0.01,
          hatch: layer.hatch,
        });
      }

      if (framingGeom && layer.thicknessMm > 0) {
        framedSpecs.push({
          id: layer.id,
          hatch: layer.hatch,
          thicknessMm: Math.max(0, layer.thicknessMm),
          spacingCm: getEffectiveSpacingCm(layer),
          rCavity: cavityR,
          lambdaProfile:
            layer.lambdaWmK && layer.lambdaWmK > 0
              ? layer.lambdaWmK
              : framingGeom.defaultLambda,
        });
        framedFlatIndices.set(layer.id, { indices: rawIndices, rawRs });
      } else {
        rHomogeneous += cavityR;
      }
      return;
    }

    let rVal = 0;
    let lambdaOrR = '—';
    if (layer.lambdaWmK && layer.lambdaWmK > 0 && layer.thicknessMm > 0) {
      rVal = layer.thicknessMm / 1000 / layer.lambdaWmK;
      lambdaOrR = `λ ${layer.lambdaWmK}`;
    } else if (layer.thermalR !== undefined && layer.thermalR !== null) {
      rVal = Math.max(0, layer.thermalR);
      lambdaOrR = `R ${rVal.toFixed(2)}`;
    }
    rHomogeneous += rVal;
    flatLayers.push({
      id: layer.id,
      label: `${code} · ${layer.name}`,
      thicknessMm: Math.max(0, layer.thicknessMm),
      lambdaOrR,
      rValue: rVal,
      vaporMu: layer.vaporMu ?? null,
      sdM: getLayerSdM(layer),
      hatch: layer.hatch,
    });
  });

  const het = solveHeterogeneousAssembly(rHomogeneous, framedSpecs);
  het.layers.forEach((res) => {
    const entry = framedFlatIndices.get(res.id);
    if (!entry) return;
    entry.indices.forEach((rowIdx, k) => {
      flatLayers[rowIdx].rValue = entry.rawRs[k] * res.effectiveFactor;
    });
  });

  const rt = rsi + rse + flatLayers.reduce((s, l) => s + l.rValue, 0);
  const u = rt > 0 ? 1 / rt : 0;

  const psatTiPa = saturationVaporPressurePa(tiC);
  const psatTePa = saturationVaporPressurePa(teC);
  const pviPa = (hriPct / 100) * psatTiPa;
  const pvePa = (hrePct / 100) * psatTePa;
  const tDewIntC = dewPointFromVaporPa(pviPa);
  const tDewExtC = dewPointFromVaporPa(pvePa);

  // Surface condensation check (interior face) — Res. Ex. 1802 §1.1 (φsicr = 100%, moho opcional = 80%)
  const deltaT = tiC - teC;
  const tsiC = rt > 0 ? tiC - (rsi * deltaT) / rt : tiC;
  const fRsi = Math.abs(deltaT) > 0.01 ? (tsiC - teC) / deltaT : 1;
  const psatTsiPa = saturationVaporPressurePa(tsiC);
  const hrsiPct = psatTsiPa > 0 ? Math.min(100, (pviPa / psatTsiPa) * 100) : 0;
  const hasSurfaceCond = pviPa >= psatTsiPa && deltaT > 0;
  const hasMoldRisk = !hasSurfaceCond && hrsiPct >= 80 && deltaT > 0;

  // Vapor resistance totals (Res. Ex. 1802 §1.3 & Nota p.3: μ = inf -> 1×10⁶)
  const firstInfIdx = flatLayers.findIndex((l) => l.sdM === 'inf' || l.vaporMu === 'inf');
  const hasInfiniteBarrier = firstInfIdx !== -1;
  const interstitialExempt =
    flatLayers.length > 0 && (flatLayers[0].sdM === 'inf' || flatLayers[0].vaporMu === 'inf');

  const finiteSdTotal = flatLayers.reduce(
    (s, l) => s + (typeof l.sdM === 'number' ? Math.max(0, l.sdM) : 0),
    0
  );
  const hasAnySd = flatLayers.some((l) => l.sdM !== null);
  const sdTotalM: number | 'inf' | null = !hasAnySd
    ? null
    : hasInfiniteBarrier
    ? 'inf'
    : Math.round(finiteSdTotal * 1000) / 1000;

  // Build Glaser interfaces from Interior surface (0) through Exterior surface (n)
  const interfaces: GlaserInterface[] = [];
  let cumR = rsi;
  let cumSd = 0;

  const tempAt = (r: number) => (rt > 0 ? tiC - (r * deltaT) / rt : tiC);
  const pvAt = (layerIdxCompleted: number, sdAccum: number): number => {
    if (hasInfiniteBarrier) {
      return layerIdxCompleted <= firstInfIdx ? pviPa : pvePa;
    }
    if (finiteSdTotal <= 0) {
      return pviPa;
    }
    const frac = Math.min(1, Math.max(0, sdAccum / finiteSdTotal));
    return pviPa - (pviPa - pvePa) * frac;
  };

  // Interface 0: Interior surface (Cara A)
  const t0 = tempAt(cumR);
  const psat0 = saturationVaporPressurePa(t0);
  const pv0 = pviPa;
  interfaces.push({
    index: 0,
    label: 'Sup. interior',
    cumR,
    cumSdM: 0,
    tempC: t0,
    psatPa: psat0,
    pvPa: pv0,
    condensation: pv0 > psat0 && deltaT > 0,
    excessPa: Math.max(0, pv0 - psat0),
  });

  const layerRows: HygrothermalLayerRow[] = [];

  flatLayers.forEach((layer, idx) => {
    cumR += layer.rValue;
    if (typeof layer.sdM === 'number') {
      cumSd += Math.max(0, layer.sdM);
    }
    const passedInf = hasInfiniteBarrier && idx >= firstInfIdx;
    const tOut = tempAt(cumR);
    const psatOut = saturationVaporPressurePa(tOut);
    const pvOut = pvAt(idx + 1, cumSd);
    const isCond = !interstitialExempt && pvOut > psatOut && deltaT > 0;

    interfaces.push({
      index: idx + 1,
      label: layer.label,
      cumR,
      cumSdM: passedInf ? 'inf' : cumSd,
      tempC: tOut,
      psatPa: psatOut,
      pvPa: pvOut,
      condensation: isCond,
      excessPa: Math.max(0, pvOut - psatOut),
    });

    layerRows.push({
      id: layer.id,
      label: layer.label,
      thicknessMm: layer.thicknessMm,
      lambdaOrR: layer.lambdaOrR,
      rValue: layer.rValue,
      vaporMu: layer.vaporMu,
      sdM: layer.sdM,
      nested: layer.nested,
      hatch: layer.hatch,
      tempOutC: tOut,
      psatOutPa: psatOut,
      pvOutPa: pvOut,
      condensation: isCond,
    });
  });

  const condensingInterfaces = interstitialExempt
    ? []
    : interfaces.filter((i) => i.condensation);

  return {
    heatFlow,
    adjacentBoundary,
    rsi,
    rse,
    rt,
    u,
    sdTotalM,
    hasInfiniteBarrier,
    interstitialExempt,
    climate: { ...climate, tiC, hriPct, teC, hrePct },
    pviPa,
    pvePa,
    psatTiPa,
    psatTePa,
    tDewIntC,
    tDewExtC,
    surface: {
      tsiC,
      fRsi,
      psatTsiPa,
      hrsiPct,
      hasCondensation: hasSurfaceCond,
      hasMoldRisk,
    },
    interfaces,
    layers: layerRows,
    exemptCladdingLayers,
    hasInterstitialCondensation: !interstitialExempt && condensingInterfaces.length > 0,
    condensingInterfaces,
  };
}
