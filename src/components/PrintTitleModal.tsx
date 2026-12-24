import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Printer, X } from 'lucide-react';
import type { AssemblySpec } from '../types/assembly';

interface PrintTitleModalProps {
  spec: AssemblySpec;
  initialTitle: string;
  onCancel: () => void;
  onConfirm: (title: string) => void;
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
  onCancel,
  onConfirm,
}: PrintTitleModalProps) {
  const [title, setTitle] = useState(initialTitle || buildDefaultWallTitle(spec));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const trimmed = title.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-sheet-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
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
            aria-label="Cerrar"
            className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="print-wall-title"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Título del muro
            </label>
            <input
              ref={inputRef}
              id="print-wall-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Muro perimetral fachada norte"
              className="w-full text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
              Se generará una lámina vertical en una página con tu logo en el encabezado, el corte en planta, el resumen técnico y tus datos al pie.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!trimmed}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir lámina
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
