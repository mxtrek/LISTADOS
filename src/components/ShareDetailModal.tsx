import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Link2, Share2, X } from 'lucide-react';
import type { AssemblySpec } from '../types/assembly';
import { computeTotalThicknessMm } from '../data/catalogOptions';
import { buildShareUrl, buildShareUrlAsync, copyTextToClipboard } from '../utils/shareLink';

interface ShareDetailModalProps {
  spec: AssemblySpec;
  onClose: () => void;
}

export function ShareDetailModal({ spec, onClose }: ShareDetailModalProps) {
  const syncFallbackUrl = useMemo(() => buildShareUrl(spec), [spec]);
  const [shareUrl, setShareUrl] = useState(syncFallbackUrl);
  const totalMm = useMemo(() => computeTotalThicknessMm(spec), [spec]);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setShareUrl(syncFallbackUrl);
    buildShareUrlAsync(spec).then((compressedUrl) => {
      if (active) setShareUrl(compressedUrl);
    });
    return () => {
      active = false;
    };
  }, [spec, syncFallbackUrl]);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    } else {
      inputRef.current?.focus();
      inputRef.current?.select();
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 3000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-detail-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2 min-w-0">
            <Share2 className="w-4 h-4 text-blue-700 shrink-0" />
            <h2
              id="share-detail-modal-title"
              className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate"
            >
              Compartir enlace editable
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
            <div className="font-semibold text-slate-900 leading-snug">{spec.name || 'Solución constructiva'}</div>
            <div className="mt-1 font-mono text-[11px] text-slate-600">
              {spec.mode === 'libres' ? 'Capas libres' : 'Materiales listados'} · e = {totalMm} mm
              {spec.mode === 'libres'
                ? ` · ${(spec.freeLayers ?? []).length} capas`
                : ''}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="share-detail-url"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Link2 className="w-3.5 h-3.5 text-slate-500" />
                Enlace compacto para compartir
              </label>
              <span className="font-mono text-[10px] text-slate-500">
                {shareUrl.length} caracteres
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                id="share-detail-url"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 font-mono text-[11px] text-slate-800 bg-slate-50 border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  copyStatus === 'copied'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-700 text-white hover:bg-blue-800'
                }`}
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar enlace
                  </>
                )}
              </button>
            </div>
            {copyStatus === 'error' && (
              <p className="mt-1.5 text-[11px] text-amber-700">
                No se pudo copiar automáticamente; el enlace quedó seleccionado para usar Ctrl + C.
              </p>
            )}
            <p className="mt-2.5 text-[11px] text-slate-500 leading-relaxed">
              Toda la configuración de este muro viaja dentro del enlace (fragmento{' '}
              <span className="font-mono text-slate-700">#d=...</span>). Quien lo abra verá el mismo
              detalle listo para editar, sin necesidad de cuenta ni servidor, ideal para GitHub Pages.
            </p>
          </div>

          <div className="flex items-center justify-end pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
