import type { AssemblySpec, FreeModeOptions, HygrothermalClimate } from '../types/assembly';
import { getAirCavityResistance, getLayerSdM } from './ditecMaterials';

export interface ClimateCityPreset {
  id: string;
  label: string;
  zone: string;
  tiC: number;
  hriPct: number;
  teC: number;
  hrePct: number;
  note: string;
}

export const CHILE_CLIMATE_CITIES: ClimateCityPreset[] = [
  { id: 'arica', label: 'Arica', zone: 'Z1', tiC: 20, hriPct: 60, teC: 14.0, hrePct: 78, note: 'Mes crítico invierno' },
  { id: 'antofagasta', label: 'Antofagasta', zone: 'Z1', tiC: 20, hriPct: 60, teC: 12.2, hrePct: 78, note: 'Mes crítico invierno' },
  { id: 'la_serena', label: 'La Serena', zone: 'Z2', tiC: 20, hriPct: 60, teC: 9.2, hrePct: 85, note: 'Mes crítico invierno' },
  { id: 'valparaiso', label: 'Valparaíso / Viña del Mar', zone: 'Z2', tiC: 20, hriPct: 60, teC: 9.5, hrePct: 82, note: 'Mes crítico invierno' },
  { id: 'santiago', label: 'Santiago', zone: 'Z3', tiC: 20, hriPct: 60, teC: 4.0, hrePct: 85, note: 'Mes crítico invierno' },
  { id: 'rancagua', label: 'Rancagua', zone: 'Z3', tiC: 20, hriPct: 60, teC: 3.5, hrePct: 88, note: 'Mes crítico invierno' },
  { id: 'talca', label: 'Talca', zone: 'Z4', tiC: 20, hriPct: 60, teC: 3.2, hrePct: 89, note: 'Mes crítico invierno' },
  { id: 'concepcion', label: 'Concepción', zone: 'Z4', tiC: 20, hriPct: 60, teC: 6.2, hrePct: 88, note: 'Mes crítico invierno' },
  { id: 'temuco', label: 'Temuco', zone: 'Z5', tiC: 20, hriPct: 60, teC: 3.6, hrePct: 90, note: 'Mes crítico invierno' },
  { id: 'valdivia', label: 'Valdivia', zone: 'Z5', tiC: 20, hriPct: 60, teC: 4.2, hrePct: 92, note: 'Mes crítico invierno' },
  { id: 'puerto_montt', label: 'Puerto Montt', zone: 'Z5', tiC: 20, hriPct: 60, teC: 4.5, hrePct: 90, note: 'Mes crítico invierno' },
  { id: 'coyhaique', label: 'Coyhaique', zone: 'Z7', tiC: 20, hriPct: 60, teC: 0.2, hrePct: 88, note: 'Mes crítico invierno' },
  { id: 'punta_arenas', label: 'Punta Arenas', zone: 'Z7', tiC: 20, hriPct: 60, teC: -0.6, hrePct: 86, note: 'Mes crítico invierno' },
];

export const DEFAULT_FREE_MODE_OPTIONS: FreeModeOptions = {
  verifyFire: false,
  verifyAcoustic: false,
  verifyThermal: false,
  hygrothermalCalc: true,
};

export const DEFAULT_CLIMATE: HygrothermalClimate = {
  cityId: 'santiago',
  tiC: 20,
  hriPct: 60,
  teC: 4.0,
  hrePct: 85,
};

export function resolveFreeModeOptions(spec: AssemblySpec): FreeModeOptions {
  return {
    verifyFire: spec.freeModeOptions?.verifyFire ?? DEFAULT_FREE_MODE_OPTIONS.verifyFire,
    verifyAcoustic: spec.freeModeOptions?.verifyAcoustic ?? DEFAULT_FREE_MODE_OPTIONS.verifyAcoustic,
    verifyThermal: spec.freeModeOptions?.verifyThermal ?? DEFAULT_FREE_MODE_OPTIONS.verifyThermal,
    hygrothermalCalc: spec.freeModeOptions?.hygrothermalCalc ?? DEFAULT_FREE_MODE_OPTIONS.hygrothermalCalc,
  };
}

export function resolveClimate(spec: AssemblySpec): HygrothermalClimate {
  return spec.climate ?? DEFAULT_CLIMATE;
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
  tempOutC: number;
  psatOutPa: number;
  pvOutPa: number;
  condensation: boolean;
}

export interface HygrothermalResult {
  rsi: number;
  rse: number;
  rt: number;
  u: number;
  sdTotalM: number | 'inf' | null;
  hasInfiniteBarrier: boolean;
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
}

export function computeHygrothermalAnalysis(
  spec: AssemblySpec,
  climate: HygrothermalClimate
): HygrothermalResult {
  const rsi = 0.12;
  const rse = 0.05;
  const tiC = Number.isFinite(climate.tiC) ? climate.tiC : 20;
  const teC = Number.isFinite(climate.teC) ? climate.teC : 4;
  const hriPct = Math.max(0, Math.min(100, Number.isFinite(climate.hriPct) ? climate.hriPct : 60));
  const hrePct = Math.max(0, Math.min(100, Number.isFinite(climate.hrePct) ? climate.hrePct : 85));

  const flatLayers: FlatCalcLayer[] = [];
  const freeLayers = spec.freeLayers ?? [];

  freeLayers.forEach((layer, idx) => {
    const code = `C${idx + 1}`;
    const isCavity =
      layer.hatch === 'steel_stud' || layer.hatch === 'wood_stud' || layer.hatch === 'air';

    if (isCavity) {
      const children = layer.children ?? [];
      if (children.length > 0) {
        const bridgeFactor =
          layer.hatch === 'steel_stud' ? 0.72 : layer.hatch === 'wood_stud' ? 0.88 : 1;
        let usedMm = 0;

        for (const child of children) {
          const childThick = Math.max(0, child.thicknessMm);
          usedMm += childThick;
          let childR = 0;
          if (child.lambdaWmK && child.lambdaWmK > 0 && childThick > 0) {
            childR = (childThick / 1000 / child.lambdaWmK) * bridgeFactor;
          } else if (child.thermalR !== undefined && child.thermalR !== null) {
            childR = Math.max(0, child.thermalR) * bridgeFactor;
          }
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
          });
        }

        const remMm = Math.max(0, layer.thicknessMm - usedMm);
        if (remMm >= 5) {
          const airR = getAirCavityResistance(remMm);
          flatLayers.push({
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
      } else {
        const airR = getAirCavityResistance(layer.thicknessMm);
        flatLayers.push({
          id: layer.id,
          label: `${code} · ${layer.name}`,
          thicknessMm: Math.max(0, layer.thicknessMm),
          lambdaOrR: `R ${airR.toFixed(2)}`,
          rValue: airR,
          vaporMu: null,
          sdM: layer.hatch === 'air' ? layer.vaporSdM ?? 0.01 : 0.01,
        });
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
    flatLayers.push({
      id: layer.id,
      label: `${code} · ${layer.name}`,
      thicknessMm: Math.max(0, layer.thicknessMm),
      lambdaOrR,
      rValue: rVal,
      vaporMu: layer.vaporMu ?? null,
      sdM: getLayerSdM(layer),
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

  // Surface condensation check (interior face)
  const deltaT = tiC - teC;
  const tsiC = rt > 0 ? tiC - (rsi * deltaT) / rt : tiC;
  const fRsi = Math.abs(deltaT) > 0.01 ? (tsiC - teC) / deltaT : 1;
  const psatTsiPa = saturationVaporPressurePa(tsiC);
  const hrsiPct = psatTsiPa > 0 ? Math.min(100, (pviPa / psatTsiPa) * 100) : 0;
  const hasSurfaceCond = pviPa >= psatTsiPa && deltaT > 0;
  const hasMoldRisk = !hasSurfaceCond && hrsiPct >= 80 && deltaT > 0;

  // Vapor resistance totals
  const firstInfIdx = flatLayers.findIndex((l) => l.sdM === 'inf');
  const hasInfiniteBarrier = firstInfIdx !== -1;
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
      // Fallback proportionally to thermal resistance if no Sd data defined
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
    const isCond = pvOut > psatOut && deltaT > 0;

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
      tempOutC: tOut,
      psatOutPa: psatOut,
      pvOutPa: pvOut,
      condensation: isCond,
    });
  });

  const condensingInterfaces = interfaces.filter((i) => i.condensation);

  return {
    rsi,
    rse,
    rt,
    u,
    sdTotalM,
    hasInfiniteBarrier,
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
    hasInterstitialCondensation: condensingInterfaces.length > 0,
    condensingInterfaces,
  };
}
