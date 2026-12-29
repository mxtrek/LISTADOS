import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  ExternalLink,
  Flame,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import type {
  AcousticSolution,
  AssemblySpec,
  CoreType,
  FireSolution,
  StudConfig,
  WallCategory,
} from '../types/assembly';
import {
  CORE_MAP,
  CORE_OPTIONS,
  PDF_PATHS,
  STUD_CONFIG_OPTIONS,
  isHorizontalCategory,
} from '../data/catalogOptions';
import { evaluateMatch } from '../utils/matcher';
import {
  FireResistanceModal,
  type FireSelectionPayload,
} from './FireResistanceModal';

export type ElementFilter = 'all' | 'muros' | 'cielo' | 'losa' | 'entrepiso' | 'techumbre';

const FIRE_STEPS = [
  { value: 0, label: 'Sin req.' },
  { value: 15, label: 'F-15' },
  { value: 30, label: 'F-30' },
  { value: 60, label: 'F-60' },
  { value: 90, label: 'F-90' },
  { value: 120, label: 'F-120' },
  { value: 150, label: 'F-150' },
  { value: 180, label: 'F-180' },
  { value: 240, label: 'F-240' },
];

const ACOUSTIC_STEPS = [
  { value: 0, label: 'Sin req.' },
  { value: 35, label: '≥ 35' },
  { value: 40, label: '≥ 40' },
  { value: 45, label: '≥ 45' },
  { value: 48, label: '≥ 48' },
  { value: 50, label: '≥ 50' },
  { value: 53, label: '≥ 53' },
  { value: 55, label: '≥ 55' },
];

const ELEMENT_OPTIONS: { value: ElementFilter; label: string }[] = [
  { value: 'all', label: 'Todos los elementos' },
  { value: 'muros', label: 'Muros y tabiques' },
  { value: 'cielo', label: 'Cielos' },
  { value: 'losa', label: 'Losas' },
  { value: 'entrepiso', label: 'Entrepisos' },
  { value: 'techumbre', label: 'Techumbres' },
];

const CATEGORY_SHORT_LABEL: Record<WallCategory, string> = {
  divisorio: 'Divisorio',
  interior: 'Interior',
  perimetral: 'Perimetral',
  estructural: 'Estructural',
  cielo: 'Cielo',
  losa: 'Losa',
  entrepiso: 'Entrepiso',
  techumbre: 'Techumbre',
};

const STUD_CONFIG_SHORT_LABEL: Record<StudConfig, string> = {
  simple: 'Simple',
  doble: 'Doble',
  zigzag: 'Zigzag',
  trebolillo: 'Trebolillo',
  macizo: 'Macizo',
};

function matchesElementFilter(cat: WallCategory, filter: ElementFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'muros') return !isHorizontalCategory(cat);
  return cat === filter;
}

function fireSolutionToSpec(sol: FireSolution): AssemblySpec {
  return {
    id: `fire-${sol.id}`,
    code: sol.code,
    name: sol.title,
    category: sol.category,
    coreType: sol.coreType,
    coreDepthMm: sol.coreDepthMm,
    studConfig: sol.studConfig,
    spacingCm: sol.spacingCm ?? 0,
    faceABoards: sol.faceA.map((b) => ({ ...b })),
    faceBBoards: sol.faceB.map((b) => ({ ...b })),
    insulationType: sol.insulationType,
    insulationThicknessMm: sol.insulationThicknessMm,
    insulationDensityKgM3: sol.insulationDensityKgM3,
    doubleInsulation: sol.doubleInsulation,
    eifsThicknessMm: sol.eifsThicknessMm,
  };
}

interface DualPair {
  fire: FireSolution;
  acoustic: AcousticSolution;
  compatibilityScore: number;
}

interface SolutionProposerProps {
  fireSolutions: FireSolution[];
  acousticSolutions: AcousticSolution[];
  selectedSolutionId: string | null;
  onPreviewFire: (sol: FireSolution) => void;
  onPreviewAcoustic: (sol: AcousticSolution) => void;
  onOpenInConfigurator: (sol: FireSolution | AcousticSolution, kind: 'fire' | 'acoustic') => void;
  onRequirementsChange?: (reqs: { minFire: number; minRw: number }) => void;
  onBackToDesigner?: () => void;
  externalFireSelection?: FireSelectionPayload | null;
  externalAcousticMinRw?: number | null;
}

export function SolutionProposer({
  fireSolutions,
  acousticSolutions,
  selectedSolutionId,
  onPreviewFire,
  onPreviewAcoustic,
  onOpenInConfigurator,
  onRequirementsChange,
  onBackToDesigner,
  externalFireSelection,
  externalAcousticMinRw,
}: SolutionProposerProps) {
  const [minFire, setMinFire] = useState<number>(externalFireSelection?.fireMinutes ?? 0);
  const [minRw, setMinRw] = useState<number>(externalAcousticMinRw ?? 0);
  const [selectedCore, setSelectedCore] = useState<CoreType | 'all'>('all');
  const [selectedStudConfig, setSelectedStudConfig] = useState<StudConfig | 'all'>('all');
  const [elementFilter, setElementFilter] = useState<ElementFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyAsim, setOnlyAsim] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'dual' | 'fire' | 'acoustic'>(
    externalAcousticMinRw && externalAcousticMinRw > 0 && !(externalFireSelection?.fireMinutes)
      ? 'acoustic'
      : 'fire'
  );
  const [showFireModal, setShowFireModal] = useState<boolean>(false);
  const [fireOriginSummary, setFireOriginSummary] = useState<FireSelectionPayload | null>(
    externalFireSelection ?? null
  );

  useEffect(() => {
    if (!externalFireSelection) return;
    setMinFire(externalFireSelection.fireMinutes);
    setFireOriginSummary(externalFireSelection);
    if (externalFireSelection.fireMinutes > 0) {
      setActiveTab((prev) => (minRw > 0 ? 'dual' : prev === 'acoustic' ? 'fire' : prev));
    }
  }, [externalFireSelection, minRw]);

  useEffect(() => {
    if (!externalAcousticMinRw || externalAcousticMinRw <= 0) return;
    setMinRw(externalAcousticMinRw);
    setActiveTab((prev) => (minFire > 0 ? 'dual' : prev === 'fire' ? 'acoustic' : prev));
  }, [externalAcousticMinRw, minFire]);

  useEffect(() => {
    onRequirementsChange?.({ minFire, minRw });
  }, [minFire, minRw, onRequirementsChange]);

  const filteredFire = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fireSolutions
      .filter((sol) => {
        if (minFire > 0 && sol.fireMinutes < minFire) return false;
        if (selectedCore !== 'all' && sol.coreType !== selectedCore) return false;
        if (selectedStudConfig !== 'all' && sol.studConfig !== selectedStudConfig) return false;
        if (!matchesElementFilter(sol.category, elementFilter)) return false;
        if (onlyAsim && sol.source !== 'asimilacion') return false;
        if (q) {
          const sourceKw = sol.source === 'asimilacion' ? 'asimilacion asimilación asim' : sol.source;
          const hay = `${sol.code} ${sol.title} ${sourceKw} ${STUD_CONFIG_SHORT_LABEL[sol.studConfig]} ${sol.institution} ${sol.reportNumber} ${sol.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.fireMinutes - b.fireMinutes || a.totalThicknessMm - b.totalThicknessMm);
  }, [fireSolutions, minFire, selectedCore, selectedStudConfig, elementFilter, onlyAsim, searchQuery]);

  const filteredAcoustic = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return acousticSolutions
      .filter((sol) => {
        if (minRw > 0 && sol.rw < minRw) return false;
        if (selectedCore !== 'all' && sol.coreType !== selectedCore) return false;
        if (selectedStudConfig !== 'all' && sol.studConfig !== selectedStudConfig) return false;
        if (!matchesElementFilter(sol.category, elementFilter)) return false;
        if (q) {
          const hay = `${sol.code} ${sol.title} ${STUD_CONFIG_SHORT_LABEL[sol.studConfig]} ${sol.institution} ${sol.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.rw - b.rw || a.totalThicknessMm - b.totalThicknessMm);
  }, [acousticSolutions, minRw, selectedCore, selectedStudConfig, elementFilter, searchQuery]);

  const dualPairs = useMemo<DualPair[]>(() => {
    if (minFire <= 0 || minRw <= 0) return [];
    const pairs: DualPair[] = [];
    for (const f of filteredFire) {
      const fHoriz = isHorizontalCategory(f.category);
      const candidates = filteredAcoustic.filter(
        (a) => a.coreType === f.coreType && isHorizontalCategory(a.category) === fHoriz
      );
      if (candidates.length === 0) continue;
      const fSpec = fireSolutionToSpec(f);
      let best: { ac: AcousticSolution; score: number } | null = null;
      for (const ac of candidates) {
        const res = evaluateMatch(fSpec, ac);
        if (!best || res.score > best.score) {
          best = { ac, score: res.score };
        }
      }
      if (best && best.score >= 50) {
        pairs.push({
          fire: f,
          acoustic: best.ac,
          compatibilityScore: best.score,
        });
      }
    }
    return pairs.sort(
      (a, b) =>
        b.compatibilityScore - a.compatibilityScore ||
        a.fire.fireMinutes - b.fire.fireMinutes ||
        a.fire.totalThicknessMm - b.fire.totalThicknessMm
    );
  }, [minFire, minRw, filteredFire, filteredAcoustic]);

  const effectiveTab: 'dual' | 'fire' | 'acoustic' = useMemo(() => {
    if (minFire > 0 && minRw > 0) return activeTab;
    if (minFire > 0 && minRw === 0) return activeTab === 'acoustic' ? 'acoustic' : 'fire';
    if (minRw > 0 && minFire === 0) return activeTab === 'fire' ? 'fire' : 'acoustic';
    return activeTab === 'dual' ? 'fire' : activeTab;
  }, [minFire, minRw, activeTab]);

  const hasAnyFilter =
    minFire > 0 ||
    minRw > 0 ||
    selectedCore !== 'all' ||
    selectedStudConfig !== 'all' ||
    elementFilter !== 'all' ||
    onlyAsim ||
    searchQuery.trim().length > 0;

  const coreCounts = useMemo(() => {
    const map = new Map<CoreType, number>();
    for (const c of CORE_OPTIONS) map.set(c.value, 0);
    for (const f of fireSolutions) {
      if (minFire > 0 && f.fireMinutes < minFire) continue;
      if (selectedStudConfig !== 'all' && f.studConfig !== selectedStudConfig) continue;
      if (!matchesElementFilter(f.category, elementFilter)) continue;
      if (onlyAsim && f.source !== 'asimilacion') continue;
      map.set(f.coreType, (map.get(f.coreType) ?? 0) + 1);
    }
    for (const a of acousticSolutions) {
      if (minRw > 0 && a.rw < minRw) continue;
      if (selectedStudConfig !== 'all' && a.studConfig !== selectedStudConfig) continue;
      if (!matchesElementFilter(a.category, elementFilter)) continue;
      if (minFire === 0 || minRw > 0) {
        map.set(a.coreType, (map.get(a.coreType) ?? 0) + 1);
      }
    }
    return map;
  }, [fireSolutions, acousticSolutions, minFire, minRw, selectedStudConfig, elementFilter, onlyAsim]);

  const studConfigCounts = useMemo(() => {
    const map = new Map<StudConfig, number>();
    for (const sc of STUD_CONFIG_OPTIONS) map.set(sc.value, 0);
    for (const f of fireSolutions) {
      if (minFire > 0 && f.fireMinutes < minFire) continue;
      if (selectedCore !== 'all' && f.coreType !== selectedCore) continue;
      if (!matchesElementFilter(f.category, elementFilter)) continue;
      if (onlyAsim && f.source !== 'asimilacion') continue;
      map.set(f.studConfig, (map.get(f.studConfig) ?? 0) + 1);
    }
    for (const a of acousticSolutions) {
      if (minRw > 0 && a.rw < minRw) continue;
      if (selectedCore !== 'all' && a.coreType !== selectedCore) continue;
      if (!matchesElementFilter(a.category, elementFilter)) continue;
      if (minFire === 0 || minRw > 0) {
        map.set(a.studConfig, (map.get(a.studConfig) ?? 0) + 1);
      }
    }
    return map;
  }, [fireSolutions, acousticSolutions, minFire, minRw, selectedCore, elementFilter, onlyAsim]);

  const handleSetCore = (val: CoreType | 'all') => {
    setSelectedCore(val);
    if (
      val !== 'all' &&
      !CORE_MAP[val]?.supportsConfig &&
      selectedStudConfig !== 'all' &&
      selectedStudConfig !== 'macizo'
    ) {
      setSelectedStudConfig('all');
    }
  };

  const handleSetStudConfig = (val: StudConfig | 'all') => {
    setSelectedStudConfig(val);
    if (
      val !== 'all' &&
      val !== 'macizo' &&
      selectedCore !== 'all' &&
      !CORE_MAP[selectedCore]?.supportsConfig
    ) {
      setSelectedCore('all');
    }
  };

  const handleSetMinFire = (val: number) => {
    setMinFire(val);
    setFireOriginSummary(null);
    if (val > 0 && minRw > 0) setActiveTab('dual');
    else if (val > 0) setActiveTab('fire');
  };

  const handleApplyFireFromModal = (payload: FireSelectionPayload) => {
    setMinFire(payload.fireMinutes);
    setFireOriginSummary(payload);
    if (payload.fireMinutes > 0 && minRw > 0) setActiveTab('dual');
    else if (payload.fireMinutes > 0) setActiveTab('fire');
    setShowFireModal(false);
  };

  const handleSetMinRw = (val: number) => {
    setMinRw(val);
    if (minFire > 0 && val > 0) setActiveTab('dual');
    else if (val > 0) setActiveTab('acoustic');
  };

  const handleReset = () => {
    setMinFire(0);
    setMinRw(0);
    setSelectedCore('all');
    setSelectedStudConfig('all');
    setElementFilter('all');
    setSearchQuery('');
    setOnlyAsim(false);
    setFireOriginSummary(null);
    setActiveTab('fire');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900 leading-tight">
            Propuesta de soluciones
          </h2>
          <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
            Elige núcleo, fuego y acústica. Haz clic en una solución para ver su corte.
          </p>
        </div>
        {hasAnyFilter && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-100 shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Limpiar
          </button>
        )}
      </div>

      {/* Step selectors in requested order: 1. Núcleo -> 2. F -> 3. Acústica */}
      <div className="divide-y divide-slate-200/80">
        {/* Step 1: Core / Structure material */}
        <div className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-800 text-white text-[10px] font-bold">
                1
              </span>
              <Layers className="w-3.5 h-3.5 text-slate-700" />
              Material del núcleo o estructura
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleSetCore('all')}
              className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                selectedCore === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Todos
            </button>
            {CORE_OPTIONS.map((c) => {
              const count = coreCounts.get(c.value) ?? 0;
              const active = selectedCore === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => handleSetCore(c.value)}
                  className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : count === 0
                      ? 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {c.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="pt-1 space-y-1.5">
            <div className="text-[11px] font-medium text-slate-600">
              Configuración estructural
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleSetStudConfig('all')}
                className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                  selectedStudConfig === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Todas
              </button>
              {STUD_CONFIG_OPTIONS.map((sc) => {
                const count = studConfigCounts.get(sc.value) ?? 0;
                const active = selectedStudConfig === sc.value;
                return (
                  <button
                    key={sc.value}
                    type="button"
                    onClick={() => handleSetStudConfig(sc.value)}
                    title={sc.description}
                    className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : count === 0
                        ? 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {STUD_CONFIG_SHORT_LABEL[sc.value]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex items-center gap-2">
            <label
              htmlFor="proposer-element-filter"
              className="text-[11px] font-medium text-slate-600 whitespace-nowrap"
            >
              Elemento:
            </label>
            <select
              id="proposer-element-filter"
              value={elementFilter}
              onChange={(e) => setElementFilter(e.target.value as ElementFilter)}
              className="flex-1 min-w-0 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              {ELEMENT_OPTIONS.map((el) => (
                <option key={el.value} value={el.value}>
                  {el.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOnlyAsim((prev) => !prev)}
              className={`px-2 py-1 text-[10.5px] font-semibold rounded border whitespace-nowrap cursor-pointer transition-colors ${
                onlyAsim
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300'
              }`}
              title="Mostrar solo soluciones de asimilación (código ASIM)"
            >
              Solo ASIM
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar código (ej. ASIM), marca o placa..."
              className="w-full pl-8 pr-2.5 py-1.5 text-[11.5px] bg-slate-50 border border-slate-200 rounded text-slate-900 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Step 2: Fire rating */}
        <div className="px-4 py-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                2
              </span>
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              Resistencia al fuego (F)
            </label>
            <div className="flex items-center gap-1.5">
              {minFire > 0 && (
                <span className="font-mono text-[10.5px] font-semibold text-amber-800">
                  ≥ F-{minFire}
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowFireModal(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100 hover:border-amber-400 transition-colors cursor-pointer whitespace-nowrap"
                title="Determinar la resistencia al fuego requerida según OGUC Art. 4.3.3 y 4.3.4"
              >
                <Calculator className="w-3 h-3 text-amber-700" />
                Definir F requerida
              </button>
            </div>
          </div>
          {fireOriginSummary && (
            <div className="px-2.5 py-1.5 rounded bg-amber-50/80 border border-amber-200 text-[10.5px] text-amber-950 leading-snug">
              <span className="font-semibold">
                OGUC Tipo {fireOriginSummary.buildingType}
              </span>
              {' · '}
              {fireOriginSummary.destinoName} ({fireOriginSummary.floors}p) · ({fireOriginSummary.elementCol}) {fireOriginSummary.elementName}
              {fireOriginSummary.art435N14Applied ? ' (Art. 4.3.5 N°14)' : ''}
            </div>
          )}
          <div className="grid grid-cols-5 gap-1">
            {FIRE_STEPS.map((opt) => {
              const active = minFire === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSetMinFire(opt.value)}
                  className={`px-1.5 py-1.5 text-[11px] font-mono font-semibold rounded border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Acoustic rating */}
        <div className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-700 text-white text-[10px] font-bold">
                3
              </span>
              <Volume2 className="w-3.5 h-3.5 text-blue-700" />
              Resistencia acústica (Rw / R&apos;w dB)
            </label>
            {minRw > 0 && (
              <span className="font-mono text-[10.5px] font-semibold text-blue-800">
                ≥ {minRw} dB
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {ACOUSTIC_STEPS.map((opt) => {
              const active = minRw === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSetMinRw(opt.value)}
                  className={`px-1.5 py-1.5 text-[11px] font-mono font-semibold rounded border transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-700 text-white border-blue-800'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:border-blue-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results tabs */}
      <div className="border-t border-slate-200 bg-slate-50 px-3 pt-2 flex items-center gap-1 overflow-x-auto">
        {minFire > 0 && minRw > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab('dual')}
            className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-t border border-b-0 whitespace-nowrap cursor-pointer transition-colors ${
              effectiveTab === 'dual'
                ? 'bg-white text-slate-900 border-slate-200'
                : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            Compatibles ({dualPairs.length})
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveTab('fire')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-t border border-b-0 whitespace-nowrap cursor-pointer transition-colors ${
            effectiveTab === 'fire'
              ? 'bg-white text-amber-800 border-slate-200'
              : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900'
          }`}
        >
          <Flame className="w-3 h-3" />
          Fuego ({filteredFire.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('acoustic')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-t border border-b-0 whitespace-nowrap cursor-pointer transition-colors ${
            effectiveTab === 'acoustic'
              ? 'bg-white text-blue-800 border-slate-200'
              : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900'
          }`}
        >
          <Volume2 className="w-3 h-3" />
          Acústico ({filteredAcoustic.length})
        </button>
      </div>

      {/* Results list */}
      <div className="divide-y divide-slate-200/80 max-h-[440px] overflow-y-auto pane-scroll bg-white">
        {effectiveTab === 'dual' && (
          <>
            {dualPairs.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500 space-y-1">
                <p className="font-medium text-slate-700">
                  No se encontraron pares con el mismo núcleo para F-{minFire} y ≥ {minRw} dB.
                </p>
                <p className="text-[11px]">
                  Prueba revisar las pestañas <strong>Fuego</strong> o <strong>Acústico</strong> por separado, o flexibiliza un requisito.
                </p>
              </div>
            ) : (
              dualPairs.map((pair) => {
                const isSelected =
                  selectedSolutionId === `fire-${pair.fire.id}` ||
                  selectedSolutionId === `ac-${pair.acoustic.id}`;
                const isHoriz = isHorizontalCategory(pair.fire.category);
                return (
                  <div
                    key={`${pair.fire.id}-${pair.acoustic.id}`}
                    onClick={() => onPreviewFire(pair.fire)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onPreviewFire(pair.fire);
                      }
                    }}
                    className={`px-3.5 py-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/80 ring-1 ring-inset ring-blue-300' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                          {pair.fire.fireRating}
                        </span>
                        <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-200">
                          {pair.acoustic.metricLabel} {pair.acoustic.rw} dB
                        </span>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                            pair.compatibilityScore >= 85
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {pair.compatibilityScore >= 85 ? 'Coincidencia alta' : 'Mismo núcleo'} ·{' '}
                          {pair.compatibilityScore}%
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {pair.fire.totalThicknessMm} mm
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 mt-1 leading-snug">
                      {pair.fire.title}
                    </div>
                    <div className="text-[10.5px] text-slate-600 mt-0.5 leading-snug">
                      <span className="font-mono text-amber-800">{pair.fire.code}</span>
                      {' · '}
                      <span className="font-mono text-blue-800">{pair.acoustic.code}</span>
                      {' · '}
                      {CATEGORY_SHORT_LABEL[pair.fire.category]} ({isHoriz ? 'Elevación' : 'Planta'})
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenInConfigurator(pair.fire, 'fire');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold text-white bg-slate-800 rounded hover:bg-slate-900 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-2.5 h-2.5" />
                        Editar fuego
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewAcoustic(pair.acoustic);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-medium text-blue-800 bg-white border border-blue-200 rounded hover:bg-blue-50 cursor-pointer"
                      >
                        Ver corte acústico
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {effectiveTab === 'fire' && (
          <>
            {filteredFire.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                Sin soluciones de fuego que cumplan estos filtros.
              </div>
            ) : (
              filteredFire.map((sol) => {
                const isSelected = selectedSolutionId === `fire-${sol.id}`;
                const isHoriz = isHorizontalCategory(sol.category);
                return (
                  <div
                    key={sol.id}
                    onClick={() => onPreviewFire(sol)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onPreviewFire(sol);
                      }
                    }}
                    className={`px-3.5 py-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-amber-50/80 ring-1 ring-inset ring-amber-300' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                          {sol.fireRating}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-600 font-medium">
                          {sol.code}
                        </span>
                        {sol.source === 'asimilacion' && (
                          <span className="text-[9.5px] font-semibold uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            ASIM
                          </span>
                        )}
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {CATEGORY_SHORT_LABEL[sol.category]}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {sol.totalThicknessMm} mm
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 mt-1 leading-snug">
                      {sol.title}
                    </div>
                    <div className="text-[10.5px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                      <span>{CORE_MAP[sol.coreType]?.shortLabel}</span>
                      <span>·</span>
                      <span>{STUD_CONFIG_SHORT_LABEL[sol.studConfig]}</span>
                      <span>·</span>
                      <span>{isHoriz ? 'Corte en elevación' : 'Corte en planta'}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenInConfigurator(sol, 'fire');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold text-white bg-slate-800 rounded hover:bg-slate-900 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-2.5 h-2.5" />
                        Editar en configurador
                      </button>
                      <a
                        href={`${PDF_PATHS.fire}#page=${sol.pdfPage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[10.5px] font-medium text-blue-700 hover:underline"
                      >
                        PDF pág. {sol.pdfPage}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {effectiveTab === 'acoustic' && (
          <>
            {filteredAcoustic.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                Sin soluciones acústicas que cumplan estos filtros.
              </div>
            ) : (
              filteredAcoustic.map((sol) => {
                const isSelected = selectedSolutionId === `ac-${sol.id}`;
                const isHoriz = isHorizontalCategory(sol.category);
                return (
                  <div
                    key={sol.id}
                    onClick={() => onPreviewAcoustic(sol)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onPreviewAcoustic(sol);
                      }
                    }}
                    className={`px-3.5 py-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/80 ring-1 ring-inset ring-blue-300' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-200">
                          {sol.metricLabel} {sol.rw} dB
                        </span>
                        {sol.lnw !== null && sol.lnw !== undefined && (
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            Ln,w {sol.lnw} dB
                          </span>
                        )}
                        <span className="font-mono text-[10.5px] text-slate-600 font-medium">
                          {sol.code}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {sol.totalThicknessMm} mm
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 mt-1 leading-snug">
                      {sol.title}
                    </div>
                    <div className="text-[10.5px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                      <span>{CATEGORY_SHORT_LABEL[sol.category]}</span>
                      <span>·</span>
                      <span>{CORE_MAP[sol.coreType]?.shortLabel}</span>
                      <span>·</span>
                      <span>{STUD_CONFIG_SHORT_LABEL[sol.studConfig]}</span>
                      <span>·</span>
                      <span>{isHoriz ? 'Corte en elevación' : 'Corte en planta'}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenInConfigurator(sol, 'acoustic');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold text-white bg-slate-800 rounded hover:bg-slate-900 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-2.5 h-2.5" />
                        Editar en configurador
                      </button>
                      <a
                        href={`${PDF_PATHS.acoustic}#page=${sol.pdfPage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[10.5px] font-medium text-blue-700 hover:underline"
                      >
                        PDF pág. {sol.pdfPage}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}
      </div>

      {/* Footer shortcut back to configurator */}
      {onBackToDesigner && (
        <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToDesigner}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a diseñar manualmente
          </button>
        </div>
      )}
      {showFireModal && (
        <FireResistanceModal
          onClose={() => setShowFireModal(false)}
          onApplyFireRating={handleApplyFireFromModal}
        />
      )}
    </div>
  );
}
