import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Flame, Loader2, Printer, Volume2, X } from 'lucide-react';
import type {
  AcousticSolution,
  AssemblySpec,
  FireSolution,
  MatchResult,
} from '../types/assembly';

export interface PrintConfirmPayload {
  title: string;
  fireSolution: FireSolution | null;
  acousticSolution: AcousticSolution | null;
}

interface PrintTitleModalProps {
  spec: AssemblySpec;
  initialTitle: string;
  exactFireMatches?: MatchResult<FireSolution>[];
  exactAcousticMatches?: MatchResult<AcousticSolution>[];
  initialFireId?: string | null;
  initialAcousticId?: string | null;
  isPreparingPrint?: boolean;
  onCancel: () => void;
  onConfirm: (payload: PrintConfirmPayload) => void;
}

export function buildDefaultWallTitle(spec: AssemblySpec): string {
  if (spec.mode === 'libres') {
    const layers = spec.freeLayers ?? [];
    if (layers.length > 0) {
      return layers
        .map((layer) => {
          const base = `${layer.name} ${layer.thicknessMm} mm`;
          const children = layer.children ?? [];
          if (children.length === 0) return base;
          const nested = children.map((c) => `${c.name} ${c.thicknessMm} mm`).join(' + ');
          return `${base} (${nested})`;
        })
        .join(' + ');
    }
  }
  return spec.name || 'Solución constructiva';
}

export function PrintTitleModal({
  spec,
  initialTitle,
  exactFireMatches = [],
  exactAcousticMatches = [],
  initialFireId = null,
  initialAcousticId = null,
  isPreparingPrint = false,
  onCancel,
  onConfirm,
}: PrintTitleModalProps) {
  const [title, setTitle] = useState(initialTitle || buildDefaultWallTitle(spec));
  const [selectedFireId, setSelectedFireId] = useState<string>(() => {
    if (initialFireId && exactFireMatches.some((m) => m.solution.id === initialFireId)) {
      return initialFireId;
    }
    return exactFireMatches[0]?.solution.id ?? '';
  });
  const [selectedAcousticId, setSelectedAcousticId] = useState<string>(() => {
    if (
      initialAcousticId &&
      exactAcousticMatches.some((m) => m.solution.id === initialAcousticId)
    ) {
      return initialAcousticId;
    }
    return exactAcousticMatches[0]?.solution.id ?? '';
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const isCatalogMode = spec.mode !== 'libres';
  const showOfficialSection =
    isCatalogMode && (exactFireMatches.length > 0 || exactAcousticMatches.length > 0);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPreparingPrint) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel, isPreparingPrint]);

  const trimmed = title.trim();

  const chosenFire = isCatalogMode
    ? exactFireMatches.find((m) => m.solution.id === selectedFireId)?.solution ??
      exactFireMatches[0]?.solution ??
      null
    : null;
  const chosenAcoustic = isCatalogMode
    ? exactAcousticMatches.find((m) => m.solution.id === selectedAcousticId)?.solution ??
      exactAcousticMatches[0]?.solution ??
      null
    : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed || isPreparingPrint) return;
    onConfirm({
      title: trimmed,
      fireSolution: chosenFire,
      acousticSolution: chosenAcoustic,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-sheet-modal-title"
      onClick={() => {
        if (!isPreparingPrint) onCancel();
      }}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Printer className="w-4 h-4 text-blue-700 shrink-0" />
            <h2
              id="print-sheet-modal-title"
              className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate"
            >
              Imprimir ficha técnica
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isPreparingPrint}
            aria-label="Cerrar"
            className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto pane-scroll">
          <div>
            <label
              htmlFor="print-wall-title"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Título del detalle
            </label>
            <input
              ref={inputRef}
              id="print-wall-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isPreparingPrint}
              placeholder="Ej: Muro perimetral fachada norte"
              className="w-full text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50"
            />
          </div>

          {showOfficialSection && (
            <div className="space-y-3 pt-1 border-t border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                Soluciones exactas (100%) a incluir con recorte PDF
              </div>

              {/* Fire exact solutions */}
              {exactFireMatches.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      Fuego · LOCF ED17
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-500">
                      {exactFireMatches.length === 1
                        ? '1 solución exacta'
                        : `${exactFireMatches.length} opciones al 100%`}
                    </span>
                  </div>

                  {exactFireMatches.length === 1 ? (
                    <div className="rounded border border-amber-200 bg-amber-50/50 px-3 py-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono font-bold text-amber-950">
                          {exactFireMatches[0].solution.fireRating} · {exactFireMatches[0].solution.code}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-600">
                          {exactFireMatches[0].solution.institution} · pág. {exactFireMatches[0].solution.pdfPage}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">
                        {exactFireMatches[0].solution.title}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pane-scroll pr-0.5">
                      {exactFireMatches.map((m) => {
                        const checked = selectedFireId === m.solution.id;
                        return (
                          <label
                            key={m.solution.id}
                            className={`flex items-start gap-2 rounded border px-3 py-2 text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'border-amber-500 bg-amber-50/70'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="print-fire-solution"
                              value={m.solution.id}
                              checked={checked}
                              disabled={isPreparingPrint}
                              onChange={() => setSelectedFireId(m.solution.id)}
                              className="mt-0.5 accent-amber-600 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <span className="font-mono font-bold text-amber-950">
                                  {m.solution.fireRating} · {m.solution.code}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500">
                                  {m.solution.institution} · pág. {m.solution.pdfPage}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">
                                {m.solution.title}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Acoustic exact solutions */}
              {exactAcousticMatches.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                      <Volume2 className="w-3.5 h-3.5 text-blue-700" />
                      Acústico · LOSCAA ED13
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-500">
                      {exactAcousticMatches.length === 1
                        ? '1 solución exacta'
                        : `${exactAcousticMatches.length} opciones al 100%`}
                    </span>
                  </div>

                  {exactAcousticMatches.length === 1 ? (
                    <div className="rounded border border-blue-200 bg-blue-50/50 px-3 py-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono font-bold text-blue-950">
                          {exactAcousticMatches[0].solution.metricLabel}{' '}
                          {exactAcousticMatches[0].solution.rw} dB ·{' '}
                          {exactAcousticMatches[0].solution.code}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-600">
                          {exactAcousticMatches[0].solution.institution} · pág.{' '}
                          {exactAcousticMatches[0].solution.pdfPage}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">
                        {exactAcousticMatches[0].solution.title}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pane-scroll pr-0.5">
                      {exactAcousticMatches.map((m) => {
                        const checked = selectedAcousticId === m.solution.id;
                        return (
                          <label
                            key={m.solution.id}
                            className={`flex items-start gap-2 rounded border px-3 py-2 text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'border-blue-600 bg-blue-50/70'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="print-acoustic-solution"
                              value={m.solution.id}
                              checked={checked}
                              disabled={isPreparingPrint}
                              onChange={() => setSelectedAcousticId(m.solution.id)}
                              className="mt-0.5 accent-blue-700 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <span className="font-mono font-bold text-blue-950">
                                  {m.solution.metricLabel} {m.solution.rw} dB · {m.solution.code}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500">
                                  {m.solution.institution} · pág. {m.solution.pdfPage}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">
                                {m.solution.title}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="text-[11px] text-slate-500 leading-relaxed">
            {showOfficialSection
              ? 'Se imprimirá la ficha técnica con el detalle, el resumen normativo y los recortes PDF oficiales de las soluciones indicadas.'
              : 'Se generará una lámina vertical con tu logo en el encabezado, el detalle del corte, el resumen técnico y tus datos al pie.'}
          </p>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={isPreparingPrint}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer disabled:opacity-40"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!trimmed || isPreparingPrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {isPreparingPrint ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Preparando recortes PDF...
                </>
              ) : (
                <>
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir lámina
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
