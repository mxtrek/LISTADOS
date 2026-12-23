import { Bookmark, Copy, FolderOpen, Trash2 } from 'lucide-react';
import type { AssemblySpec, SavedAssembly } from '../types/assembly';
import {
  CORE_MAP,
  INSULATION_MAP,
  computeTotalThicknessMm,
  formatBoardsSummary,
} from '../data/catalogOptions';

interface SavedAssembliesProps {
  items: SavedAssembly[];
  onLoad: (spec: AssemblySpec) => void;
  onDuplicate: (spec: AssemblySpec) => void;
  onDelete: (id: string) => void;
  onGoBuilder: () => void;
}

export function SavedAssemblies({
  items,
  onLoad,
  onDuplicate,
  onDelete,
  onGoBuilder,
}: SavedAssembliesProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-md px-6 py-16 text-center">
        <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-3" />
        <h2 className="font-display text-xl font-bold uppercase tracking-wide text-slate-900">
          Aún no tienes detalles guardados
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5">
          Configura un tabique o muro en el configurador y pulsa «Guardar detalle» para conservar su
          ficha y sus coincidencias normativas en este navegador.
        </p>
        <button
          type="button"
          onClick={onGoBuilder}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
        >
          Ir al configurador
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900">
          Detalles guardados
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {items.length} {items.length === 1 ? 'ficha almacenada' : 'fichas almacenadas'} localmente en este equipo.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {items.map((entry) => {
          const { spec } = entry;
          const totalMm = computeTotalThicknessMm(spec);
          const dateLabel = new Date(entry.savedAt).toLocaleDateString('es-CL', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          });

          return (
            <div
              key={spec.id}
              className="bg-white border border-slate-200 rounded-md p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-medium text-slate-500">
                        e = {totalMm} mm
                      </span>
                      {spec.mode === 'libres' && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-[11px] font-medium text-slate-500">
                            Capas libres
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 mt-1 leading-snug">
                      {spec.name}
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {dateLabel}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                  {spec.mode === 'libres' ? (
                    <div>
                      <span className="font-medium text-slate-700">Capas libres:</span>{' '}
                      {(spec.freeLayers ?? []).length} capas
                      {(spec.freeLayers ?? []).length > 0
                        ? ` (${(spec.freeLayers ?? [])
                            .slice(0, 4)
                            .map((l) => `${l.name} ${l.thicknessMm}mm`)
                            .join(' + ')}${(spec.freeLayers ?? []).length > 4 ? '…' : ''})`
                        : ''}
                    </div>
                  ) : (
                    <>
                      <div>
                        <span className="font-medium text-slate-700">Núcleo:</span>{' '}
                        {CORE_MAP[spec.coreType]?.shortLabel} {spec.coreDepthMm > 0 ? `${spec.coreDepthMm} mm` : ''}
                      </div>
                      <div>
                        <span className="font-medium text-slate-700">Placas:</span>{' '}
                        A: {formatBoardsSummary(spec.faceABoards)} · B: {formatBoardsSummary(spec.faceBBoards)}
                      </div>
                      <div>
                        <span className="font-medium text-slate-700">Aislación:</span>{' '}
                        {INSULATION_MAP[spec.insulationType]?.shortLabel}
                        {spec.insulationThicknessMm > 0 ? ` ${spec.insulationThicknessMm} mm` : ''}
                        {spec.eifsThicknessMm ? ` + EIFS ${spec.eifsThicknessMm} mm` : ''}
                      </div>
                    </>
                  )}
                </div>

                {(spec.mode !== 'libres' ||
                  (entry.thermalU !== undefined && entry.thermalRt !== undefined)) && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    {entry.thermalU !== undefined && entry.thermalRt !== undefined && (
                      <span className="font-mono font-semibold text-emerald-700">
                        U {entry.thermalU.toFixed(2)} · Rt {entry.thermalRt.toFixed(2)}
                      </span>
                    )}
                    {spec.mode !== 'libres' && (
                      <>
                        <span className="font-mono font-semibold text-amber-700">
                          Fuego: {entry.topFireRating ?? '—'}
                          {entry.topFireCode ? ` (${entry.topFireCode})` : ''}
                        </span>
                        <span className="font-mono font-semibold text-blue-700">
                          Acústico: {entry.topAcousticMetric ?? '—'}
                          {entry.topAcousticCode ? ` (${entry.topAcousticCode})` : ''}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onLoad(spec)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Cargar
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(spec)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(spec.id)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-500 bg-white border border-slate-200 rounded hover:text-red-700 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                  aria-label="Eliminar detalle guardado"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
