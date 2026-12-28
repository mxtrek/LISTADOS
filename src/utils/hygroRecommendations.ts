import type {
  AssemblySpec,
  FreeLayer,
  HygrothermalClimate,
} from '../types/assembly';
import { cloneFreeLayer } from '../data/catalogOptions';
import { FREE_MATERIAL_MAP, getLayerSdM, type DitecMaterialEntry } from '../data/ditecMaterials';
import {
  computeHygrothermalAnalysis,
  evaluatePpdaRequirement,
  findCityOrMacro,
  getOgucLimitsForElement,
  resolveThermalElementType,
  type HygrothermalResult,
} from '../data/hygrothermal';
import { OGUC_ZONE_MAP } from '../data/res1802Cities';

export type RecommendationCategory =
  | 'barrera_vapor'
  | 'membrana_exterior'
  | 'aumentar_aislacion'
  | 'agregar_aislacion'
  | 'combinada';

export interface HygroRecommendation {
  id: string;
  category: RecommendationCategory;
  title: string;
  placement: string;
  actionSummary: string;
  reason: string;
  nextSpec: AssemblySpec;
  preview: HygrothermalResult;
  meetsOguc: boolean | null;
  meetsPpda: boolean | null;
  fixesSurface: boolean;
  fixesMold: boolean;
  fixesInterstitial: boolean;
  solvesAllHygro: boolean;
  solvesAll: boolean;
  /** Lower = simpler / less disruptive */
  effortScore: number;
}

export interface RecommendationsBundle {
  hasSurfaceCond: boolean;
  hasMoldRisk: boolean;
  hasInterstitialCond: boolean;
  failsOguc: boolean;
  failsPpda: boolean;
  zoneLabel: string | null;
  maxUOguc: number | null;
  maxUPpda: number | null;
  ppdaLabel: string | null;
  recommendations: HygroRecommendation[];
}

function makeLayerFromMat(mat: DitecMaterialEntry, thicknessMm?: number): FreeLayer {
  return {
    id: `rec-${mat.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: mat.defaultName,
    thicknessMm: thicknessMm ?? mat.defaultThicknessMm,
    hatch: mat.hatch,
    materialId: mat.id,
    lambdaWmK: mat.lambdaWmK,
    thermalR: mat.thermalR ?? null,
    vaporMu: mat.vaporMu ?? null,
    vaporMuWet: mat.vaporMuWet ?? null,
    vaporSdM: mat.vaporSdM ?? null,
    hygroExempt: mat.hygroExempt ?? false,
  };
}

function cloneSpecWithLayers(spec: AssemblySpec, nextLayers: FreeLayer[]): AssemblySpec {
  return {
    ...spec,
    mode: 'libres',
    freeLayers: nextLayers.map((l) => cloneFreeLayer(l)),
  };
}

function describePosition(layers: FreeLayer[], insertIdx: number): string {
  if (layers.length === 0) return 'en la cara interior (Cara A)';
  if (insertIdx <= 0) {
    return `en la cara interior (Cara A), antes de ${layers[0].name}`;
  }
  if (insertIdx >= layers.length) {
    return `en la cara exterior (Cara B), después de ${layers[layers.length - 1].name}`;
  }
  return `entre ${layers[insertIdx - 1].name} y ${layers[insertIdx].name}`;
}

function isInteriorBoardLike(layer: FreeLayer): boolean {
  return (
    layer.hatch === 'gypsum' ||
    layer.hatch === 'gypsum_rf' ||
    layer.hatch === 'gypsum_rh' ||
    layer.hatch === 'cement' ||
    layer.hatch === 'silicate' ||
    layer.hatch === 'wood' ||
    layer.hatch === 'ceramic'
  );
}

function isExemptLayer(layer: FreeLayer): boolean {
  return Boolean(layer.hygroExempt || layer.hatch === 'quadro_40x25');
}

function isHighVaporResistance(layer: FreeLayer): boolean {
  if (isExemptLayer(layer)) return false;
  if (layer.vaporMu === 'inf') return true;
  const sd = getLayerSdM(layer);
  if (sd === 'inf') return true;
  if (typeof sd === 'number' && sd >= 3) return true;
  if (typeof layer.vaporMu === 'number' && layer.vaporMu >= 5000) return true;
  return false;
}

function isInsulationLayer(layer: FreeLayer): boolean {
  return layer.hatch === 'eps' || layer.hatch === 'batting';
}

function findExteriorEnvelopeInsertIndex(layers: FreeLayer[]): number {
  let idx = layers.length;
  while (idx > 0 && isExemptLayer(layers[idx - 1])) {
    idx -= 1;
  }
  // Also place insulation inside exterior ventilated air cavity if directly before exempt cladding
  if (idx > 0 && layers[idx - 1].hatch === 'air' && idx < layers.length) {
    idx -= 1;
  }
  return idx;
}

function evaluateCandidate(
  id: string,
  category: RecommendationCategory,
  title: string,
  placement: string,
  actionSummary: string,
  reason: string,
  nextSpec: AssemblySpec,
  baseResult: HygrothermalResult,
  climate: HygrothermalClimate,
  zoneMaxU: number | null,
  effortScore: number
): HygroRecommendation {
  const preview = computeHygrothermalAnalysis(nextSpec, climate);
  const meetsOguc = zoneMaxU !== null ? preview.u <= zoneMaxU + 1e-6 : null;
  const ppda = evaluatePpdaRequirement(nextSpec, climate.cityId, preview.u);
  const meetsPpda = ppda ? ppda.meets : null;

  const noSurf = !preview.surface.hasCondensation;
  const noMold = !preview.surface.hasMoldRisk;
  const noInt = !preview.hasInterstitialCondensation;

  const solvesAllHygro = noSurf && noMold && noInt;
  const solvesAll =
    solvesAllHygro &&
    (meetsOguc === null || meetsOguc) &&
    (meetsPpda === null || meetsPpda);

  return {
    id,
    category,
    title,
    placement,
    actionSummary,
    reason,
    nextSpec,
    preview,
    meetsOguc,
    meetsPpda,
    fixesSurface: baseResult.surface.hasCondensation && noSurf,
    fixesMold: baseResult.surface.hasMoldRisk && noMold,
    fixesInterstitial: baseResult.hasInterstitialCondensation && noInt,
    solvesAllHygro,
    solvesAll,
    effortScore,
  };
}

function pickThermalTarget(
  spec: AssemblySpec,
  climate: HygrothermalClimate,
  zoneMaxU: number | null
): number | null {
  const ppda = evaluatePpdaRequirement(spec, climate.cityId, 999);
  if (zoneMaxU !== null && ppda) return Math.min(zoneMaxU, ppda.maxU);
  if (ppda) return ppda.maxU;
  return zoneMaxU;
}

export function generateHygroRecommendations(
  spec: AssemblySpec,
  climate: HygrothermalClimate,
  baseResult: HygrothermalResult
): RecommendationsBundle {
  const loc = findCityOrMacro(climate.cityId);
  const zoneReq = loc.city ? OGUC_ZONE_MAP[loc.city.zone] : null;
  const thermalElement = resolveThermalElementType(spec);
  const maxUOguc = zoneReq ? getOgucLimitsForElement(zoneReq, thermalElement.type).maxU : null;
  const basePpda = evaluatePpdaRequirement(spec, climate.cityId, baseResult.u);

  const hasSurfaceCond = baseResult.surface.hasCondensation;
  const hasMoldRisk = baseResult.surface.hasMoldRisk;
  const hasInterstitialCond = baseResult.hasInterstitialCondensation;
  const failsOguc = maxUOguc !== null && baseResult.u > maxUOguc + 1e-6;
  const failsPpda = basePpda !== null && !basePpda.meets;

  const layers = spec.freeLayers ?? [];
  const candidates: HygroRecommendation[] = [];
  const seenIds = new Set<string>();

  const pushIfHelpful = (rec: HygroRecommendation) => {
    if (seenIds.has(rec.id)) return;
    // Accept candidates that solve everything or materially improve at least one failing aspect
    const improvedSurface = hasSurfaceCond && !rec.preview.surface.hasCondensation;
    const improvedMold = hasMoldRisk && !rec.preview.surface.hasMoldRisk;
    const improvedInterstitial =
      hasInterstitialCond && !rec.preview.hasInterstitialCondensation;
    const improvedU =
      (failsOguc || failsPpda) && rec.preview.u < baseResult.u - 0.01;
    const fewerCondPoints =
      hasInterstitialCond &&
      rec.preview.condensingInterfaces.length < baseResult.condensingInterfaces.length;

    if (
      rec.solvesAll ||
      rec.solvesAllHygro ||
      improvedSurface ||
      improvedMold ||
      improvedInterstitial ||
      improvedU ||
      fewerCondPoints
    ) {
      seenIds.add(rec.id);
      candidates.push(rec);
    }
  };

  // Reference materials from the existing library
  const matPE = FREE_MATERIAL_MAP['ditec-47-polietileno']; // μ = 151800, e = 0.2 mm
  const matPE50 = FREE_MATERIAL_MAP['iso5-pe-015']; // Sd = 50 m
  const matPE100 = FREE_MATERIAL_MAP['iso5-pe-025']; // Sd = 100 m
  const matAlu = FREE_MATERIAL_MAP['iso5-aluminio-005']; // Sd = 1500 m
  const matOil = FREE_MATERIAL_MAP['ditec-41-oleo-brillante']; // μ = 162400
  const matBreathable = FREE_MATERIAL_MAP['iso5-membrana-resp']; // Sd = 0.2 m
  const matEps20 = FREE_MATERIAL_MAP['ditec-09-eps-20']; // λ = 0.0384
  const matMineral = FREE_MATERIAL_MAP['ditec-28-lana-mineral-36'];

  // ------------------------------------------------------------------
  // 1) Vapor barriers on the warm / interior side (interstitial fix)
  // ------------------------------------------------------------------
  if (hasInterstitialCond && layers.length > 0) {
    const barrierMats: { mat: DitecMaterialEntry; title: string; effort: number }[] = [
      matPE
        ? { mat: matPE, title: 'Barrera de vapor de polietileno 0,2 mm', effort: 12 }
        : null,
      matPE50
        ? { mat: matPE50, title: 'Barrera de vapor polietileno 0,15 mm (Sd = 50 m)', effort: 13 }
        : null,
      matPE100
        ? { mat: matPE100, title: 'Barrera de vapor polietileno 0,25 mm (Sd = 100 m)', effort: 14 }
        : null,
      matAlu
        ? { mat: matAlu, title: 'Barrera de vapor aluminio 0,05 mm (Sd = 1500 m)', effort: 16 }
        : null,
      matOil
        ? { mat: matOil, title: 'Pintura óleo brillante (2 manos) en cara interior', effort: 11 }
        : null,
    ].filter((x): x is { mat: DitecMaterialEntry; title: string; effort: number } => Boolean(x));

    const firstIsBoard = isInteriorBoardLike(layers[0]);
    const insertPositions: { idx: number; note: string; bonus: number }[] = [];

    if (firstIsBoard && layers.length >= 2) {
      insertPositions.push({
        idx: 1,
        note: 'Detrás del revestimiento interior queda protegida de perforaciones y frena el vapor antes de la zona fría.',
        bonus: 0,
      });
    }
    insertPositions.push({
      idx: 0,
      note: 'Ubicada en la cara cálida interior (Cara A) bloquea el ingreso de humedad desde el recinto.',
      bonus: 1,
    });

    for (const pos of insertPositions) {
      for (const b of barrierMats) {
        // Skip paint behind a board (paint belongs on surface 0)
        if (b.mat.id === 'ditec-41-oleo-brillante' && pos.idx !== 0) continue;
        // Skip duplicate material already right there
        const alreadyThere =
          (layers[pos.idx] && layers[pos.idx].materialId === b.mat.id) ||
          (pos.idx > 0 && layers[pos.idx - 1].materialId === b.mat.id);
        if (alreadyThere) continue;

        const nextLayers = layers.map((l) => cloneFreeLayer(l));
        nextLayers.splice(pos.idx, 0, makeLayerFromMat(b.mat));
        const nextSpec = cloneSpecWithLayers(spec, nextLayers);
        const rec = evaluateCandidate(
          `vb-${b.mat.id}-${pos.idx}`,
          'barrera_vapor',
          b.title,
          `Insertar ${describePosition(layers, pos.idx)}`,
          `Agregar ${b.mat.defaultName} (${b.mat.defaultThicknessMm} mm)`,
          pos.note,
          nextSpec,
          baseResult,
          climate,
          maxUOguc,
          b.effort + pos.bonus
        );
        if (!rec.preview.hasInterstitialCondensation) {
          pushIfHelpful(rec);
        }
      }
    }

    // ----------------------------------------------------------------
    // 2) Replace or relocate vapor barriers trapped on cold side
    // ----------------------------------------------------------------
    const halfIdx = Math.max(1, Math.floor(layers.length / 2));
    layers.forEach((layer, idx) => {
      if (idx < halfIdx) return;
      if (!isHighVaporResistance(layer)) return;

      // Option 2a: replace cold-side vapor blocker with breathable membrane
      if (matBreathable) {
        const nextLayers = layers.map((l) => cloneFreeLayer(l));
        nextLayers[idx] = makeLayerFromMat(matBreathable);
        const nextSpec = cloneSpecWithLayers(spec, nextLayers);
        pushIfHelpful(
          evaluateCandidate(
            `rep-breath-${idx}`,
            'membrana_exterior',
            `Reemplazar ${layer.name} por membrana respirable`,
            `En la posición de ${layer.name} (lado exterior / frío)`,
            `Cambiar ${layer.name} por Membrana respirable (Sd = 0,2 m)`,
            'Una capa poco permeable en el lado frío atrapa el vapor dentro del muro. Al volverla respirable se facilita el secado hacia el exterior.',
            nextSpec,
            baseResult,
            climate,
            maxUOguc,
            15
          )
        );
      }

      // Option 2b: relocate cold-side vapor barrier to the warm interior side
      const targetIdx = isInteriorBoardLike(layers[0]) ? 1 : 0;
      if (targetIdx < idx) {
        const nextLayers = layers.map((l) => cloneFreeLayer(l));
        const [moved] = nextLayers.splice(idx, 1);
        nextLayers.splice(targetIdx, 0, moved);
        const nextSpec = cloneSpecWithLayers(spec, nextLayers);
        pushIfHelpful(
          evaluateCandidate(
            `move-vb-${idx}`,
            'membrana_exterior',
            `Mover ${layer.name} hacia el lado interior`,
            `Trasladar ${describePosition(layers, targetIdx)}`,
            `Reubicar ${layer.name} desde la cara fría a la cara cálida`,
            'Los frenos o barreras de vapor deben ubicarse siempre en el lado interior cálido para evitar condensación detrás de ellos.',
            nextSpec,
            baseResult,
            climate,
            maxUOguc,
            14
          )
        );
      }
    });
  }

  // ------------------------------------------------------------------
  // 3) Increase existing insulation thickness (top-level or nested)
  // ------------------------------------------------------------------
  const existingInsPositions: {
    parentIdx: number;
    childIdx: number | null;
    layer: FreeLayer;
    maxThick: number;
    cavityCap: number | null;
  }[] = [];

  layers.forEach((layer, idx) => {
    if (isInsulationLayer(layer)) {
      existingInsPositions.push({
        parentIdx: idx,
        childIdx: null,
        layer,
        maxThick: 240,
        cavityCap: null,
      });
    } else if (
      (layer.hatch === 'steel_stud' ||
        layer.hatch === 'steel_r35' ||
        layer.hatch === 'steel_r40' ||
        layer.hatch === 'wood_stud') &&
      layer.children
    ) {
      layer.children.forEach((child, cIdx) => {
        if (isInsulationLayer(child)) {
          existingInsPositions.push({
            parentIdx: idx,
            childIdx: cIdx,
            layer: child,
            maxThick: 200,
            cavityCap: layer.thicknessMm,
          });
        }
      });
    }
  });

  const bestInsulationSpecs: HygroRecommendation[] = [];

  for (const ins of existingInsPositions) {
    const startThick = Math.max(10, Math.round(ins.layer.thicknessMm / 10) * 10);
    const steps = [20, 30, 40, 50, 60, 80, 100, 120, 140];
    let pickedOneForAll = false;
    let pickedOneForHygro = false;

    for (const delta of steps) {
      const nextThick = startThick + delta;
      if (nextThick > ins.maxThick) break;

      const nextLayers = layers.map((l) => cloneFreeLayer(l));
      let actionSummary = `Aumentar ${ins.layer.name} de ${ins.layer.thicknessMm} mm a ${nextThick} mm`;
      let placement = `En capa existente ${ins.layer.name}`;

      if (ins.childIdx !== null) {
        const parent = nextLayers[ins.parentIdx];
        const child = parent.children?.[ins.childIdx];
        if (!child) continue;
        child.thicknessMm = nextThick;
        if (ins.cavityCap !== null && nextThick > ins.cavityCap) {
          parent.thicknessMm = nextThick;
          actionSummary = `Aumentar estructura (${parent.name}) y ${child.name} de ${ins.layer.thicknessMm} mm a ${nextThick} mm`;
          placement = `En cavidad de ${parent.name}`;
        } else {
          placement = `Dentro de ${parent.name}`;
        }
      } else {
        nextLayers[ins.parentIdx].thicknessMm = nextThick;
      }

      const nextSpec = cloneSpecWithLayers(spec, nextLayers);
      const rec = evaluateCandidate(
        `inc-ins-${ins.parentIdx}-${ins.childIdx ?? 'top'}-${nextThick}`,
        'aumentar_aislacion',
        `Aumentar ${ins.layer.name} a ${nextThick} mm`,
        placement,
        actionSummary,
        'Mayor espesor aislante eleva la temperatura superficial interior (evitando moho y condensación superficial), mantiene más cálida la estructura y reduce el valor U.',
        nextSpec,
        baseResult,
        climate,
        maxUOguc,
        18 + Math.round(delta / 10)
      );

      if (rec.solvesAll && !pickedOneForAll) {
        pickedOneForAll = true;
        pushIfHelpful(rec);
        bestInsulationSpecs.push(rec);
        break;
      }
      if (rec.solvesAllHygro && !pickedOneForHygro && !failsOguc && !failsPpda) {
        pickedOneForHygro = true;
        pushIfHelpful(rec);
        bestInsulationSpecs.push(rec);
        break;
      }
      if (
        (hasSurfaceCond || hasMoldRisk) &&
        !rec.preview.surface.hasCondensation &&
        !rec.preview.surface.hasMoldRisk &&
        !pickedOneForHygro
      ) {
        pickedOneForHygro = true;
        pushIfHelpful(rec);
        bestInsulationSpecs.push(rec);
      }
      if (
        (failsOguc || failsPpda) &&
        rec.meetsOguc !== false &&
        rec.meetsPpda !== false &&
        bestInsulationSpecs.length < 2
      ) {
        bestInsulationSpecs.push(rec);
        pushIfHelpful(rec);
        if (rec.solvesAll) break;
      }
    }
  }

  // ------------------------------------------------------------------
  // 4) Add new exterior insulation (EPS 20 kg/m³ or Lana mineral 36)
  // ------------------------------------------------------------------
  const needsThermalOrSurface =
    hasSurfaceCond || hasMoldRisk || failsOguc || failsPpda || hasInterstitialCond;

  if (needsThermalOrSurface && layers.length > 0) {
    const extIdx = findExteriorEnvelopeInsertIndex(layers);
    const insOptions = [
      matEps20 ? { mat: matEps20, label: 'EPS 20 kg/m³', baseEffort: 28 } : null,
      matMineral ? { mat: matMineral, label: 'Lana mineral 36 kg/m³', baseEffort: 32 } : null,
    ].filter((x): x is { mat: DitecMaterialEntry; label: string; baseEffort: number } => Boolean(x));

    const thicknesses = [30, 50, 80, 100, 120, 140, 160, 180];
    for (const opt of insOptions) {
      let addedSolvedAll = false;
      let addedSolvedHygro = false;
      for (const th of thicknesses) {
        const nextLayers = layers.map((l) => cloneFreeLayer(l));
        nextLayers.splice(extIdx, 0, makeLayerFromMat(opt.mat, th));
        const nextSpec = cloneSpecWithLayers(spec, nextLayers);
        const rec = evaluateCandidate(
          `add-ext-${opt.mat.id}-${th}`,
          'agregar_aislacion',
          `Agregar ${opt.label} (${th} mm) exterior`,
          `Insertar ${describePosition(layers, extIdx)}`,
          `Añadir ${opt.mat.defaultName} de ${th} mm por el lado exterior`,
          'Aislar por el exterior (envolvente continua) mantiene el muro estructural cálido, elimina condensación superficial/moho y mejora el valor U.',
          nextSpec,
          baseResult,
          climate,
          maxUOguc,
          opt.baseEffort + Math.round(th / 20)
        );

        if (rec.solvesAll && !addedSolvedAll) {
          addedSolvedAll = true;
          pushIfHelpful(rec);
          bestInsulationSpecs.push(rec);
          break;
        }
        if (rec.solvesAllHygro && !addedSolvedHygro) {
          addedSolvedHygro = true;
          pushIfHelpful(rec);
          bestInsulationSpecs.push(rec);
          if (!failsOguc && !failsPpda) break;
        }
      }
    }
  }

  // ------------------------------------------------------------------
  // 5) Combined solutions when single changes don't fix everything
  // ------------------------------------------------------------------
  const hasFullSolver = candidates.some((c) => c.solvesAll);
  if (!hasFullSolver && layers.length > 0) {
    const comboBarrier = matPE ?? matPE50 ?? matPE100;
    const baseCandidates = bestInsulationSpecs.slice(0, 3);

    if (comboBarrier) {
      for (const insRec of baseCandidates) {
        const insLayers = insRec.nextSpec.freeLayers ?? [];
        if (insLayers.length === 0) continue;
        const posIdx = isInteriorBoardLike(insLayers[0]) && insLayers.length >= 2 ? 1 : 0;
        const alreadyHas =
          insLayers[posIdx]?.materialId === comboBarrier.id ||
          (posIdx > 0 && insLayers[posIdx - 1]?.materialId === comboBarrier.id);
        if (alreadyHas) continue;

        const nextLayers = insLayers.map((l) => cloneFreeLayer(l));
        nextLayers.splice(posIdx, 0, makeLayerFromMat(comboBarrier));
        const nextSpec = cloneSpecWithLayers(spec, nextLayers);
        const rec = evaluateCandidate(
          `combo-${insRec.id}-${comboBarrier.id}`,
          'combinada',
          `${insRec.title} + ${comboBarrier.defaultName}`,
          `${insRec.placement} · barrera ${describePosition(insLayers, posIdx)}`,
          `${insRec.actionSummary} y agregar ${comboBarrier.defaultName} en lado interior`,
          'Combina mayor aislación térmica (para controlar temperatura superficial y valor U) con barrera de vapor interior (para evitar condensación intersticial).',
          nextSpec,
          baseResult,
          climate,
          maxUOguc,
          insRec.effortScore + 6
        );
        if (rec.solvesAll || rec.solvesAllHygro) {
          pushIfHelpful(rec);
        }
      }
    }
  }

  // Sort: complete solutions first -> hygro-only solutions -> partial improvements -> lowest effort
  candidates.sort((a, b) => {
    if (a.solvesAll !== b.solvesAll) return a.solvesAll ? -1 : 1;
    if (a.solvesAllHygro !== b.solvesAllHygro) return a.solvesAllHygro ? -1 : 1;
    const aFixed = (a.fixesSurface ? 2 : 0) + (a.fixesMold ? 1 : 0) + (a.fixesInterstitial ? 2 : 0);
    const bFixed = (b.fixesSurface ? 2 : 0) + (b.fixesMold ? 1 : 0) + (b.fixesInterstitial ? 2 : 0);
    if (aFixed !== bFixed) return bFixed - aFixed;
    if (a.effortScore !== b.effortScore) return a.effortScore - b.effortScore;
    return a.preview.u - b.preview.u;
  });

  // Deduplicate similar titles & keep top 6 actionable proposals
  const finalList = candidates.slice(0, 6);

  // If thermal requirement failed and target U wasn't surfaced yet, note it clearly
  void pickThermalTarget(spec, climate, maxUOguc);

  return {
    hasSurfaceCond,
    hasMoldRisk,
    hasInterstitialCond,
    failsOguc,
    failsPpda,
    zoneLabel: zoneReq ? `Zona ${zoneReq.zone}` : null,
    maxUOguc,
    maxUPpda: basePpda ? basePpda.maxU : null,
    ppdaLabel: basePpda ? basePpda.elementLabel : null,
    recommendations: finalList,
  };
}
