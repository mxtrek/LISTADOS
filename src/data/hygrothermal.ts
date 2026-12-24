import type { AssemblySpec, FreeLayer, FreeModeOptions, HygrothermalClimate } from '../types/assembly';
import { getAirCavityResistance, getLayerSdM } from './ditecMaterials';
import {
  LEGACY_CITY_ID_MAP,
  PPDA_AYSEN_REQUIREMENT,
  RES_1802_CITIES,
  RES_1802_CITY_MAP,
  RES_1802_INDOOR_DEFAULTS,
  RES_1802_MACROZONAS,
  type ClimateCityPreset,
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

export function resolveFreeModeOptions(spec: AssemblySpec): FreeModeOptions {
  return {
    verifyFire: spec.freeModeOptions?.verifyFire ?? DEFAULT_FREE_MODE_OPTIONS.verifyFire,
    verifyAcoustic: spec.freeModeOptions?.verifyAcoustic ?? DEFAULT_FREE_MODE_OPTIONS.verifyAcoustic,
    verifyThermal: spec.freeModeOptions?.verifyThermal ?? DEFAULT_FREE_MODE_OPTIONS.verifyThermal,
    hygrothermalCalc: spec.freeModeOptions?.hygrothermalCalc ?? DEFAULT_FREE_MODE_OPTIONS.hygrothermalCalc,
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

export interface WallMassClassification {
  kind: 'liviano' | 'pesado';
  label: 'Muro liviano' | 'Muro pesado';
  reason: string;
}

export interface PpdaCompliance {
  programName: string;
  reference: string;
  pdfFile: string;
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

  const wallMass = classifyWallMass(spec);
  const isLight = wallMass.kind === 'liviano';
  const maxU = isLight ? PPDA_AYSEN_REQUIREMENT.lightMaxU : PPDA_AYSEN_REQUIREMENT.heavyMaxU;
  const minRt = isLight ? PPDA_AYSEN_REQUIREMENT.lightMinRt : PPDA_AYSEN_REQUIREMENT.heavyMinRt;
  const minR100 = isLight
    ? PPDA_AYSEN_REQUIREMENT.lightMinR100
    : PPDA_AYSEN_REQUIREMENT.heavyMinR100;

  return {
    programName: PPDA_AYSEN_REQUIREMENT.programName,
    reference: PPDA_AYSEN_REQUIREMENT.reference,
    pdfFile: PPDA_AYSEN_REQUIREMENT.pdfFile,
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
  tempOutC: number;
  psatOutPa: number;
  pvOutPa: number;
  condensation: boolean;
}

export interface ThermalSectionRow {
  id: string;
  layerLabel: string;
  thicknessMm: number;
  thicknessM: number;
  isHeterogeneous: boolean;
  isExempt?: boolean;
  secADescription: string;
  secBDescription: string;
  rA: number;
  rB: number;
  rEq: number;
}

export interface ThermalCalculationBreakdown {
  isHeterogeneous: boolean;
  hasFraming: boolean;
  framingLayerName: string | null;
  studSpacingCm: number | null;
  studWidthMm: number | null;
  fA: number;
  fB: number;
  totalThicknessM: number;
  rsi: number;
  rse: number;
  rtSectionA: number;
  rtSectionB: number;
  rtUpperLimit: number;
  rtLowerLimit: number;
  rtFinal: number;
  uFinal: number;
  relativeErrorPct: number;
  errorValid: boolean;
  rows: ThermalSectionRow[];
}

export function getDefaultStudParams(hatch: 'steel_stud' | 'wood_stud'): {
  spacingCm: number;
  widthMm: number;
} {
  return hatch === 'steel_stud'
    ? { spacingCm: 40, widthMm: 40 }
    : { spacingCm: 60, widthMm: 45 };
}

export function computeFramingFractions(layer: FreeLayer): {
  spacingCm: number;
  widthMm: number;
  fA: number;
  fB: number;
} {
  const defaults =
    layer.hatch === 'steel_stud'
      ? getDefaultStudParams('steel_stud')
      : getDefaultStudParams('wood_stud');
  const spacingCm =
    layer.studSpacingCm && layer.studSpacingCm > 0
      ? layer.studSpacingCm
      : defaults.spacingCm;
  const widthMm =
    layer.studWidthMm && layer.studWidthMm > 0 ? layer.studWidthMm : defaults.widthMm;
  const fB = Math.max(0.01, Math.min(0.95, widthMm / (spacingCm * 10)));
  const fA = 1 - fB;
  return { spacingCm, widthMm, fA, fB };
}

export interface GlaserSectionResult {
  key: 'A' | 'B';
  name: string;
  rt: number;
  u: number;
  sdTotalM: number | 'inf' | null;
  hasInfiniteBarrier: boolean;
  interstitialExempt: boolean;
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

export interface HygrothermalResult {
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
  thermalBreakdown: ThermalCalculationBreakdown;
  sectionA: GlaserSectionResult;
  sectionB: GlaserSectionResult;
  failedSurfaceSection: 'A' | 'B' | 'ambas' | null;
  failedInterstitialSection: 'A' | 'B' | 'ambas' | null;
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

function runGlaserSection(
  key: 'A' | 'B',
  name: string,
  sectionLayers: FlatCalcLayer[],
  rsi: number,
  rse: number,
  tiC: number,
  teC: number,
  pviPa: number,
  pvePa: number
): GlaserSectionResult {
  const rtSection = rsi + rse + sectionLayers.reduce((s, l) => s + l.rValue, 0);
  const uSection = rtSection > 0 ? 1 / rtSection : 0;
  const deltaT = tiC - teC;

  // Surface condensation check (interior face) — Res. Ex. 1802 §1.1 (φsicr = 100%, moho opcional = 80%)
  const tsiC = rtSection > 0 ? tiC - (rsi * deltaT) / rtSection : tiC;
  const fRsi = Math.abs(deltaT) > 0.01 ? (tsiC - teC) / deltaT : 1;
  const psatTsiPa = saturationVaporPressurePa(tsiC);
  const hrsiPct = psatTsiPa > 0 ? Math.min(100, (pviPa / psatTsiPa) * 100) : 0;
  const hasSurfaceCond = pviPa >= psatTsiPa && deltaT > 0;
  const hasMoldRisk = !hasSurfaceCond && hrsiPct >= 80 && deltaT > 0;

  // Vapor resistance totals (Res. Ex. 1802 §1.3 & Nota p.3: μ = inf -> 1×10⁶)
  const firstInfIdx = sectionLayers.findIndex((l) => l.sdM === 'inf' || l.vaporMu === 'inf');
  const hasInfiniteBarrier = firstInfIdx !== -1;
  const interstitialExempt =
    sectionLayers.length > 0 &&
    (sectionLayers[0].sdM === 'inf' || sectionLayers[0].vaporMu === 'inf');

  const finiteSdTotal = sectionLayers.reduce(
    (s, l) => s + (typeof l.sdM === 'number' ? Math.max(0, l.sdM) : 0),
    0
  );
  const hasAnySd = sectionLayers.some((l) => l.sdM !== null);
  const sdTotalM: number | 'inf' | null = !hasAnySd
    ? null
    : hasInfiniteBarrier
    ? 'inf'
    : Math.round(finiteSdTotal * 1000) / 1000;

  const interfaces: GlaserInterface[] = [];
  let cumR = rsi;
  let cumSd = 0;

  const tempAt = (r: number) => (rtSection > 0 ? tiC - (r * deltaT) / rtSection : tiC);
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
  interfaces.push({
    index: 0,
    label: 'Sup. interior',
    cumR,
    cumSdM: 0,
    tempC: t0,
    psatPa: psat0,
    pvPa: pviPa,
    condensation: !interstitialExempt && pviPa > psat0 && deltaT > 0,
    excessPa: Math.max(0, pviPa - psat0),
  });

  const layerRows: HygrothermalLayerRow[] = [];

  sectionLayers.forEach((layer, idx) => {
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
    key,
    name,
    rt: rtSection,
    u: uSection,
    sdTotalM,
    hasInfiniteBarrier,
    interstitialExempt,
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
    hasInterstitialCondensation: !interstitialExempt && condensingInterfaces.length > 0,
    condensingInterfaces,
  };
}

export function computeHygrothermalAnalysis(
  spec: AssemblySpec,
  climate: HygrothermalClimate
): HygrothermalResult {
  // Res. Ex. 1802 ANEXO 2 — Muro (flujo de calor horizontal)
  const rsi = RES_1802_INDOOR_DEFAULTS.rsiMuro; // 0.13 m²K/W
  const rse = RES_1802_INDOOR_DEFAULTS.rse; // 0.04 m²K/W
  const tiC = Number.isFinite(climate.tiC) ? climate.tiC : RES_1802_INDOOR_DEFAULTS.tiC;
  const teC = Number.isFinite(climate.teC) ? climate.teC : 2.2;
  const hriPct = Math.max(
    0,
    Math.min(100, Number.isFinite(climate.hriPct) ? climate.hriPct : RES_1802_INDOOR_DEFAULTS.hriPct)
  );
  const hrePct = Math.max(0, Math.min(100, Number.isFinite(climate.hrePct) ? climate.hrePct : 92));

  const secALayers: FlatCalcLayer[] = [];
  const secBLayers: FlatCalcLayer[] = [];
  const exemptCladdingLayers: { id: string; label: string; thicknessMm: number }[] = [];
  const breakdownRows: ThermalSectionRow[] = [];
  const freeLayers = spec.freeLayers ?? [];

  let hasFraming = false;
  let framingLayerName: string | null = null;
  let primarySpacingCm: number | null = null;
  let primaryWidthMm: number | null = null;
  let primaryFA = 1;
  let primaryFB = 0;
  let sumRA = 0;
  let sumRB = 0;
  let sumREq = 0;
  let totalThicknessM = 0;

  const fmtMuTag = (mu: number | 'inf' | null | undefined): string => {
    if (mu === 'inf') return ', μ = ∞';
    if (typeof mu === 'number' && Number.isFinite(mu)) return `, μ = ${mu}`;
    return '';
  };

  freeLayers.forEach((layer, idx) => {
    const code = `C${idx + 1}`;
    const layerLabel = `Capa ${idx + 1}`;
    const thickMm = Math.max(0, layer.thicknessMm);
    const thickM = thickMm / 1000;

    if (layer.hygroExempt || layer.hatch === 'quadro_40x25') {
      exemptCladdingLayers.push({
        id: layer.id,
        label: `${code} · ${layer.name}`,
        thicknessMm: thickMm,
      });
      breakdownRows.push({
        id: layer.id,
        layerLabel,
        thicknessMm: thickMm,
        thicknessM: thickM,
        isHeterogeneous: false,
        isExempt: true,
        secADescription: `${layer.name} (Exento Res. Ex. 1802 §1.3)`,
        secBDescription: `${layer.name} (Exento Res. Ex. 1802 §1.3)`,
        rA: 0,
        rB: 0,
        rEq: 0,
      });
      return;
    }

    totalThicknessM += thickM;
    const isFraming = layer.hatch === 'steel_stud' || layer.hatch === 'wood_stud';
    const isCavity = isFraming || layer.hatch === 'air';

    if (isFraming) {
      const fr = computeFramingFractions(layer);
      if (!hasFraming) {
        hasFraming = true;
        framingLayerName = layer.name;
        primarySpacingCm = fr.spacingCm;
        primaryWidthMm = fr.widthMm;
        primaryFA = fr.fA;
        primaryFB = fr.fB;
      }

      const children = layer.children ?? [];
      let secAR = 0;
      const secAParts: string[] = [];

      if (children.length > 0) {
        let usedMm = 0;
        for (const child of children) {
          const childThick = Math.max(0, child.thicknessMm);
          usedMm += childThick;
          let childR = 0;
          if (child.lambdaWmK && child.lambdaWmK > 0 && childThick > 0) {
            childR = childThick / 1000 / child.lambdaWmK;
            secAParts.push(
              `${child.name} (${childThick} mm), λ = ${child.lambdaWmK} [W/mK]${fmtMuTag(child.vaporMu)}`
            );
          } else if (child.thermalR !== undefined && child.thermalR !== null) {
            childR = Math.max(0, child.thermalR);
            secAParts.push(
              `${child.name} (${childThick} mm), R = ${childR.toFixed(2)} [m²K/W]${fmtMuTag(child.vaporMu)}`
            );
          }
          secAR += childR;
          secALayers.push({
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

        const remMm = Math.max(0, thickMm - usedMm);
        if (remMm >= 5) {
          const airR = getAirCavityResistance(remMm);
          secAR += airR;
          secAParts.push(`Aire residual (${Math.round(remMm)} mm), R = ${airR.toFixed(2)} [m²K/W]`);
          secALayers.push({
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
        const airR = getAirCavityResistance(thickMm);
        secAR = airR;
        secAParts.push(`Cámara de aire no ventilada (${thickMm} mm), R = ${airR.toFixed(2)} [m²K/W]`);
        secALayers.push({
          id: layer.id,
          label: `${code} · ${layer.name} (cavidad)`,
          thicknessMm: thickMm,
          lambdaOrR: `R ${airR.toFixed(2)}`,
          rValue: airR,
          vaporMu: null,
          sdM: 0.01,
        });
      }

      const studLambda =
        layer.lambdaWmK && layer.lambdaWmK > 0
          ? layer.lambdaWmK
          : layer.hatch === 'steel_stud'
          ? 50
          : 0.104;
      const secBR = thickM > 0 && studLambda > 0 ? thickM / studLambda : 0;
      secBLayers.push({
        id: `${layer.id}-stud-b`,
        label: `${code} · ${layer.name}`,
        thicknessMm: thickMm,
        lambdaOrR: `λ ${studLambda}`,
        rValue: secBR,
        vaporMu: layer.vaporMu ?? null,
        sdM: getLayerSdM(layer),
      });
      const rEq =
        secAR > 0 && secBR > 0
          ? 1 / (fr.fA / secAR + fr.fB / secBR)
          : fr.fA * secAR + fr.fB * secBR;

      sumRA += secAR;
      sumRB += secBR;
      sumREq += rEq;

      breakdownRows.push({
        id: layer.id,
        layerLabel,
        thicknessMm: thickMm,
        thicknessM: thickM,
        isHeterogeneous: true,
        secADescription: secAParts.join(' + '),
        secBDescription: `${layer.name}, λ = ${studLambda} [W/mK]${fmtMuTag(layer.vaporMu)}`,
        rA: secAR,
        rB: secBR,
        rEq,
      });
      return;
    }

    if (isCavity) {
      // Pure air cavity (homogeneous)
      const children = layer.children ?? [];
      if (children.length > 0) {
        let usedMm = 0;
        let airLayerR = 0;
        const parts: string[] = [];
        for (const child of children) {
          const childThick = Math.max(0, child.thicknessMm);
          usedMm += childThick;
          let childR = 0;
          if (child.lambdaWmK && child.lambdaWmK > 0 && childThick > 0) {
            childR = childThick / 1000 / child.lambdaWmK;
            parts.push(`${child.name}, λ = ${child.lambdaWmK} [W/mK]${fmtMuTag(child.vaporMu)}`);
          } else if (child.thermalR !== undefined && child.thermalR !== null) {
            childR = Math.max(0, child.thermalR);
            parts.push(`${child.name}, R = ${childR.toFixed(2)} [m²K/W]${fmtMuTag(child.vaporMu)}`);
          }
          airLayerR += childR;
          const entry: FlatCalcLayer = {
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
          };
          secALayers.push(entry);
          secBLayers.push(entry);
        }
        const remMm = Math.max(0, thickMm - usedMm);
        if (remMm >= 5) {
          const remR = getAirCavityResistance(remMm);
          airLayerR += remR;
          parts.push(`Aire residual (${Math.round(remMm)} mm), R = ${remR.toFixed(2)} [m²K/W]`);
          const remEntry: FlatCalcLayer = {
            id: `${layer.id}-air-rem`,
            label: `${code} · Aire residual`,
            thicknessMm: Math.round(remMm * 10) / 10,
            lambdaOrR: `R ${remR.toFixed(2)}`,
            rValue: remR,
            vaporMu: null,
            sdM: 0.01,
            nested: true,
          };
          secALayers.push(remEntry);
          secBLayers.push(remEntry);
        }
        sumRA += airLayerR;
        sumRB += airLayerR;
        sumREq += airLayerR;
        const desc = parts.join(' + ');
        breakdownRows.push({
          id: layer.id,
          layerLabel,
          thicknessMm: thickMm,
          thicknessM: thickM,
          isHeterogeneous: false,
          secADescription: desc,
          secBDescription: desc,
          rA: airLayerR,
          rB: airLayerR,
          rEq: airLayerR,
        });
      } else {
        const airR = getAirCavityResistance(thickMm);
        const airEntry: FlatCalcLayer = {
          id: layer.id,
          label: `${code} · ${layer.name}`,
          thicknessMm: thickMm,
          lambdaOrR: `R ${airR.toFixed(2)}`,
          rValue: airR,
          vaporMu: null,
          sdM: layer.vaporSdM ?? 0.01,
        };
        secALayers.push(airEntry);
        secBLayers.push(airEntry);
        sumRA += airR;
        sumRB += airR;
        sumREq += airR;
        const desc = `${layer.name}, R = ${airR.toFixed(2)} [m²K/W]`;
        breakdownRows.push({
          id: layer.id,
          layerLabel,
          thicknessMm: thickMm,
          thicknessM: thickM,
          isHeterogeneous: false,
          secADescription: desc,
          secBDescription: desc,
          rA: airR,
          rB: airR,
          rEq: airR,
        });
      }
      return;
    }

    let rVal = 0;
    let lambdaOrR = '—';
    let desc = layer.name;
    if (layer.lambdaWmK && layer.lambdaWmK > 0 && thickMm > 0) {
      rVal = thickM / layer.lambdaWmK;
      lambdaOrR = `λ ${layer.lambdaWmK}`;
      desc = `${layer.name}, λ = ${layer.lambdaWmK} [W/mK]${fmtMuTag(layer.vaporMu)}`;
    } else if (layer.thermalR !== undefined && layer.thermalR !== null) {
      rVal = Math.max(0, layer.thermalR);
      lambdaOrR = `R ${rVal.toFixed(2)}`;
      desc = `${layer.name}, R = ${rVal.toFixed(2)} [m²K/W]${fmtMuTag(layer.vaporMu)}`;
    } else {
      desc = `${layer.name}${fmtMuTag(layer.vaporMu)}`;
    }
    const flatEntry: FlatCalcLayer = {
      id: layer.id,
      label: `${code} · ${layer.name}`,
      thicknessMm: thickMm,
      lambdaOrR,
      rValue: rVal,
      vaporMu: layer.vaporMu ?? null,
      sdM: getLayerSdM(layer),
    };
    secALayers.push(flatEntry);
    secBLayers.push(flatEntry);
    sumRA += rVal;
    sumRB += rVal;
    sumREq += rVal;
    breakdownRows.push({
      id: layer.id,
      layerLabel,
      thicknessMm: thickMm,
      thicknessM: thickM,
      isHeterogeneous: false,
      secADescription: desc,
      secBDescription: desc,
      rA: rVal,
      rB: rVal,
      rEq: rVal,
    });
  });

  // NCh 853 heterogeneous / homogeneous total thermal resistance
  const rtSectionA = rsi + rse + sumRA;
  const rtSectionB = rsi + rse + sumRB;
  const rtUpperLimit =
    hasFraming && rtSectionA > 0 && rtSectionB > 0
      ? 1 / (primaryFA / rtSectionA + primaryFB / rtSectionB)
      : rtSectionA;
  const rtLowerLimit = rsi + rse + sumREq;
  const rt = hasFraming ? (rtUpperLimit + rtLowerLimit) / 2 : rtSectionA;
  const u = rt > 0 ? 1 / rt : 0;
  const relativeErrorPct =
    hasFraming && rt > 0 ? (Math.abs(rtUpperLimit - rtLowerLimit) / (2 * rt)) * 100 : 0;

  const thermalBreakdown: ThermalCalculationBreakdown = {
    isHeterogeneous: hasFraming,
    hasFraming,
    framingLayerName,
    studSpacingCm: primarySpacingCm,
    studWidthMm: primaryWidthMm,
    fA: primaryFA,
    fB: primaryFB,
    totalThicknessM,
    rsi,
    rse,
    rtSectionA,
    rtSectionB,
    rtUpperLimit,
    rtLowerLimit,
    rtFinal: rt,
    uFinal: u,
    relativeErrorPct,
    errorValid: relativeErrorPct <= 20,
    rows: breakdownRows,
  };

  const psatTiPa = saturationVaporPressurePa(tiC);
  const psatTePa = saturationVaporPressurePa(teC);
  const pviPa = (hriPct / 100) * psatTiPa;
  const pvePa = (hrePct / 100) * psatTePa;
  const tDewIntC = dewPointFromVaporPa(pviPa);
  const tDewExtC = dewPointFromVaporPa(pvePa);

  // Run exact independent Glaser condensation analysis on Section A (Aislación) & Section B (Estructura)
  // per Res. Ex. 1802 §1.1 (al menos dos secciones: mayor Rt y menor Rt)
  const sectionA = runGlaserSection(
    'A',
    hasFraming ? 'Sección A · Aislación' : 'Sección única',
    secALayers,
    rsi,
    rse,
    tiC,
    teC,
    pviPa,
    pvePa
  );
  const sectionB = runGlaserSection(
    'B',
    hasFraming ? 'Sección B · Estructura' : 'Sección única',
    secBLayers,
    rsi,
    rse,
    tiC,
    teC,
    pviPa,
    pvePa
  );

  // Determine worst-case overall status across Section A and Section B
  const surfFailA = sectionA.surface.hasCondensation || sectionA.surface.hasMoldRisk;
  const surfFailB = sectionB.surface.hasCondensation || sectionB.surface.hasMoldRisk;
  const failedSurfaceSection: 'A' | 'B' | 'ambas' | null = hasFraming
    ? surfFailA && surfFailB
      ? 'ambas'
      : surfFailB
      ? 'B'
      : surfFailA
      ? 'A'
      : null
    : null;

  const intFailA = sectionA.hasInterstitialCondensation;
  const intFailB = sectionB.hasInterstitialCondensation;
  const failedInterstitialSection: 'A' | 'B' | 'ambas' | null = hasFraming
    ? intFailA && intFailB
      ? 'ambas'
      : intFailB
      ? 'B'
      : intFailA
      ? 'A'
      : null
    : null;

  // Worst surface metrics (lowest Tsi / highest HRsi — typically Section B framing thermal bridge)
  const worstSurface =
    hasFraming && sectionB.surface.tsiC < sectionA.surface.tsiC
      ? sectionB.surface
      : sectionA.surface;
  const overallHasSurfaceCond =
    sectionA.surface.hasCondensation || sectionB.surface.hasCondensation;
  const overallHasMoldRisk =
    !overallHasSurfaceCond &&
    (sectionA.surface.hasMoldRisk || sectionB.surface.hasMoldRisk);

  // Primary interstitial view fallback: show failing section if only one fails
  const primarySection =
    hasFraming && intFailB && !intFailA ? sectionB : sectionA;

  const combinedCondensing = hasFraming
    ? [...sectionA.condensingInterfaces, ...sectionB.condensingInterfaces]
    : sectionA.condensingInterfaces;

  return {
    rsi,
    rse,
    rt,
    u,
    sdTotalM: primarySection.sdTotalM,
    hasInfiniteBarrier: primarySection.hasInfiniteBarrier,
    interstitialExempt: sectionA.interstitialExempt && sectionB.interstitialExempt,
    climate: { ...climate, tiC, hriPct, teC, hrePct },
    pviPa,
    pvePa,
    psatTiPa,
    psatTePa,
    tDewIntC,
    tDewExtC,
    surface: {
      tsiC: worstSurface.tsiC,
      fRsi: worstSurface.fRsi,
      psatTsiPa: worstSurface.psatTsiPa,
      hrsiPct: worstSurface.hrsiPct,
      hasCondensation: overallHasSurfaceCond,
      hasMoldRisk: overallHasMoldRisk,
    },
    interfaces: primarySection.interfaces,
    layers: primarySection.layers,
    exemptCladdingLayers,
    hasInterstitialCondensation: intFailA || intFailB,
    condensingInterfaces: combinedCondensing,
    thermalBreakdown,
    sectionA,
    sectionB,
    failedSurfaceSection,
    failedInterstitialSection,
  };
}
