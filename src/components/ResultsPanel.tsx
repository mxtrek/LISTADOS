import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Info,
  Search,
  Thermometer,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  AcousticSolution,
  AssemblySpec,
  FireRating,
  FireSolution,
  FrequencyBandPoint,
  MatchLevel,
  MatchResult,
  WallCategory,
} from '../types/assembly';
import {
  PDF_PATHS,
  computeTotalThicknessMm,
  isHorizontalCategory,
} from '../data/catalogOptions';
import {
  CHILE_THERMAL_ZONES,
  LOSCAT_CHAPTER_INDEX,
  estimateThermalPerformance,
} from '../data/thermalReference';
import { getOgucLimitsForElement } from '../data/hygrothermal';
import { formatSdM, formatVaporMu } from '../data/ditecMaterials';
import { levelLabelEs } from '../utils/matcher';

interface ResultsPanelProps {
  spec: AssemblySpec;
  fireResults: MatchResult<FireSolution>[];
  acousticResults: MatchResult<AcousticSolution>[];
  onLoadFire: (sol: FireSolution) => void;
  onLoadAcoustic: (sol: AcousticSolution) => void;
  showFire?: boolean;
  showAcoustic?: boolean;
  showThermal?: boolean;
}

type ResultTab = 'fuego' | 'acustico' | 'termico';
type MatchFilter = 'todas' | 'exacta' | 'alta' | 'modificable';
type ElementFilter = 'todos' | 'muros' | 'cielo' | 'losa' | 'entrepiso' | 'techumbre';

const CATEGORY_SHORT_LABEL: Record<WallCategory, string> = {
  divisorio: 'Tabique divisorio',
  interior: 'Tabique interior',
  perimetral: 'Muro perimetral',
  estructural: 'Muro estructural',
  cielo: 'Cielo',
  losa: 'Losa',
  entrepiso: 'Entrepiso',
  techumbre: 'Techumbre',
};

function matchesElementFilter(cat: WallCategory, filter: ElementFilter): boolean {
  if (filter === 'todos') return true;
  if (filter === 'muros') return !isHorizontalCategory(cat);
  return cat === filter;
}

const FIRE_RATINGS: FireRating[] = [
  'F-15',
  'F-30',
  'F-60',
  'F-90',
  'F-120',
  'F-150',
  'F-180',
  'F-240',
];

function matchTextColor(level: MatchLevel): string {
  if (level === 'exacta') return 'text-emerald-700';
  if (level === 'alta') return 'text-blue-700';
  if (level === 'modificable') return 'text-amber-700';
  return 'text-slate-500';
}

function matchBarColor(level: MatchLevel): string {
  if (level === 'exacta') return 'bg-emerald-600';
  if (level === 'alta') return 'bg-blue-600';
  if (level === 'modificable') return 'bg-amber-500';
  return 'bg-slate-400';
}

function AcousticSpectrumChart({ spectrum }: { spectrum: FrequencyBandPoint[] }) {
  if (!spectrum || spectrum.length === 0) return null;

  const width = 560;
  const height = 165;
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const minDb = 15;
  const maxDb = 75;
  const yTicks = [20, 30, 40, 50, 60, 70];

  const xForIdx = (i: number) =>
    padL + (i / Math.max(spectrum.length - 1, 1)) * innerW;
  const yForDb = (db: number) =>
    padT + innerH - ((Math.min(maxDb, Math.max(minDb, db)) - minDb) / (maxDb - minDb)) * innerH;

  const linePath = spectrum
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForIdx(i).toFixed(1)} ${yForDb(pt.db).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xForIdx(spectrum.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xForIdx(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  return (
    <div className="mt-3 pt-3 border-t border-slate-200">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-semibold text-slate-700">
          Espectro de aislación por tercios de octava (100–5.000 Hz)
        </span>
        <span className="font-mono text-[10px] text-slate-400">dB</span>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded p-2 overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[380px] block">
          {yTicks.map((tick) => {
            const y = yForDb(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth={0.8}
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize={9}
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#64748b"
                >
                  {tick}
                </text>
              </g>
            );
          })}
          <path d={areaPath} fill="#1d4ed8" fillOpacity={0.08} />
          <path d={linePath} fill="none" stroke="#1d4ed8" strokeWidth={1.8} />
          {spectrum.map((pt, i) => {
            const cx = xForIdx(i);
            const cy = yForDb(pt.db);
            const showLabel = i % 2 === 0 || i === spectrum.length - 1;
            return (
              <g key={pt.hz}>
                <circle cx={cx} cy={cy} r={2.3} fill="#ffffff" stroke="#1d4ed8" strokeWidth={1.3} />
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize={8.5}
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#64748b"
                  >
                    {pt.hz >= 1000 ? `${pt.hz / 1000}k` : pt.hz}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function ResultsPanel({
  spec,
  fireResults,
  acousticResults,
  onLoadFire,
  onLoadAcoustic,
  showFire = true,
  showAcoustic = true,
  showThermal = true,
}: ResultsPanelProps) {
  const [tab, setTab] = useState<ResultTab>('fuego');
  const [matchFilter, setMatchFilter] = useState<MatchFilter>('todas');
  const [elementFilter, setElementFilter] = useState<ElementFilter>('todos');
  const [minFireRating, setMinFireRating] = useState<string>('todos');
  const [fireSourceFilter, setFireSourceFilter] = useState<'todos' | 'asimilacion' | 'ensayo' | 'tradicional'>('todos');
  const [minRw, setMinRw] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const effectiveTab: ResultTab | null =
    (tab === 'fuego' && showFire) ||
    (tab === 'acustico' && showAcoustic) ||
    (tab === 'termico' && showThermal)
      ? tab
      : showFire
      ? 'fuego'
      : showAcoustic
      ? 'acustico'
      : showThermal
      ? 'termico'
      : null;

  const visibleKpiCount =
    (showFire ? 1 : 0) + (showAcoustic ? 1 : 0) + (showThermal ? 1 : 0) + 1;
  const kpiGridCols =
    visibleKpiCount === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : visibleKpiCount === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-2';

  const totalMm = computeTotalThicknessMm(spec);
  const thermal = useMemo(() => estimateThermalPerformance(spec), [spec]);

  const topFire = fireResults[0];
  const topAcoustic = acousticResults[0];

  const exactFireCount = useMemo(
    () => fireResults.filter((r) => r.level === 'exacta').length,
    [fireResults]
  );
  const exactAcousticCount = useMemo(
    () => acousticResults.filter((r) => r.level === 'exacta').length,
    [acousticResults]
  );

  const filteredFire = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fireResults.filter((r) => {
      if (matchFilter === 'exacta' && r.level !== 'exacta') return false;
      if (matchFilter === 'alta' && r.level !== 'alta') return false;
      if (matchFilter === 'modificable' && r.level !== 'modificable') return false;
      if (!matchesElementFilter(r.solution.category, elementFilter)) return false;
      if (fireSourceFilter !== 'todos' && r.solution.source !== fireSourceFilter) return false;
      if (minFireRating !== 'todos' && r.solution.fireRating !== minFireRating) return false;
      if (q) {
        const sourceKw =
          r.solution.source === 'asimilacion' ? 'asimilacion asimilación asim' : r.solution.source;
        const hay = `${r.solution.code} ${r.solution.title} ${sourceKw} ${r.solution.institution} ${r.solution.reportNumber} ${r.solution.description} ${CATEGORY_SHORT_LABEL[r.solution.category]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).slice(0, 30);
  }, [fireResults, matchFilter, elementFilter, fireSourceFilter, minFireRating, searchQuery]);

  const filteredAcoustic = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return acousticResults.filter((r) => {
      if (matchFilter === 'exacta' && r.level !== 'exacta') return false;
      if (matchFilter === 'alta' && r.level !== 'alta') return false;
      if (matchFilter === 'modificable' && r.level !== 'modificable') return false;
      if (!matchesElementFilter(r.solution.category, elementFilter)) return false;
      if (minRw > 0 && r.solution.rw < minRw) return false;
      if (q) {
        const hay = `${r.solution.code} ${r.solution.title} ${r.solution.institution} ${CATEGORY_SHORT_LABEL[r.solution.category]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).slice(0, 30);
  }, [acousticResults, matchFilter, elementFilter, minRw, searchQuery]);

  if (!effectiveTab) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Compact KPI summary strip */}
      <div className={`grid ${kpiGridCols} gap-2.5`}>
        {showFire && (
          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2 font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Mejor Fuego</span>
              <Flame className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {topFire ? topFire.solution.fireRating : '—'}
              </span>
              {topFire && (
                <span className={`font-mono text-[11px] font-medium ${matchTextColor(topFire.level)}`}>
                  {topFire.score}%
                </span>
              )}
            </div>
            <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
              {topFire ? topFire.solution.code : 'Sin coincidencia'}
            </div>
          </div>
        )}

        {showAcoustic && (
          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2 font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Mejor Acústica</span>
              <Volume2 className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {topAcoustic ? `${topAcoustic.solution.rw} dB` : '—'}
              </span>
              {topAcoustic && (
                <span className={`font-mono text-[11px] font-medium ${matchTextColor(topAcoustic.level)}`}>
                  {topAcoustic.score}%
                </span>
              )}
            </div>
            <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
              {topAcoustic ? `${topAcoustic.solution.metricLabel} · ${topAcoustic.solution.code}` : 'Sin coincidencia'}
            </div>
          </div>
        )}

        {showThermal && (
          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2 font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Térmica est. (NCh853)</span>
              <Thermometer className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                U {thermal.u.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                W/m²K
              </span>
            </div>
            <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
              Rt = {thermal.rt.toFixed(2)} m²K/W
              {thermal.sdTotalM !== undefined && thermal.sdTotalM !== null
                ? ` · Sd ${formatSdM(thermal.sdTotalM)} m`
                : ''}
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5">
          <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
            Espesor total
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {totalMm}
            </span>
            <span className="font-mono text-[11px] text-slate-500">mm</span>
          </div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {spec.mode === 'libres'
              ? `${(spec.freeLayers ?? []).length} ${(spec.freeLayers ?? []).length === 1 ? 'capa libre' : 'capas libres'}`
              : `${spec.faceABoards.length}+${spec.faceBBoards.length} placas${spec.eifsThicknessMm ? ` · EIFS ${spec.eifsThicknessMm}` : ''}`}
          </div>
        </div>
      </div>

      {/* Main tabbed results panel */}
      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        {/* Tabs header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-2.5 border-b border-slate-200 bg-slate-50/60">
          <div className="flex items-center gap-1 overflow-x-auto">
            {showFire && (
              <button
                type="button"
                onClick={() => {
                  setTab('fuego');
                  setExpandedId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  effectiveTab === 'fuego'
                    ? 'border-amber-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Flame className={`w-3.5 h-3.5 ${effectiveTab === 'fuego' ? 'text-amber-600' : 'text-slate-400'}`} />
                Fuego · LOCF ED17
                <span className="font-mono text-[11px] text-slate-400">
                  ({exactFireCount > 0 ? `${exactFireCount} exactas` : fireResults.length})
                </span>
              </button>
            )}

            {showAcoustic && (
              <button
                type="button"
                onClick={() => {
                  setTab('acustico');
                  setExpandedId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  effectiveTab === 'acustico'
                    ? 'border-blue-700 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Volume2 className={`w-3.5 h-3.5 ${effectiveTab === 'acustico' ? 'text-blue-700' : 'text-slate-400'}`} />
                Acústico · LOSCAA ED13
                <span className="font-mono text-[11px] text-slate-400">
                  ({exactAcousticCount > 0 ? `${exactAcousticCount} exactas` : acousticResults.length})
                </span>
              </button>
            )}

            {showThermal && (
              <button
                type="button"
                onClick={() => setTab('termico')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  effectiveTab === 'termico'
                    ? 'border-emerald-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Thermometer className={`w-3.5 h-3.5 ${effectiveTab === 'termico' ? 'text-emerald-600' : 'text-slate-400'}`} />
                Térmico · LOSCAT ED14
              </button>
            )}
          </div>
        </div>

        {spec.mode === 'libres' && effectiveTab !== 'termico' && (
          <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              En <strong>Capas libres</strong> el cálculo <strong>Térmico (NCh853)</strong> usa las capas que definiste. La comparación con LOCF/LOSCAA refleja el último detalle en <strong>Materiales listados</strong>.
            </span>
          </div>
        )}

        {/* Filters bar */}
        {effectiveTab !== 'termico' && (
          <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-slate-200 bg-white">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar código (ej. ASIM), marca o informe..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5 overflow-x-auto max-w-full">
              {([
                { value: 'todas', label: 'Todas' },
                { value: 'exacta', label: 'Exactas 100%' },
                { value: 'alta', label: 'Altas 85–99%' },
                { value: 'modificable', label: 'Modificables' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMatchFilter(opt.value)}
                  className={`px-2 py-1 text-[11px] font-medium rounded-sm cursor-pointer whitespace-nowrap shrink-0 ${
                    matchFilter === opt.value
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filtrar por tipo de elemento"
              value={elementFilter}
              onChange={(e) => setElementFilter(e.target.value as ElementFilter)}
              className="text-xs text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
            >
              <option value="todos">Todos los elementos</option>
              <option value="muros">Muros / tabiques</option>
              <option value="cielo">Cielos</option>
              <option value="losa">Losas</option>
              <option value="entrepiso">Entrepisos</option>
              <option value="techumbre">Techumbres</option>
            </select>

            {effectiveTab === 'fuego' ? (
              <>
                <select
                  aria-label="Filtrar por fuente LOCF"
                  value={fireSourceFilter}
                  onChange={(e) => setFireSourceFilter(e.target.value as typeof fireSourceFilter)}
                  className="text-xs text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
                >
                  <option value="todos">Todas fuentes</option>
                  <option value="asimilacion">Solo ASIM</option>
                  <option value="ensayo">Solo Ensayos</option>
                  <option value="tradicional">Solo A.1</option>
                </select>
                <select
                  aria-label="Filtrar por clasificación al fuego"
                  value={minFireRating}
                  onChange={(e) => setMinFireRating(e.target.value)}
                  className="text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
                >
                  <option value="todos">F-15 a F-240</option>
                  {FIRE_RATINGS.map((r) => (
                    <option key={r} value={r}>
                      Solo {r}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <select
                aria-label="Filtrar por Rw mínimo"
                value={minRw}
                onChange={(e) => setMinRw(Number(e.target.value))}
                className="text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
              >
                <option value={0}>Cualquier Rw</option>
                <option value={45}>≥ 45 dB</option>
                <option value={48}>≥ 48 dB</option>
                <option value={50}>≥ 50 dB</option>
                <option value={53}>≥ 53 dB</option>
              </select>
            )}
          </div>
        )}

        {/* Fuego list */}
        {effectiveTab === 'fuego' && (
          <div className="divide-y divide-slate-200">
            {filteredFire.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No hay soluciones de fuego con los filtros activos.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMatchFilter('todas');
                    setElementFilter('todos');
                    setFireSourceFilter('todos');
                    setMinFireRating('todos');
                    setSearchQuery('');
                  }}
                  className="mt-2 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  Mostrar todas las coincidencias ordenadas
                </button>
              </div>
            ) : (
              filteredFire.map((res) => {
                const sol = res.solution;
                const expanded = expandedId === sol.id;
                return (
                  <div key={sol.id} className="px-4 py-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {sol.code}
                          </span>
                          <span className="font-mono text-xs font-semibold text-amber-700">
                            {sol.fireRating}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span
                            className={`text-[11px] font-medium ${
                              sol.source === 'asimilacion'
                                ? 'px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200'
                                : 'text-slate-500 capitalize'
                            }`}
                          >
                            {sol.source === 'asimilacion' ? 'Asimilación' : sol.source}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className={`text-[11px] font-medium ${isHorizontalCategory(sol.category) ? 'text-sky-700' : 'text-slate-500'}`}>
                            {CATEGORY_SHORT_LABEL[sol.category]}
                          </span>
                          {res.flippedFaces && (
                            <>
                              <span className="text-slate-300">·</span>
                              <span className="text-[11px] text-slate-500">
                                Caras A↔B equivalentes
                              </span>
                            </>
                          )}
                        </div>
                        <h4 className="text-sm font-semibold text-slate-900 mt-1 leading-snug">
                          {sol.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          {sol.institution} · {sol.laboratory} · Inf. {sol.reportNumber} · e={sol.totalThicknessMm} mm
                        </p>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className={`text-[11px] font-semibold ${matchTextColor(res.level)}`}>
                            {levelLabelEs(res.level)}
                          </span>
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {res.score}%
                          </span>
                        </div>
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full ${matchBarColor(res.level)}`}
                            style={{ width: `${res.score}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {res.matchedTags.slice(0, 3).map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1 text-emerald-700">
                            <Check className="w-3 h-3 shrink-0" />
                            {tag}
                          </span>
                        ))}
                        {res.diffTags.slice(0, 2).map((tag) => (
                          <span key={tag} className="text-slate-500">
                            Difiere: {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 no-print">
                        <button
                          type="button"
                          onClick={() => onLoadFire(sol)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Wand2 className="w-3 h-3" />
                          {res.score < 100 ? 'Aplicar (100%)' : 'Cargar'}
                        </button>
                        <a
                          href={`${PDF_PATHS.fire}#page=${sol.pdfPage}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 whitespace-nowrap shrink-0"
                        >
                          PDF pág. {sol.pdfPage}
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setExpandedId(expanded ? null : sol.id)}
                          className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label={expanded ? 'Contraer detalle' : 'Ver detalle'}
                        >
                          {expanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {(res.level === 'alta' || res.level === 'modificable') &&
                      res.suggestionsTo100.length > 0 && (
                        <div className="mt-2.5 rounded border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
                          <div className="font-semibold text-amber-800 mb-1">
                            Para llegar al 100%:
                          </div>
                          <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                            {res.suggestionsTo100.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {expanded && (
                      <div className="mt-3 pt-3 border-t border-slate-200 space-y-2.5 text-xs">
                        {res.level === 'parcial' && res.suggestionsTo100.length > 0 && (
                          <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-800">
                            <div className="font-semibold text-slate-700 mb-1">
                              Cambios necesarios para llegar al 100%:
                            </div>
                            <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                              {res.suggestionsTo100.map((s) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <p className="text-slate-700 leading-relaxed">{sol.description}</p>
                        <div className="grid sm:grid-cols-2 gap-2">
                          {res.breakdown.map((row) => (
                            <div
                              key={row.criterion}
                              className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-slate-700">{row.criterion}</span>
                                <span
                                  className={`text-[11px] font-medium ${
                                    row.status === 'match'
                                      ? 'text-emerald-700'
                                      : row.status === 'close'
                                      ? 'text-amber-700'
                                      : 'text-slate-500'
                                  }`}
                                >
                                  {row.status === 'match'
                                    ? 'Coincide'
                                    : row.status === 'close'
                                    ? 'Cercano'
                                    : 'Distinto'}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">{row.detail}</div>
                            </div>
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Ensayo: {sol.testDate} · Vigencia: {sol.validity}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Acoustic list */}
        {effectiveTab === 'acustico' && (
          <div className="divide-y divide-slate-200">
            {filteredAcoustic.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No hay soluciones acústicas con los filtros activos.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMatchFilter('todas');
                    setElementFilter('todos');
                    setMinRw(0);
                    setSearchQuery('');
                  }}
                  className="mt-2 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  Mostrar todas las coincidencias ordenadas
                </button>
              </div>
            ) : (
              filteredAcoustic.map((res) => {
                const sol = res.solution;
                const expanded = expandedId === sol.id;
                return (
                  <div key={sol.id} className="px-4 py-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {sol.code}
                          </span>
                          <span className="font-mono text-xs font-semibold text-blue-700">
                            {sol.metricLabel} {sol.rw} dB
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">
                            (C: {sol.rwC} · Ctr: {sol.rwCtr})
                          </span>
                          {sol.lnw != null && (
                            <span className="font-mono text-[11px] text-indigo-700">
                              · Ln,w {sol.lnw} dB
                            </span>
                          )}
                          <span className="text-slate-300">·</span>
                          <span className={`text-[11px] font-medium ${isHorizontalCategory(sol.category) ? 'text-sky-700' : 'text-slate-500'}`}>
                            {CATEGORY_SHORT_LABEL[sol.category]}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-900 mt-1 leading-snug">
                          {sol.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          {sol.institution} · {sol.mechanism} · e={sol.totalThicknessMm} mm
                          {sol.surfaceMassKgM2 ? ` · ${sol.surfaceMassKgM2} kg/m²` : ''}
                        </p>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className={`text-[11px] font-semibold ${matchTextColor(res.level)}`}>
                            {levelLabelEs(res.level)}
                          </span>
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {res.score}%
                          </span>
                        </div>
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full ${matchBarColor(res.level)}`}
                            style={{ width: `${res.score}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {res.matchedTags.slice(0, 3).map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1 text-emerald-700">
                            <Check className="w-3 h-3 shrink-0" />
                            {tag}
                          </span>
                        ))}
                        {res.diffTags.slice(0, 2).map((tag) => (
                          <span key={tag} className="text-slate-500">
                            Difiere: {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 no-print">
                        <button
                          type="button"
                          onClick={() => onLoadAcoustic(sol)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Wand2 className="w-3 h-3" />
                          {res.score < 100 ? 'Aplicar (100%)' : 'Cargar'}
                        </button>
                        <a
                          href={`${PDF_PATHS.acoustic}#page=${sol.pdfPage}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 whitespace-nowrap shrink-0"
                        >
                          PDF pág. {sol.pdfPage}
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setExpandedId(expanded ? null : sol.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {expanded ? 'Ocultar curva' : 'Curva dB'}
                          {expanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {(res.level === 'alta' || res.level === 'modificable') &&
                      res.suggestionsTo100.length > 0 && (
                        <div className="mt-2.5 rounded border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
                          <div className="font-semibold text-amber-800 mb-1">
                            Para llegar al 100%:
                          </div>
                          <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                            {res.suggestionsTo100.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {expanded && (
                      <div className="mt-3 pt-3 border-t border-slate-200 text-xs">
                        {res.level === 'parcial' && res.suggestionsTo100.length > 0 && (
                          <div className="mb-2.5 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-800">
                            <div className="font-semibold text-slate-700 mb-1">
                              Cambios necesarios para llegar al 100%:
                            </div>
                            <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                              {res.suggestionsTo100.map((s) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <p className="text-slate-700 leading-relaxed">{sol.description}</p>
                        <div className="grid sm:grid-cols-2 gap-2 mt-2.5">
                          {res.breakdown.map((row) => (
                            <div
                              key={row.criterion}
                              className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-slate-700">{row.criterion}</span>
                                <span
                                  className={`text-[11px] font-medium ${
                                    row.status === 'match'
                                      ? 'text-emerald-700'
                                      : row.status === 'close'
                                      ? 'text-amber-700'
                                      : 'text-slate-500'
                                  }`}
                                >
                                  {row.status === 'match'
                                    ? 'Coincide'
                                    : row.status === 'close'
                                    ? 'Cercano'
                                    : 'Distinto'}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">{row.detail}</div>
                            </div>
                          ))}
                        </div>
                        <AcousticSpectrumChart spectrum={sol.spectrum} />
                        <p className="text-[11px] text-slate-500 mt-2">
                          Responsable: {sol.responsible} · Vigencia: {sol.validity}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Thermal reference tab */}
        {effectiveTab === 'termico' && (
          <div className="p-4 space-y-5">
            <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded px-3.5 py-2.5 text-xs text-slate-700">
              <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-slate-900">
                  Transmitancia estimada U ={' '}
                  <span className="font-mono font-semibold">{thermal.u.toFixed(2)} W/m²K</span> ·
                  Resistencia térmica Rt ={' '}
                  <span className="font-mono font-semibold">{thermal.rt.toFixed(2)} m²K/W</span>
                  {thermal.sdTotalM !== undefined && thermal.sdTotalM !== null && (
                    <>
                      {' '}
                      · Difusión vapor Sd ={' '}
                      <span className="font-mono font-semibold">
                        {formatSdM(thermal.sdTotalM)} m
                      </span>
                    </>
                  )}
                </p>
                <p className="text-slate-600 mt-0.5">{thermal.note}</p>
              </div>
            </div>

            {spec.mode === 'libres' && thermal.freeLayerRows && thermal.freeLayerRows.length > 0 && (
              <div>
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 mb-2">
                  Propiedades higrotérmicas por capa (DITEC / ISO 10456)
                </h3>
                <div className="overflow-x-auto border border-slate-200 rounded">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="text-left font-semibold px-3 py-2">Capa</th>
                        <th className="text-right font-semibold px-2.5 py-2">e (mm)</th>
                        <th className="text-right font-semibold px-2.5 py-2">λ / R</th>
                        <th className="text-right font-semibold px-2.5 py-2">R (m²K/W)</th>
                        <th className="text-right font-semibold px-2.5 py-2">μ [-]</th>
                        <th className="text-right font-semibold px-3 py-2">Sd (m)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {thermal.freeLayerRows.map((row) => (
                        <tr
                          key={row.id}
                          className={row.nested ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'}
                        >
                          <td className="px-3 py-1.5 font-medium text-slate-800">{row.label}</td>
                          <td className="px-2.5 py-1.5 text-right font-mono tabular-nums text-slate-700">
                            {row.thicknessMm}
                          </td>
                          <td className="px-2.5 py-1.5 text-right font-mono tabular-nums text-slate-600">
                            {row.lambdaOrR}
                          </td>
                          <td className="px-2.5 py-1.5 text-right font-mono tabular-nums text-slate-700">
                            {row.rValue.toFixed(3)}
                          </td>
                          <td className="px-2.5 py-1.5 text-right font-mono tabular-nums text-slate-600">
                            {formatVaporMu(row.vaporMu)}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums text-slate-700">
                            {formatSdM(row.sdM)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 mb-2">
                Referencia OGUC Art. 4.1.10 por zona térmica · {thermal.elementLabel}
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="text-left font-semibold px-3 py-2">Zona</th>
                      <th className="text-right font-semibold px-3 py-2">U máx. (W/m²K)</th>
                      <th className="text-right font-semibold px-3 py-2">Rt mín. (m²K/W)</th>
                      <th className="text-right font-semibold px-3 py-2">Evaluación preliminar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {CHILE_THERMAL_ZONES.map((z) => {
                      const lim = getOgucLimitsForElement(z, thermal.elementType);
                      const ok = thermal.u <= lim.maxU;
                      return (
                        <tr key={z.zone} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2 font-medium text-slate-800">{z.label}</td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-700">
                            {lim.maxU.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-700">
                            {lim.minRt.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right font-medium">
                            <span className={ok ? 'text-emerald-700' : 'text-amber-700'}>
                              {ok ? 'Cumple (est.)' : 'Excede U máx.'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 mb-2">
                Capítulos del listado oficial LOSCAT ED14-2026 (PDF)
              </h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {LOSCAT_CHAPTER_INDEX.map((chap) => (
                  <a
                    key={chap.code}
                    href={`${PDF_PATHS.thermal}#page=${chap.page}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-slate-200 rounded hover:border-blue-400 hover:bg-blue-50/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] font-semibold text-blue-700">
                        {chap.code}
                      </div>
                      <div className="text-xs text-slate-800 truncate">{chap.label}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 shrink-0">
                      p.{chap.page}
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
