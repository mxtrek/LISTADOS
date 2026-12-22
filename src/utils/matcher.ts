import type {
  AcousticSolution,
  AssemblySpec,
  BoardLayer,
  CoreType,
  FireSolution,
  InsulationType,
  MatchBreakdown,
  MatchLevel,
  MatchResult,
  StudConfig,
} from '../types/assembly';
import { BOARD_MAP, CORE_MAP, INSULATION_MAP, formatBoardsSummary } from '../data/catalogOptions';

const WOOL_FAMILY: Set<InsulationType> = new Set([
  'lana_vidrio',
  'lana_mineral',
  'lana_roca',
  'lana_pet',
]);

const FOAM_FAMILY: Set<InsulationType> = new Set(['eps', 'pir']);

function isSameBoardFamily(a: BoardLayer, b: BoardLayer): boolean {
  const famA = BOARD_MAP[a.type]?.family;
  const famB = BOARD_MAP[b.type]?.family;
  return Boolean(famA && famB && famA === famB);
}

function scoreSingleFace(specFace: BoardLayer[], solFace: BoardLayer[]): {
  points: number;
  countExact: boolean;
  exactAll: boolean;
} {
  const maxPts = 19;
  if (specFace.length === 0 && solFace.length === 0) {
    return { points: maxPts, countExact: true, exactAll: true };
  }
  if (specFace.length === 0 || solFace.length === 0) {
    return { points: 0, countExact: false, exactAll: false };
  }

  const countDiff = Math.abs(specFace.length - solFace.length);
  const countPts = countDiff === 0 ? 5 : countDiff === 1 ? 1.5 : 0;

  // Compare layers order-preserving first, then fallback to sorted by type+thickness
  const computeLayerPts = (a: BoardLayer[], b: BoardLayer[]) => {
    const slots = Math.max(a.length, b.length);
    const perSlot = 14 / slots;
    let total = 0;
    let allExact = a.length === b.length;

    for (let i = 0; i < slots; i++) {
      const la = a[i];
      const lb = b[i];
      if (!la || !lb) {
        allExact = false;
        continue;
      }
      const typeScore =
        la.type === lb.type ? 0.7 : isSameBoardFamily(la, lb) ? 0.42 : 0;
      const tDiff = Math.abs(la.thicknessMm - lb.thicknessMm);
      const thickScore =
        tDiff <= 0.5 ? 0.3 : tDiff <= 2.5 ? 0.2 : tDiff <= 5 ? 0.1 : 0;

      if (la.type !== lb.type || tDiff > 0.5) {
        allExact = false;
      }
      total += perSlot * (typeScore + thickScore);
    }
    return { total, allExact };
  };

  const ordered = computeLayerPts(specFace, solFace);
  const sortLayers = (arr: BoardLayer[]) =>
    [...arr].sort((x, y) => x.type.localeCompare(y.type) || x.thicknessMm - y.thicknessMm);
  const sorted = computeLayerPts(sortLayers(specFace), sortLayers(solFace));
  const best = sorted.total > ordered.total ? sorted : ordered;

  return {
    points: Math.min(maxPts, countPts + best.total),
    countExact: countDiff === 0,
    exactAll: countDiff === 0 && best.allExact,
  };
}

function scoreStudConfig(specCfg: StudConfig, solCfg: StudConfig, coreType: CoreType): {
  points: number;
  status: 'match' | 'close' | 'diff';
} {
  if (!CORE_MAP[coreType]?.supportsConfig) {
    return { points: 6, status: 'match' };
  }
  if (specCfg === solCfg) {
    return { points: 6, status: 'match' };
  }
  if (
    (specCfg === 'zigzag' && solCfg === 'trebolillo') ||
    (specCfg === 'trebolillo' && solCfg === 'zigzag')
  ) {
    return { points: 4, status: 'close' };
  }
  if (
    (specCfg === 'doble' && (solCfg === 'zigzag' || solCfg === 'trebolillo')) ||
    (solCfg === 'doble' && (specCfg === 'zigzag' || specCfg === 'trebolillo'))
  ) {
    return { points: 2.5, status: 'close' };
  }
  return { points: 0, status: 'diff' };
}

function scoreCoreDepth(specDepth: number, solDepth: number): {
  points: number;
  status: 'match' | 'close' | 'diff';
} {
  const diff = Math.abs(specDepth - solDepth);
  if (diff <= 2) return { points: 8, status: 'match' };
  if (diff <= 10) return { points: 6.5, status: 'close' };
  if (diff <= 20) return { points: 4.5, status: 'close' };
  if (diff <= 35) return { points: 2, status: 'diff' };
  return { points: 0, status: 'diff' };
}

function scoreInsulation(
  spec: AssemblySpec,
  sol: {
    insulationType: InsulationType;
    insulationThicknessMm: number;
    insulationDensityKgM3: number | null;
    doubleInsulation?: boolean;
    eifsThicknessMm?: number;
  }
): {
  points: number;
  presenceMatch: boolean;
  status: 'match' | 'close' | 'diff';
  detail: string;
} {
  const specEifs = spec.eifsThicknessMm ?? 0;
  const solEifs = sol.eifsThicknessMm ?? 0;
  const hasAnyEifs = specEifs > 0 || solEifs > 0;

  const specNone = spec.insulationType === 'ninguna' || spec.insulationThicknessMm <= 0;
  const solNone = sol.insulationType === 'ninguna' || sol.insulationThicknessMm <= 0;
  const cavityPresenceMatch = specNone === solNone;

  let eifsPts = 0;
  let eifsMax = 0;
  let cavityMax = 20;

  if (hasAnyEifs) {
    if (specNone && solNone) {
      eifsMax = 20;
      cavityMax = 0;
    } else {
      eifsMax = 6;
      cavityMax = 14;
    }
    if (specEifs > 0 && solEifs > 0) {
      const eDiff = Math.abs(specEifs - solEifs);
      eifsPts = eDiff <= 5 ? eifsMax : eDiff <= 20 ? eifsMax * 0.65 : eifsMax * 0.35;
    }
  }

  let cavityPts = 0;
  let cavityDetail = '';

  if (cavityMax > 0) {
    if (specNone && solNone) {
      cavityPts = cavityMax;
      cavityDetail = 'Sin aislación en cavidad';
    } else if (specNone !== solNone) {
      cavityPts = 0;
      cavityDetail = solNone
        ? 'La solución no considera aislación interior'
        : `Solución con ${INSULATION_MAP[sol.insulationType]?.shortLabel ?? sol.insulationType} ${sol.insulationThicknessMm} mm`;
    } else {
      const typeFrac =
        spec.insulationType === sol.insulationType
          ? 1
          : WOOL_FAMILY.has(spec.insulationType) && WOOL_FAMILY.has(sol.insulationType)
          ? 0.72
          : FOAM_FAMILY.has(spec.insulationType) && FOAM_FAMILY.has(sol.insulationType)
          ? 0.55
          : 0.15;

      const tDiff = Math.abs(spec.insulationThicknessMm - sol.insulationThicknessMm);
      const thickFrac = tDiff <= 5 ? 1 : tDiff <= 15 ? 0.67 : tDiff <= 30 ? 0.35 : 0;

      const dblMatch = Boolean(spec.doubleInsulation) === Boolean(sol.doubleInsulation);
      const dblFrac = dblMatch ? 1 : 0.3;

      let densFrac = 0.75;
      if (spec.insulationDensityKgM3 !== null && sol.insulationDensityKgM3 !== null) {
        const dDiff = Math.abs(spec.insulationDensityKgM3 - sol.insulationDensityKgM3);
        densFrac = dDiff <= 5 ? 1 : dDiff <= 20 ? 0.65 : dDiff <= 50 ? 0.35 : 0.1;
      }

      const combined = typeFrac * 0.5 + thickFrac * 0.3 + dblFrac * 0.1 + densFrac * 0.1;
      cavityPts = cavityMax * combined;

      const solInsLabel = INSULATION_MAP[sol.insulationType]?.shortLabel ?? sol.insulationType;
      const dblTag = sol.doubleInsulation ? ' doble capa' : '';
      const densTag = sol.insulationDensityKgM3 ? ` (${sol.insulationDensityKgM3} kg/m³)` : '';
      cavityDetail = `${solInsLabel} ${sol.insulationThicknessMm} mm${dblTag}${densTag}`;
    }
  }

  let eifsDetail = '';
  if (hasAnyEifs) {
    if (solEifs > 0) {
      eifsDetail = `EIFS EPS ${solEifs} mm`;
    } else {
      eifsDetail = 'Sin EIFS exterior';
    }
  }

  const totalPts = Math.min(20, eifsPts + cavityPts);
  const presenceMatch =
    cavityPresenceMatch && ((specEifs > 0) === (solEifs > 0));

  const detail = [cavityDetail, eifsDetail].filter(Boolean).join(' · ') || 'Sin aislación';
  const status: 'match' | 'close' | 'diff' =
    totalPts >= 17 ? 'match' : totalPts >= 10 ? 'close' : 'diff';

  return { points: totalPts, presenceMatch, status, detail };
}

interface MatchableSolution {
  coreType: CoreType;
  coreDepthMm: number;
  studConfig: StudConfig;
  spacingCm: number | null;
  faceA: BoardLayer[];
  faceB: BoardLayer[];
  insulationType: InsulationType;
  insulationThicknessMm: number;
  insulationDensityKgM3: number | null;
  doubleInsulation?: boolean;
  eifsThicknessMm?: number;
}

export function evaluateMatch<T extends MatchableSolution>(
  spec: AssemblySpec,
  sol: T
): MatchResult<T> {
  const breakdown: MatchBreakdown[] = [];
  const matchedTags: string[] = [];
  const diffTags: string[] = [];

  // 1. Core type (28 pts)
  let corePts = 0;
  let coreStatus: 'match' | 'close' | 'diff' = 'diff';
  const specCoreLabel = CORE_MAP[spec.coreType]?.shortLabel ?? spec.coreType;
  const solCoreLabel = CORE_MAP[sol.coreType]?.shortLabel ?? sol.coreType;

  if (spec.coreType === sol.coreType) {
    corePts = 28;
    coreStatus = 'match';
    matchedTags.push(`Núcleo ${solCoreLabel}`);
  } else if (
    (spec.coreType === 'albanileria' && sol.coreType === 'bloque_hormigon') ||
    (spec.coreType === 'bloque_hormigon' && sol.coreType === 'albanileria') ||
    (spec.coreType === 'panel_eps' && sol.coreType === 'panel_sip') ||
    (spec.coreType === 'panel_sip' && sol.coreType === 'panel_eps')
  ) {
    corePts = 8;
    coreStatus = 'close';
    diffTags.push(`Núcleo ${solCoreLabel} (vs ${specCoreLabel})`);
  } else {
    diffTags.push(`Núcleo ${solCoreLabel}`);
  }

  breakdown.push({
    criterion: 'Núcleo',
    status: coreStatus,
    detail:
      spec.coreType === sol.coreType
        ? `${solCoreLabel} coincidente`
        : `${solCoreLabel} (configurado: ${specCoreLabel})`,
  });

  // 2. Stud config (6 pts) + core depth (8 pts)
  const cfg = scoreStudConfig(spec.studConfig, sol.studConfig, spec.coreType);
  const depth = scoreCoreDepth(spec.coreDepthMm, sol.coreDepthMm);
  const structPts = cfg.points + depth.points;

  const structStatus: 'match' | 'close' | 'diff' =
    structPts >= 12 ? 'match' : structPts >= 7 ? 'close' : 'diff';
  const spacingNote = sol.spacingCm ? ` @${sol.spacingCm} cm` : '';
  const cfgNote = CORE_MAP[sol.coreType]?.supportsConfig ? ` ${sol.studConfig}` : '';
  breakdown.push({
    criterion: 'Estructura',
    status: structStatus,
    detail: `${sol.coreDepthMm} mm${cfgNote}${spacingNote}`,
  });

  if (depth.status === 'match' && cfg.status === 'match') {
    matchedTags.push(`Escuadría ${sol.coreDepthMm} mm`);
  } else if (depth.status === 'diff') {
    diffTags.push(`Espesor núcleo ${sol.coreDepthMm} mm`);
  } else if (cfg.status === 'diff' && CORE_MAP[spec.coreType]?.supportsConfig) {
    diffTags.push(`Configuración ${sol.studConfig}`);
  }

  // 3. Boards with automatic A↔B symmetry check (38 pts)
  const directA = scoreSingleFace(spec.faceABoards, sol.faceA);
  const directB = scoreSingleFace(spec.faceBBoards, sol.faceB);
  const directTotal = directA.points + directB.points;

  const flipA = scoreSingleFace(spec.faceABoards, sol.faceB);
  const flipB = scoreSingleFace(spec.faceBBoards, sol.faceA);
  const flipTotal = flipA.points + flipB.points;

  const flippedFaces = flipTotal > directTotal;
  const boardPts = flippedFaces ? flipTotal : directTotal;
  const bestA = flippedFaces ? flipA : directA;
  const bestB = flippedFaces ? flipB : directB;
  const boardCountsMatch = bestA.countExact && bestB.countExact;

  const boardStatus: 'match' | 'close' | 'diff' =
    boardPts >= 33 ? 'match' : boardPts >= 20 ? 'close' : 'diff';

  const solFaceASummary = formatBoardsSummary(sol.faceA);
  const solFaceBSummary = formatBoardsSummary(sol.faceB);
  breakdown.push({
    criterion: flippedFaces ? 'Placas (caras invertidas)' : 'Placas',
    status: boardStatus,
    detail: `Cara A: ${solFaceASummary} · Cara B: ${solFaceBSummary}`,
  });

  if (bestA.exactAll && bestB.exactAll) {
    matchedTags.push(
      sol.faceA.length === 0 && sol.faceB.length === 0
        ? 'Sin revestimiento en placas'
        : `${sol.faceA.length}+${sol.faceB.length} placas coincidentes`
    );
  } else if (boardCountsMatch) {
    matchedTags.push(`${sol.faceA.length}+${sol.faceB.length} placas por cara`);
    if (boardPts < 33) {
      diffTags.push('Tipo o espesor de placa distinto');
    }
  } else {
    diffTags.push(`Cantidad de placas (${sol.faceA.length}+${sol.faceB.length})`);
  }

  // 4. Insulation (20 pts)
  const ins = scoreInsulation(spec, sol);
  breakdown.push({
    criterion: 'Aislación',
    status: ins.status,
    detail: ins.detail,
  });

  if (ins.status === 'match') {
    matchedTags.push(ins.detail);
  } else if (ins.status === 'diff') {
    diffTags.push(ins.detail);
  }

  const rawScore = corePts + structPts + boardPts + ins.points;
  const score = Math.round(Math.max(0, Math.min(100, rawScore)));

  let level: MatchLevel = 'parcial';
  if (
    score >= 88 &&
    spec.coreType === sol.coreType &&
    boardCountsMatch &&
    ins.presenceMatch
  ) {
    level = 'exacta';
  } else if (score >= 68) {
    level = 'alta';
  }

  return {
    solution: sol,
    score,
    level,
    flippedFaces,
    breakdown,
    matchedTags,
    diffTags,
  };
}

export function matchFireSolutions(
  spec: AssemblySpec,
  solutions: FireSolution[]
): MatchResult<FireSolution>[] {
  return solutions
    .map((sol) => evaluateMatch(spec, sol))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.solution.fireMinutes - a.solution.fireMinutes;
    });
}

export function matchAcousticSolutions(
  spec: AssemblySpec,
  solutions: AcousticSolution[]
): MatchResult<AcousticSolution>[] {
  return solutions
    .map((sol) => evaluateMatch(spec, sol))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.solution.rw - a.solution.rw;
    });
}

export function levelLabelEs(level: MatchLevel): string {
  switch (level) {
    case 'exacta':
      return 'Exacta';
    case 'alta':
      return 'Alta';
    default:
      return 'Parcial';
  }
}
