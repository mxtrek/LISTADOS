import type { FreeLayerHatch } from '../types/assembly';

export interface HeterogeneousLayerSpec {
  id: string;
  hatch: FreeLayerHatch;
  /** Cavity depth in mm */
  thicknessMm: number;
  /** Center-to-center axis spacing in cm */
  spacingCm: number;
  /** Thermal resistance of the cavity/insulation path [m²·K/W] */
  rCavity: number;
  /** Thermal conductivity of the framing profile material [W/m·K] */
  lambdaProfile: number;
}

export interface HeterogeneousLayerResult {
  id: string;
  spacingCm: number;
  /** Area fraction occupied by the framing thermal bridge [0..1] */
  bridgeFraction: number;
  /** Thermal resistance of the framing path [m²·K/W] */
  rProfile: number;
  /** Isothermal (lower-limit) layer resistance [m²·K/W] */
  rIso: number;
  /** Equivalent homogeneous resistance allocated from combined R_T [m²·K/W] */
  rEquivalent: number;
  /** Effective correction factor rEquivalent / rCavity (1 when rCavity === 0) */
  effectiveFactor: number;
}

export interface HeterogeneousAssemblyResult {
  /** Total homogeneous resistance (including Rsi + Rse) [m²·K/W] */
  rHomogeneous: number;
  /** ISO 6946 upper limit R'_T (parallel heat flow paths) [m²·K/W] */
  rUpper: number;
  /** ISO 6946 lower limit R''_T (isothermal planes) [m²·K/W] */
  rLower: number;
  /** Combined total thermal resistance R_T = (R'_T + R''_T) / 2 [m²·K/W] */
  rTotal: number;
  layers: HeterogeneousLayerResult[];
}

export interface FramingGeometry {
  /** Effective heat-conducting web/stud width per profile axis [mm] */
  webWidthMm: number;
  /** Ratio of true conducting path length to layer depth (for slanted webs) */
  slantFactor: number;
  /** Default thermal conductivity [W/m·K] */
  defaultLambda: number;
  /** Default axis spacing [cm] */
  defaultSpacingCm: number;
}

/**
 * Physical cross-section parameters for thermal bridge modeling (NCh 853 / ISO 6946):
 * - steel_stud: 1 galvanized C-profile web, e = 0.85 mm, λ = 50 W/m·K
 * - steel_r35: 2 slanted webs, e = 0.85 mm each (1.70 mm total), slant √(35²+9.69²)/35 ≈ 1.038
 * - steel_r40: 2 slanted webs, e = 0.50 mm each (1.00 mm total), slant √(18²+4.4²)/18 ≈ 1.029
 * - wood_stud: 1 solid timber stud, nominal width 45 mm, default λ = 0.104 W/m·K (pino insigne)
 */
export function getFramingGeometry(hatch: FreeLayerHatch): FramingGeometry | null {
  switch (hatch) {
    case 'steel_stud':
      return {
        webWidthMm: 0.85,
        slantFactor: 1,
        defaultLambda: 50,
        defaultSpacingCm: 60,
      };
    case 'steel_r35':
      return {
        webWidthMm: 1.7,
        slantFactor: Math.hypot(35, 9.69) / 35,
        defaultLambda: 50,
        defaultSpacingCm: 40,
      };
    case 'steel_r40':
      return {
        webWidthMm: 1.0,
        slantFactor: Math.hypot(18, 4.4) / 18,
        defaultLambda: 50,
        defaultSpacingCm: 40,
      };
    case 'wood_stud':
      return {
        webWidthMm: 45,
        slantFactor: 1,
        defaultLambda: 0.104,
        defaultSpacingCm: 40,
      };
    default:
      return null;
  }
}

/**
 * NCh 853 / ISO 6946 combined method for assemblies containing one or more
 * heterogeneous framed layers spaced at `spacingCm`.
 *
 * - Upper limit R'_T: parallel heat flow paths across the full assembly thickness.
 * - Lower limit R''_T: isothermal planes assuming uniform temperature at every interface.
 * - Combined resistance: R_T = (R'_T + R''_T) / 2.
 */
export function solveHeterogeneousAssembly(
  rHomogeneous: number,
  framedLayers: HeterogeneousLayerSpec[]
): HeterogeneousAssemblyResult {
  const safeHom = Math.max(0, rHomogeneous);
  if (framedLayers.length === 0) {
    return {
      rHomogeneous: safeHom,
      rUpper: safeHom,
      rLower: safeHom,
      rTotal: safeHom,
      layers: [],
    };
  }

  interface PreparedLayer {
    spec: HeterogeneousLayerSpec;
    spacingCm: number;
    bridgeFraction: number;
    cavityFraction: number;
    rCavity: number;
    rProfile: number;
    rIso: number;
  }

  const prepared: PreparedLayer[] = framedLayers.map((spec) => {
    const geom = getFramingGeometry(spec.hatch);
    const depthM = Math.max(0, spec.thicknessMm) / 1000;
    const rCavity = Math.max(0, spec.rCavity);

    if (!geom || depthM <= 0) {
      return {
        spec,
        spacingCm: spec.spacingCm,
        bridgeFraction: 0,
        cavityFraction: 1,
        rCavity,
        rProfile: rCavity,
        rIso: rCavity,
      };
    }

    const spacingCm = spec.spacingCm > 0 ? spec.spacingCm : geom.defaultSpacingCm;
    const spacingMm = spacingCm * 10;
    const lambda =
      spec.lambdaProfile > 0 && Number.isFinite(spec.lambdaProfile)
        ? spec.lambdaProfile
        : geom.defaultLambda;
    const bridgeFraction = Math.max(0, Math.min(0.95, geom.webWidthMm / spacingMm));
    const cavityFraction = 1 - bridgeFraction;
    const rProfile = (depthM * geom.slantFactor) / lambda;

    let rIso = rCavity;
    if (rCavity > 0 && rProfile > 0 && bridgeFraction > 0) {
      rIso = 1 / (cavityFraction / rCavity + bridgeFraction / rProfile);
    } else if (rProfile <= 0 || rCavity <= 0) {
      rIso = Math.min(rCavity, rProfile);
    }

    return {
      spec,
      spacingCm,
      bridgeFraction,
      cavityFraction,
      rCavity,
      rProfile,
      rIso,
    };
  });

  // Lower limit R''_T (isothermal planes)
  const rIsoSum = prepared.reduce((s, p) => s + p.rIso, 0);
  const rLower = safeHom + rIsoSum;

  // Upper limit R'_T (parallel paths across Cartesian product; fallback for > 6 active layers)
  const activeIndices = prepared
    .map((p, i) => (p.bridgeFraction > 0 ? i : -1))
    .filter((i) => i >= 0);

  let rUpper = rLower;
  if (activeIndices.length > 0 && activeIndices.length <= 6) {
    const fixedHom =
      safeHom +
      prepared.reduce((s, p) => s + (p.bridgeFraction <= 0 ? p.rCavity : 0), 0);

    let invRUpper = 0;
    const totalCombos = 1 << activeIndices.length;
    for (let mask = 0; mask < totalCombos; mask += 1) {
      let pathFrac = 1;
      let pathR = fixedHom;
      for (let k = 0; k < activeIndices.length; k += 1) {
        const layer = prepared[activeIndices[k]];
        const useBridge = (mask & (1 << k)) !== 0;
        if (useBridge) {
          pathFrac *= layer.bridgeFraction;
          pathR += layer.rProfile;
        } else {
          pathFrac *= layer.cavityFraction;
          pathR += layer.rCavity;
        }
      }
      if (pathFrac > 0) {
        invRUpper += pathR > 0 ? pathFrac / pathR : 0;
      }
    }
    rUpper = invRUpper > 0 ? 1 / invRUpper : rLower;
  } else if (activeIndices.length > 6) {
    // Weighted two-path approximation for unusually large stacks (>6 framing layers)
    let allCavityR = safeHom;
    let allBridgeR = safeHom;
    let meanBridgeFrac = 0;
    for (const p of prepared) {
      allCavityR += p.rCavity;
      allBridgeR += p.bridgeFraction > 0 ? p.rProfile : p.rCavity;
      meanBridgeFrac = Math.max(meanBridgeFrac, p.bridgeFraction);
    }
    const inv =
      allCavityR > 0 && allBridgeR > 0
        ? (1 - meanBridgeFrac) / allCavityR + meanBridgeFrac / allBridgeR
        : 0;
    rUpper = inv > 0 ? 1 / inv : rLower;
  }

  // Ensure numerical stability (R'_T >= R''_T theoretically)
  if (rUpper < rLower) {
    rUpper = rLower;
  }

  const rTotal = (rUpper + rLower) / 2;
  const deltaR = Math.max(0, rTotal - rLower);

  // Allocate deltaR proportionally to each layer's bridging spread (rCavity - rIso)
  const weights = prepared.map((p) =>
    p.bridgeFraction > 0 ? Math.max(0, p.rCavity - p.rIso) : 0
  );
  const weightSum = weights.reduce((s, w) => s + w, 0);

  const layers: HeterogeneousLayerResult[] = prepared.map((p, i) => {
    let rEquivalent = p.rIso;
    if (p.bridgeFraction > 0 && deltaR > 0) {
      const share = weightSum > 0 ? weights[i] / weightSum : 1 / activeIndices.length;
      rEquivalent = Math.min(p.rCavity, p.rIso + deltaR * share);
    }
    const effectiveFactor = p.rCavity > 0 ? rEquivalent / p.rCavity : 1;
    return {
      id: p.spec.id,
      spacingCm: p.spacingCm,
      bridgeFraction: p.bridgeFraction,
      rProfile: p.rProfile,
      rIso: p.rIso,
      rEquivalent,
      effectiveFactor,
    };
  });

  return {
    rHomogeneous: safeHom,
    rUpper,
    rLower,
    rTotal,
    layers,
  };
}
