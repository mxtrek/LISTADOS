import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Layers,
  Lightbulb,
  ShieldCheck,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import type { AssemblySpec } from '../types/assembly';
import type { HygrothermalResult } from '../data/hygrothermal';
import type {
  HygroRecommendation,
  RecommendationCategory,
  RecommendationsBundle,
} from '../utils/hygroRecommendations';

interface HygroRecommendationsModalProps {
  bundle: RecommendationsBundle;
  currentResult: HygrothermalResult;
  onClose: () => void;
  onApply: (nextSpec: AssemblySpec, recommendation: HygroRecommendation) => void;
}

const CATEGORY_META: Record<
  RecommendationCategory,
  { label: string; icon: typeof Layers }
> = {
  barrera_vapor: { label: 'Barrera de vapor', icon: ShieldCheck },
  membrana_exterior: { label: 'Cara fría / exterior', icon: Wind },
  aumentar_aislacion: { label: 'Aumentar aislación', icon: Thermometer },
  agregar_aislacion: { label: 'Agregar aislación', icon: Layers },
  combinada: { label: 'Solución combinada', icon: Lightbulb },
};

export function HygroRecommendationsModal({
  bundle,
  currentResult,
  onClose,
  onApply,
}: HygroRecommendationsModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeIssues: string[] = [];
  if (bundle.hasSurfaceCond) activeIssues.push('Condensación superficial');
  if (bundle.hasMoldRisk) activeIssues.push('Riesgo de moho (HRsi ≥ 80%)');
  if (bundle.hasInterstitialCond) {
    const count = currentResult.condensingInterfaces.length;
    activeIssues.push(
      `Condensación intersticial (${count} ${count === 1 ? 'interfaz' : 'interfaces'})`
    );
  }
  if (bundle.failsOguc && bundle.maxUOguc !== null) {
    activeIssues.push(
      `Valor U sobre máximo ${bundle.zoneLabel ?? 'zona'} (${bundle.maxUOguc.toFixed(2)} W/m²K)`
    );
  }
  if (bundle.failsPpda && bundle.maxUPpda !== null) {
    activeIssues.push(
      `Valor U sobre máximo PPDA ${bundle.ppdaLabel ?? ''} (${bundle.maxUPpda.toFixed(2)} W/m²K)`
    );
  }

  const allOk = activeIssues.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hygro-rec-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
            <h2
              id="hygro-rec-modal-title"
              className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate"
            >
              Recomendaciones higrotérmicas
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

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Diagnosis banner */}
          {allOk ? (
            <div className="flex items-start gap-2.5 px-3.5 py-3 rounded border border-emerald-200 bg-emerald-50/60 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-semibold">Esta solución no presenta condensación ni riesgo de moho.</div>
                <div className="text-emerald-800/90 mt-0.5 font-mono text-[11px]">
                  U = {currentResult.u.toFixed(2)} W/m²K · Tsi = {currentResult.surface.tsiC.toFixed(1)} °C · HRsi ={' '}
                  {currentResult.surface.hrsiPct.toFixed(0)}%
                </div>
              </div>
            </div>
          ) : (
            <div className="px-3.5 py-2.5 rounded border border-amber-200 bg-amber-50/55 text-xs text-amber-950 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                Aspectos detectados para corregir:
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-amber-900">
                {activeIssues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
              {currentResult.condensingInterfaces.length > 0 && (
                <div className="pt-1 text-[11px] text-amber-900/90">
                  <span className="font-medium">Plano(s) con condensación:</span>{' '}
                  {currentResult.condensingInterfaces
                    .slice(0, 4)
                    .map((i) => i.label)
                    .join(', ')}
                  {currentResult.condensingInterfaces.length > 4 ? '…' : ''}
                </div>
              )}
            </div>
          )}

          {/* Proposal list */}
          {bundle.recommendations.length > 0 ? (
            <div className="space-y-2.5">
              <div className="text-[11px] font-medium text-slate-600">
                Todas las propuestas fueron recalculadas con NCh 853 / NCh 1973 para el clima actual. Elige una para aplicarla automáticamente al configurador:
              </div>

              {bundle.recommendations.map((rec) => {
                const meta = CATEGORY_META[rec.category];
                const Icon = meta.icon;
                const surfOk =
                  !rec.preview.surface.hasCondensation && !rec.preview.surface.hasMoldRisk;
                const intOk = !rec.preview.hasInterstitialCondensation;

                return (
                  <div
                    key={rec.id}
                    className={`border rounded-md p-3.5 transition-colors ${
                      rec.solvesAll
                        ? 'border-emerald-200 bg-emerald-50/25 hover:border-emerald-300'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                            <Icon className="w-3 h-3 text-slate-500" />
                            {meta.label}
                          </span>
                          {rec.solvesAll ? (
                            <span className="text-[10px] font-semibold text-emerald-700">
                              · Cumple todo
                            </span>
                          ) : rec.solvesAllHygro ? (
                            <span className="text-[10px] font-semibold text-emerald-700">
                              · Elimina condensación y moho
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-amber-700">
                              · Mejora parcial
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                          {rec.title}
                        </h3>

                        <div className="text-xs text-slate-700 leading-snug">
                          <span className="font-semibold text-slate-800">Ubicación:</span>{' '}
                          {rec.placement}
                        </div>

                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {rec.reason}
                        </p>

                        {/* Result preview row */}
                        <div className="pt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px]">
                          <span className="text-slate-700">
                            U: <strong>{rec.preview.u.toFixed(2)}</strong>
                            {rec.meetsOguc === false || rec.meetsPpda === false ? (
                              <span className="text-amber-700"> (sobre máx.)</span>
                            ) : rec.meetsOguc === true || rec.meetsPpda === true ? (
                              <span className="text-emerald-700"> (cumple)</span>
                            ) : null}
                          </span>
                          <span className={surfOk ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                            Sup.: {rec.preview.surface.hasCondensation ? 'Condensa' : rec.preview.surface.hasMoldRisk ? 'Moho' : 'OK'}
                          </span>
                          <span className={intOk ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                            Int.: {rec.preview.interstitialExempt ? 'Exento' : intOk ? 'OK' : 'Condensa'}
                          </span>
                          <span className="text-slate-500">
                            HRsi {rec.preview.surface.hrsiPct.toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onApply(rec.nextSpec, rec)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer self-center"
                      >
                        Aplicar
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            !allOk && (
              <div className="px-3.5 py-4 rounded border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600 text-center leading-relaxed">
                No se encontró una modificación automática simple que corrija este caso. Prueba revisando manualmente el orden de las capas desde Cara A (interior) hacia Cara B (exterior).
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200 bg-slate-50/70 shrink-0">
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
  );
}
