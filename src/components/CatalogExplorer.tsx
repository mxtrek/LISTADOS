import { useMemo, useState } from 'react';
import { ArrowUpRight, Flame, Search, Volume2, Wand2 } from 'lucide-react';
import type { AcousticSolution, FireRating, FireSolution } from '../types/assembly';
import {
  CORE_MAP,
  PDF_PATHS,
  formatBoardsSummary,
  isHorizontalCategory,
} from '../data/catalogOptions';

interface CatalogExplorerProps {
  fireSolutions: FireSolution[];
  acousticSolutions: AcousticSolution[];
  onLoadFire: (sol: FireSolution) => void;
  onLoadAcoustic: (sol: AcousticSolution) => void;
}

export function CatalogExplorer({
  fireSolutions,
  acousticSolutions,
  onLoadFire,
  onLoadAcoustic,
}: CatalogExplorerProps) {
  const [sourceTab, setSourceTab] = useState<'fuego' | 'acustico'>('fuego');
  const [query, setQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('todos');
  const [sourceFilter, setSourceFilter] = useState<'todos' | 'tradicional' | 'ensayo' | 'asimilacion'>('todos');
  const [coreFilter, setCoreFilter] = useState<string>('todos');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');

  const matchesCategory = (cat: FireSolution['category']) => {
    if (categoryFilter === 'todos') return true;
    if (categoryFilter === 'muros') return !isHorizontalCategory(cat);
    return cat === categoryFilter;
  };

  const fireFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fireSolutions.filter((s) => {
      if (!matchesCategory(s.category)) return false;
      if (sourceFilter !== 'todos' && s.source !== sourceFilter) return false;
      if (ratingFilter !== 'todos' && s.fireRating !== ratingFilter) return false;
      if (coreFilter !== 'todos' && s.coreType !== coreFilter) return false;
      if (q) {
        const sourceKw = s.source === 'asimilacion' ? 'asimilacion asimilación asim' : s.source;
        const hay = `${s.code} ${s.title} ${sourceKw} ${s.institution} ${s.reportNumber} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [fireSolutions, query, sourceFilter, ratingFilter, coreFilter, categoryFilter]);

  const acousticFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return acousticSolutions.filter((s) => {
      if (!matchesCategory(s.category)) return false;
      if (coreFilter !== 'todos' && s.coreType !== coreFilter) return false;
      if (q) {
        const hay = `${s.code} ${s.title} ${s.institution} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [acousticSolutions, query, coreFilter, categoryFilter]);

  const fireRatings: FireRating[] = ['F-15', 'F-30', 'F-60', 'F-90', 'F-120', 'F-150', 'F-180', 'F-240'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900">
            Explorador de listados oficiales MINVU
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {fireSolutions.length} soluciones indexadas de Fuego (LOCF ED17-2025) y{' '}
            {acousticSolutions.length} soluciones Acústicas (LOSCAA ED13-2024: muros, losas y entrepisos).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={PDF_PATHS.fire}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            LOCF PDF <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={PDF_PATHS.acoustic}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            LOSCAA PDF <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 bg-slate-50/70">
          <div className="inline-flex rounded border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setSourceTab('fuego')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer whitespace-nowrap shrink-0 ${
                sourceTab === 'fuego'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Fuego ({fireSolutions.length})
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('acustico')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer whitespace-nowrap shrink-0 ${
                sourceTab === 'acustico'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              Acústico ({acousticSolutions.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar código (ej. ASIM), placa o institución..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-blue-600"
              />
            </div>

            <select
              aria-label="Filtrar por tipo de elemento"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
            >
              <option value="todos">Todos los elementos</option>
              <option value="muros">Muros / tabiques</option>
              <option value="cielo">Cielos</option>
              <option value="losa">Losas</option>
              <option value="entrepiso">Entrepisos</option>
              <option value="techumbre">Techumbres</option>
            </select>

            <select
              aria-label="Filtrar por núcleo"
              value={coreFilter}
              onChange={(e) => setCoreFilter(e.target.value)}
              className="text-xs text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
            >
              <option value="todos">Todos los núcleos</option>
              {Object.values(CORE_MAP).map((c) => (
                <option key={c.value} value={c.value}>
                  {c.shortLabel}
                </option>
              ))}
            </select>

            {sourceTab === 'fuego' && (
              <>
                <select
                  aria-label="Filtrar por tipo de respaldo"
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
                  className="text-xs text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
                >
                  <option value="todos">Todas las fuentes</option>
                  <option value="asimilacion">Asimilaciones (ASIM)</option>
                  <option value="ensayo">Ensayos</option>
                  <option value="tradicional">Tradicionales (A.1)</option>
                </select>
                <select
                  aria-label="Filtrar por clase F"
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600"
                >
                  <option value="todos">Todas F</option>
                  {fireRatings.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          {sourceTab === 'fuego' ? (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-3.5 py-2.5">Código</th>
                  <th className="text-left font-semibold px-3 py-2.5">Clase</th>
                  <th className="text-left font-semibold px-3 py-2.5">Solución</th>
                  <th className="text-left font-semibold px-3 py-2.5">Núcleo</th>
                  <th className="text-right font-semibold px-3 py-2.5">Espesor</th>
                  <th className="text-left font-semibold px-3 py-2.5">Informe</th>
                  <th className="text-right font-semibold px-3.5 py-2.5">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {fireFiltered.map((sol) => (
                  <tr key={sol.id} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      <span>{sol.code}</span>
                      {sol.source === 'asimilacion' && (
                        <span className="ml-1.5 px-1 py-0.5 text-[9.5px] font-sans font-semibold uppercase tracking-wide rounded bg-amber-50 text-amber-800 border border-amber-200">
                          ASIM
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-amber-700 whitespace-nowrap">
                      {sol.fireRating}
                    </td>
                    <td className="px-3 py-2.5 text-slate-800 max-w-md">
                      <div className="font-medium leading-snug">{sol.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        A: {formatBoardsSummary(sol.faceA)} · B: {formatBoardsSummary(sol.faceB)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                      {CORE_MAP[sol.coreType]?.shortLabel} {sol.coreDepthMm > 0 ? `${sol.coreDepthMm}` : ''}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {sol.totalThicknessMm} mm
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {sol.reportNumber}
                    </td>
                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadFire(sol)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 cursor-pointer"
                        >
                          <Wand2 className="w-3 h-3" />
                          Ver
                        </button>
                        <a
                          href={`${PDF_PATHS.fire}#page=${sol.pdfPage}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-mono font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100"
                        >
                          p.{sol.pdfPage}
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
                {fireFiltered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                      Sin resultados para tu búsqueda en el listado de Fuego.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-3.5 py-2.5">Código</th>
                  <th className="text-left font-semibold px-3 py-2.5">Índice</th>
                  <th className="text-left font-semibold px-3 py-2.5">Solución</th>
                  <th className="text-left font-semibold px-3 py-2.5">Núcleo</th>
                  <th className="text-right font-semibold px-3 py-2.5">Espesor</th>
                  <th className="text-left font-semibold px-3 py-2.5">Institución</th>
                  <th className="text-right font-semibold px-3.5 py-2.5">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {acousticFiltered.map((sol) => (
                  <tr key={sol.id} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {sol.code}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-blue-700 whitespace-nowrap">
                      {sol.metricLabel} {sol.rw} dB
                    </td>
                    <td className="px-3 py-2.5 text-slate-800 max-w-md">
                      <div className="font-medium leading-snug">{sol.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        A: {formatBoardsSummary(sol.faceA)} · B: {formatBoardsSummary(sol.faceB)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                      {CORE_MAP[sol.coreType]?.shortLabel} {sol.coreDepthMm > 0 ? `${sol.coreDepthMm}` : ''}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {sol.totalThicknessMm} mm
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                      {sol.institution}
                    </td>
                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadAcoustic(sol)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 cursor-pointer"
                        >
                          <Wand2 className="w-3 h-3" />
                          Ver
                        </button>
                        <a
                          href={`${PDF_PATHS.acoustic}#page=${sol.pdfPage}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-mono font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100"
                        >
                          p.{sol.pdfPage}
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
                {acousticFiltered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                      Sin resultados para tu búsqueda en el listado Acústico.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
