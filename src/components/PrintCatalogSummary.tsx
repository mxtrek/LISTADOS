import type { AcousticSolution, AssemblySpec, FireSolution, MatchResult } from '../types/assembly';
import {
  CORE_MAP,
  INSULATION_MAP,
  STUD_CONFIG_OPTIONS,
  WALL_CATEGORY_OPTIONS,
  formatBoardsSummary,
} from '../data/catalogOptions';
import { estimateThermalPerformance } from '../data/thermalReference';

interface PrintCatalogSummaryProps {
  spec: AssemblySpec;
  fireResults: MatchResult<FireSolution>[];
  acousticResults: MatchResult<AcousticSolution>[];
  selectedFireSolution?: FireSolution | null;
  selectedAcousticSolution?: AcousticSolution | null;
  fireCropDataUrl?: string | null;
  acousticCropDataUrl?: string | null;
  showFire?: boolean;
  showAcoustic?: boolean;
  showThermal?: boolean;
  alwaysVisible?: boolean;
}

export function PrintCatalogSummary({
  spec,
  fireResults,
  acousticResults,
  selectedFireSolution = null,
  selectedAcousticSolution = null,
  fireCropDataUrl = null,
  acousticCropDataUrl = null,
  showFire = true,
  showAcoustic = true,
  showThermal = true,
  alwaysVisible = false,
}: PrintCatalogSummaryProps) {
  const topFire = fireResults[0];
  const topAcoustic = acousticResults[0];
  const effectiveFireSol = selectedFireSolution ?? topFire?.solution ?? null;
  const effectiveFireScore = selectedFireSolution ? 100 : topFire?.score ?? 0;
  const effectiveAcousticSol = selectedAcousticSolution ?? topAcoustic?.solution ?? null;
  const effectiveAcousticScore = selectedAcousticSolution ? 100 : topAcoustic?.score ?? 0;

  const thermal = estimateThermalPerformance(spec);
  const categoryLabel =
    WALL_CATEGORY_OPTIONS.find((c) => c.value === spec.category)?.label ?? spec.category;
  const studConfigLabel =
    STUD_CONFIG_OPTIONS.find((s) => s.value === spec.studConfig)?.label ?? spec.studConfig;

  const hasOfficialCrops =
    spec.mode !== 'libres' && Boolean(fireCropDataUrl || acousticCropDataUrl);

  return (
    <div
      className={`${
        alwaysVisible ? 'block' : 'hidden print:block'
      } space-y-2.5`}
    >
      {spec.mode !== 'libres' && (
        <div className="border border-slate-300 rounded overflow-hidden print-avoid-break">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-display text-xs font-bold uppercase tracking-wider text-slate-800">
            Especificación constructiva
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 px-3 py-2 text-[10px]">
            <div>
              <span className="text-slate-500">Categoría:</span>{' '}
              <span className="font-semibold text-slate-900">{categoryLabel}</span>
            </div>
            <div>
              <span className="text-slate-500">Estructura:</span>{' '}
              <span className="font-semibold text-slate-900">
                {CORE_MAP[spec.coreType]?.shortLabel ?? spec.coreType} {spec.coreDepthMm} mm
                {CORE_MAP[spec.coreType]?.supportsConfig ? ` · ${studConfigLabel}` : ''}
                {CORE_MAP[spec.coreType]?.supportsSpacing && spec.spacingCm
                  ? ` @${spec.spacingCm} cm`
                  : ''}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Cara A (Interior):</span>{' '}
              <span className="font-medium text-slate-900">
                {formatBoardsSummary(spec.faceABoards)}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Cara B (Exterior):</span>{' '}
              <span className="font-medium text-slate-900">
                {formatBoardsSummary(spec.faceBBoards)}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Aislación:</span>{' '}
              <span className="font-medium text-slate-900">
                {spec.insulationType === 'ninguna'
                  ? 'Sin aislación'
                  : `${INSULATION_MAP[spec.insulationType]?.shortLabel ?? spec.insulationType} ${spec.insulationThicknessMm} mm${spec.doubleInsulation ? ' (doble)' : ''}`}
              </span>
            </div>
            {Boolean(spec.eifsThicknessMm && spec.eifsThicknessMm > 0) && (
              <div>
                <span className="text-slate-500">EIFS exterior:</span>{' '}
                <span className="font-medium text-slate-900">EPS {spec.eifsThicknessMm} mm + estuco</span>
              </div>
            )}
          </div>
        </div>
      )}

      {(showFire || showAcoustic || showThermal) && (
        <div className="grid grid-cols-3 gap-2 print-avoid-break">
          {showFire && (
            <div className="border border-slate-300 rounded px-3 py-2">
              <div className="font-display text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Fuego · LOCF ED17
              </div>
              {effectiveFireSol ? (
                <>
                  <div className="font-display text-lg font-bold text-slate-900 leading-tight mt-0.5">
                    {effectiveFireSol.fireRating}
                  </div>
                  <div className="font-mono text-[9.5px] text-slate-600 mt-0.5">
                    {effectiveFireSol.code} · {effectiveFireScore}% coinc.
                  </div>
                </>
              ) : (
                <div className="text-[10px] text-slate-500 mt-1">Sin coincidencia</div>
              )}
            </div>
          )}

          {showAcoustic && (
            <div className="border border-slate-300 rounded px-3 py-2">
              <div className="font-display text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Acústico · LOSCAA ED13
              </div>
              {effectiveAcousticSol ? (
                <>
                  <div className="font-display text-lg font-bold text-slate-900 leading-tight mt-0.5">
                    {effectiveAcousticSol.metricLabel} {effectiveAcousticSol.rw} dB
                  </div>
                  <div className="font-mono text-[9.5px] text-slate-600 mt-0.5">
                    {effectiveAcousticSol.code} · {effectiveAcousticScore}% coinc.
                  </div>
                </>
              ) : (
                <div className="text-[10px] text-slate-500 mt-1">Sin coincidencia</div>
              )}
            </div>
          )}

          {showThermal && (
            <div className="border border-slate-300 rounded px-3 py-2">
              <div className="font-display text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Térmico estimado
              </div>
              <div className="font-mono text-base font-bold text-slate-900 leading-tight mt-0.5 tabular-nums">
                U {thermal.u.toFixed(2)} <span className="text-[9px] font-normal text-slate-500">W/m²K</span>
              </div>
              <div className="font-mono text-[9.5px] text-slate-600 mt-0.5 tabular-nums">
                Rt {thermal.rt.toFixed(2)} m²K/W
              </div>
            </div>
          )}
        </div>
      )}

      {hasOfficialCrops && (
        <div className="border border-slate-300 rounded overflow-hidden bg-white print-avoid-break">
          <div className="bg-slate-100 px-3 py-1 border-b border-slate-300 font-display text-[11px] font-bold uppercase tracking-wider text-slate-800">
            Respaldo oficial de listados · Recortes PDF
          </div>
          <div
            className={`grid gap-2.5 p-2.5 ${
              fireCropDataUrl && acousticCropDataUrl
                ? 'grid-cols-1 sm:grid-cols-2 print:grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {fireCropDataUrl && (
              <div className="border border-amber-200 rounded bg-white overflow-hidden flex flex-col print-avoid-break">
                <div className="flex flex-wrap items-center justify-between gap-1 px-2.5 py-1 bg-amber-50/70 border-b border-amber-200 text-[9.5px]">
                  <span className="font-semibold text-amber-950">
                    Fuego · LOCF ED17
                  </span>
                  {effectiveFireSol && (
                    <span className="font-mono text-slate-600">
                      {effectiveFireSol.code} · {effectiveFireSol.fireRating} · pág. {effectiveFireSol.pdfPage}
                    </span>
                  )}
                </div>
                <div className="p-1.5 flex-1 flex items-center justify-center bg-white">
                  <img
                    src={fireCropDataUrl}
                    alt={
                      effectiveFireSol
                        ? `Recorte oficial LOCF ${effectiveFireSol.code}`
                        : 'Recorte oficial LOCF fuego'
                    }
                    className="w-full h-auto max-h-72 print:max-h-[96mm] object-contain mx-auto"
                  />
                </div>
              </div>
            )}

            {acousticCropDataUrl && (
              <div className="border border-blue-200 rounded bg-white overflow-hidden flex flex-col print-avoid-break">
                <div className="flex flex-wrap items-center justify-between gap-1 px-2.5 py-1 bg-blue-50/70 border-b border-blue-200 text-[9.5px]">
                  <span className="font-semibold text-blue-950">
                    Acústico · LOSCAA ED13
                  </span>
                  {effectiveAcousticSol && (
                    <span className="font-mono text-slate-600">
                      {effectiveAcousticSol.code} · {effectiveAcousticSol.metricLabel}{' '}
                      {effectiveAcousticSol.rw} dB · pág. {effectiveAcousticSol.pdfPage}
                    </span>
                  )}
                </div>
                <div className="p-1.5 flex-1 flex items-center justify-center bg-white">
                  <img
                    src={acousticCropDataUrl}
                    alt={
                      effectiveAcousticSol
                        ? `Recorte oficial LOSCAA ${effectiveAcousticSol.code}`
                        : 'Recorte oficial LOSCAA acústico'
                    }
                    className="w-full h-auto max-h-80 print:max-h-[96mm] object-contain mx-auto"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
