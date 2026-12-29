import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Bookmark, Building2, Flame, Layers, Thermometer, Volume2, X } from 'lucide-react';
import type {
  AcousticSolution,
  AssemblySpec,
  BuildingElementPosition,
  ExternalReportData,
  FireSolution,
  MatchResult,
} from '../types/assembly';
import {
  CORE_MAP,
  INSULATION_MAP,
  STUD_CONFIG_OPTIONS,
  WALL_CATEGORY_OPTIONS,
  computeTotalThicknessMm,
  formatBoardsSummary,
} from '../data/catalogOptions';
import { formatSdM, formatVaporMu, getLayerSdM } from '../data/ditecMaterials';
import { estimateThermalPerformance } from '../data/thermalReference';
import {
  computeHygrothermalAnalysis,
  evaluatePpdaRequirement,
  findCityOrMacro,
  resolveClimate,
  resolveFreeModeOptions,
} from '../data/hygrothermal';

import {
  BUILDING_POSITION_MAP,
  BUILDING_POSITION_OPTIONS,
  inferPositionFromSpec,
  type ProjectMeta,
} from '../utils/projectPositions';

interface SaveDetailModalProps {
  spec: AssemblySpec;
  topFire?: MatchResult<FireSolution>;
  topAcoustic?: MatchResult<AcousticSolution>;
  externalReport?: ExternalReportData | null;
  printTitle?: string;
  existingProjects?: ProjectMeta[];
  onCancel: () => void;
  onConfirm: (payload: {
    name: string;
    thermalU: number;
    thermalRt: number;
    sdTotalM: number | 'inf' | null;
    projectName?: string;
    elementPosition?: BuildingElementPosition;
  }) => void;
}

function buildDescriptiveNameFromFreeLayers(spec: AssemblySpec): string {
  const layers = spec.freeLayers ?? [];
  if (layers.length === 0) return spec.name || 'Solución de capas libres';
  const parts = layers.map((layer) => {
    const base = `${layer.name} ${layer.thicknessMm} mm`;
    const children = layer.children ?? [];
    if (children.length === 0) return base;
    const nested = children.map((c) => `${c.name} ${c.thicknessMm} mm`).join(' + ');
    return `${base} (${nested})`;
  });
  return `${parts.join(' + ')}`;
}

export function SaveDetailModal({
  spec,
  topFire,
  topAcoustic,
  externalReport = null,
  printTitle = '',
  existingProjects = [],
  onCancel,
  onConfirm,
}: SaveDetailModalProps) {
  const hasExternalReport = Boolean(
    externalReport && (externalReport.therm.enabled || externalReport.ditec.enabled)
  );
  const initialName =
    externalReport?.title?.trim() ||
    printTitle.trim() ||
    (spec.mode === 'libres' ? buildDescriptiveNameFromFreeLayers(spec) : spec.name || '');
  const [name, setName] = useState(initialName);
  const suggestedPosition = useMemo(() => inferPositionFromSpec(spec), [spec]);
  const [projectName, setProjectName] = useState(externalReport?.projectName ?? '');
  const [elementPosition, setElementPosition] = useState<BuildingElementPosition>(
    externalReport?.elementPosition ?? suggestedPosition
  );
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

  const isFree = spec.mode === 'libres';
  const freeOpts = resolveFreeModeOptions(spec);
  const totalMm = computeTotalThicknessMm(spec);
  const thermal = useMemo(() => estimateThermalPerformance(spec), [spec]);
  const climate = resolveClimate(spec);
  const hygro = useMemo(
    () => (isFree ? computeHygrothermalAnalysis(spec, climate) : null),
    [isFree, spec, climate]
  );

  const locationInfo = findCityOrMacro(climate.cityId);
  const ppda = useMemo(
    () =>
      hygro && freeOpts.hygrothermalCalc
        ? evaluatePpdaRequirement(spec, climate.cityId, hygro.u)
        : null,
    [hygro, freeOpts.hygrothermalCalc, spec, climate.cityId]
  );
  const categoryLabel =
    WALL_CATEGORY_OPTIONS.find((c) => c.value === spec.category)?.label ?? spec.category;
  const studConfigLabel =
    STUD_CONFIG_OPTIONS.find((s) => s.value === spec.studConfig)?.label ?? spec.studConfig;

  const showFireMatch = !isFree || freeOpts.verifyFire;
  const showAcousticMatch = !isFree || freeOpts.verifyAcoustic;

  const finalU = hygro ? hygro.u : thermal.u;
  const finalRt = hygro ? hygro.rt : thermal.rt;
  const finalSd = hygro ? hygro.sdTotalM : (thermal.sdTotalM ?? null);

  const trimmedName = name.trim();
  const trimmedProjectName = projectName.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmedName) return;
    onConfirm({
      name: trimmedName,
      thermalU: finalU,
      thermalRt: finalRt,
      sdTotalM: finalSd,
      projectName: trimmedProjectName || undefined,
      elementPosition: trimmedProjectName ? elementPosition : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-detail-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-blue-700 shrink-0" />
            <h2
              id="save-detail-title"
              className="font-display text-lg font-bold uppercase tracking-wide text-slate-900"
            >
              {hasExternalReport ? 'Guardar reporte completo' : 'Guardar detalle constructivo'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar"
            className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 pane-scroll">
          {/* Name input */}
          <div>
            <label
              htmlFor="save-detail-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nombre del detalle
            </label>
            <input
              ref={inputRef}
              id="save-detail-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Tabique baño piso 2, Muro perimetral sur..."
              className="w-full text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-600"
            />
          </div>

          {/* Optional project assignment creating a folder in Guardados */}
          <div className="border border-slate-200 rounded-md p-3 bg-slate-50/50 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <Building2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>Carpeta de proyecto (opcional)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="save-detail-project"
                  className="block text-[10.5px] font-medium text-slate-600 mb-0.5"
                >
                  Nombre del proyecto
                </label>
                <input
                  id="save-detail-project"
                  type="text"
                  list="save-existing-projects-list"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Ej: Casa Sur (crea carpeta en Guardados)"
                  className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                {existingProjects.length > 0 && (
                  <datalist id="save-existing-projects-list">
                    {existingProjects.map((p) => (
                      <option key={p.name} value={p.name} />
                    ))}
                  </datalist>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <label
                    htmlFor="save-detail-position"
                    className="block text-[10.5px] font-medium text-slate-600"
                  >
                    Posición en el edificio
                  </label>
                  {trimmedProjectName && elementPosition !== suggestedPosition && (
                    <button
                      type="button"
                      onClick={() => setElementPosition(suggestedPosition)}
                      className="text-[10px] font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      Sugerida: {BUILDING_POSITION_MAP[suggestedPosition].shortLabel}
                    </button>
                  )}
                </div>
                <select
                  id="save-detail-position"
                  disabled={!trimmedProjectName}
                  value={elementPosition}
                  onChange={(e) => setElementPosition(e.target.value as BuildingElementPosition)}
                  className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2 py-1.5 disabled:opacity-50 disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {BUILDING_POSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Technical summary box */}
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-50 border-b border-slate-200">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                  Resumen de especificaciones técnicas
                </span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-600">
                {isFree ? 'Capas libres' : 'Materiales listados'} · e = {totalMm} mm
              </span>
            </div>

            <div className="p-3.5 space-y-3 text-xs">
              {isFree ? (
                <>
                  {(spec.freeLayers ?? []).length === 0 ? (
                    <p className="text-slate-400 italic">Sin capas definidas.</p>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200 rounded">
                      <table className="w-full text-[11px]">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="text-left font-semibold px-2.5 py-1.5">Capa (A → B)</th>
                            <th className="text-right font-semibold px-2 py-1.5">e (mm)</th>
                            <th className="text-right font-semibold px-2 py-1.5">λ / R</th>
                            <th className="text-right font-semibold px-2 py-1.5">μ [-]</th>
                            <th className="text-right font-semibold px-2.5 py-1.5">Sd (m)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(spec.freeLayers ?? []).flatMap((layer, idx) => {
                            const isExempt = Boolean(
                              layer.hygroExempt || layer.hatch === 'quadro_40x25'
                            );
                            const mainSd = isExempt ? null : getLayerSdM(layer);
                            const mainProp = isExempt
                              ? 'Exento §1.3'
                              : layer.lambdaWmK && layer.lambdaWmK > 0
                              ? `λ ${layer.lambdaWmK}`
                              : layer.thermalR !== undefined && layer.thermalR !== null
                              ? `R ${layer.thermalR.toFixed(2)}`
                              : '—';
                            const rows = [
                              <tr
                                key={layer.id}
                                className={isExempt ? 'bg-slate-50/70 text-slate-500 italic' : 'hover:bg-slate-50/70'}
                              >
                                <td className="px-2.5 py-1.5 font-medium text-slate-800">
                                  <span className="font-mono text-slate-400 mr-1.5">
                                    C{idx + 1}
                                  </span>
                                  {layer.name}
                                </td>
                                <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700">
                                  {layer.thicknessMm}
                                </td>
                                <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600 not-italic">
                                  {mainProp}
                                </td>
                                <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600">
                                  {isExempt ? '—' : formatVaporMu(layer.vaporMu ?? null)}
                                </td>
                                <td className="px-2.5 py-1.5 text-right font-mono tabular-nums text-slate-700">
                                  {isExempt ? '—' : formatSdM(mainSd)}
                                </td>
                              </tr>,
                            ];

                            (layer.children ?? []).forEach((child) => {
                              const childSd = getLayerSdM(child);
                              const childProp =
                                child.lambdaWmK && child.lambdaWmK > 0
                                  ? `λ ${child.lambdaWmK}`
                                  : child.thermalR !== undefined && child.thermalR !== null
                                  ? `R ${child.thermalR.toFixed(2)}`
                                  : '—';
                              rows.push(
                                <tr key={child.id} className="bg-amber-50/40">
                                  <td className="pl-6 pr-2.5 py-1 text-slate-700">
                                    <span className="text-amber-600 mr-1">↳</span>
                                    {child.name}
                                  </td>
                                  <td className="px-2 py-1 text-right font-mono tabular-nums text-slate-700">
                                    {child.thicknessMm}
                                  </td>
                                  <td className="px-2 py-1 text-right font-mono tabular-nums text-slate-600">
                                    {childProp}
                                  </td>
                                  <td className="px-2 py-1 text-right font-mono tabular-nums text-slate-600">
                                    {formatVaporMu(child.vaporMu ?? null)}
                                  </td>
                                  <td className="px-2.5 py-1 text-right font-mono tabular-nums text-slate-700">
                                    {formatSdM(childSd)}
                                  </td>
                                </tr>
                              );
                            });

                            return rows;
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              ) : (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  <div className="bg-slate-50 border border-slate-200/80 rounded px-2.5 py-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Categoría
                    </dt>
                    <dd className="font-medium text-slate-900 mt-0.5">{categoryLabel}</dd>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded px-2.5 py-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Núcleo / estructura
                    </dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {CORE_MAP[spec.coreType]?.label}
                      {spec.coreDepthMm > 0 ? ` · ${spec.coreDepthMm} mm` : ''}
                      {CORE_MAP[spec.coreType]?.supportsConfig ? ` · ${studConfigLabel}` : ''}
                      {spec.spacingCm > 0 ? ` @${spec.spacingCm} cm` : ''}
                    </dd>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded px-2.5 py-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Cara A (Interior)
                    </dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {formatBoardsSummary(spec.faceABoards)}
                    </dd>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded px-2.5 py-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Cara B (Exterior)
                    </dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {formatBoardsSummary(spec.faceBBoards)}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 bg-slate-50 border border-slate-200/80 rounded px-2.5 py-1.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Aislación térmica / acústica
                    </dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {INSULATION_MAP[spec.insulationType]?.label}
                      {spec.insulationThicknessMm > 0 ? ` · ${spec.insulationThicknessMm} mm` : ''}
                      {spec.insulationDensityKgM3 ? ` · ${spec.insulationDensityKgM3} kg/m³` : ''}
                      {spec.doubleInsulation ? ' · Doble capa' : ''}
                      {spec.eifsThicknessMm ? ` + EIFS exterior ${spec.eifsThicknessMm} mm` : ''}
                    </dd>
                  </div>
                </dl>
              )}

              {/* Thermal / hygrothermal summary strip */}
              <div className="pt-2.5 border-t border-slate-200 space-y-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <Thermometer className="w-3.5 h-3.5 shrink-0" />
                    Rt = <span className="font-mono">{finalRt.toFixed(2)} m²K/W</span>
                  </span>
                  <span className="font-semibold text-emerald-700">
                    U = <span className="font-mono">{finalU.toFixed(2)} W/m²K</span>
                  </span>
                  {finalSd !== null && (
                    <span className="font-medium text-slate-700">
                      Sd total = <span className="font-mono">{formatSdM(finalSd)} m</span>
                    </span>
                  )}
                </div>

                {ppda && (
                  <div
                    className={`text-[11px] rounded px-2.5 py-1.5 border ${
                      ppda.meets
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
                        : 'bg-red-50/60 border-red-200 text-red-800'
                    }`}
                  >
                    <strong>{ppda.programName}</strong> ({ppda.elementLabel}): U máx.{' '}
                    <span className="font-mono">{ppda.maxU.toFixed(2)}</span> W/m²K —{' '}
                    <strong>{ppda.meets ? 'Cumple' : 'No cumple'}</strong>
                  </div>
                )}

                {hygro && freeOpts.hygrothermalCalc && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 rounded px-2.5 py-1.5">
                    <span>
                      Superficial:{' '}
                      <strong
                        className={
                          hygro.surface.hasCondensation
                            ? 'text-red-700'
                            : hygro.surface.hasMoldRisk
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }
                      >
                        {hygro.surface.hasCondensation
                          ? 'Condensa'
                          : hygro.surface.hasMoldRisk
                          ? 'Riesgo moho'
                          : 'No condensa'}
                      </strong>{' '}
                      <span className="font-mono">
                        (Tsi {hygro.surface.tsiC.toFixed(1)}°C, HRsi {hygro.surface.hrsiPct.toFixed(0)}%)
                      </span>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>
                      Intersticial:{' '}
                      <strong
                        className={
                          hygro.hasInterstitialCondensation ? 'text-red-700' : 'text-emerald-700'
                        }
                      >
                        {hygro.hasInterstitialCondensation
                          ? `Condensa (${hygro.condensingInterfaces.length})`
                          : 'No condensa'}
                      </strong>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-mono text-slate-500">
                      {locationInfo.label}
                      {locationInfo.zoneLabel ? ` (${locationInfo.zoneLabel})` : ''} (Ti {climate.tiC}°C/{climate.hriPct}% · Te {climate.teC}°C/{climate.hrePct}%)
                    </span>
                  </div>
                )}

                {(showFireMatch || showAcousticMatch) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                    {showFireMatch && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-700">
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        Fuego: {topFire ? `${topFire.solution.fireRating} (${topFire.solution.code}, ${topFire.score}%)` : '—'}
                      </span>
                    )}
                    {showAcousticMatch && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-blue-700">
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        Acústico: {topAcoustic ? `${topAcoustic.solution.metricLabel} ${topAcoustic.solution.rw} dB (${topAcoustic.solution.code}, ${topAcoustic.score}%)` : '—'}
                      </span>
                    )}
                  </div>
                )}

                {hasExternalReport && externalReport && (
                  <div className="mt-2 pt-2 border-t border-slate-200 space-y-1 text-[11px] bg-blue-50/45 rounded px-2.5 py-2 border border-blue-200/80">
                    <div className="font-semibold text-blue-900">
                      Incluye formato de reporte e información externa:
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-700 font-mono text-[10.5px]">
                      {externalReport.projectName && (
                        <span>Proyecto: {externalReport.projectName}</span>
                      )}
                      {externalReport.therm.enabled && (
                        <span className="text-blue-800">
                          THERM
                          {externalReport.therm.uValue
                            ? ` U=${externalReport.therm.uValue.toFixed(3)}`
                            : ''}
                          {externalReport.therm.imageDataUrl ? ' + térmica' : ''}
                          {externalReport.therm.uFactorImageDataUrl ? ' + U-factor' : ''}
                        </span>
                      )}
                      {externalReport.ditec.enabled && (
                        <span className="text-emerald-800">
                          DITEC
                          {externalReport.ditec.surfaceStatus !== 'auto'
                            ? ` · Sup: ${externalReport.ditec.surfaceStatus}`
                            : ''}
                          {externalReport.ditec.interstitialStatus !== 'auto'
                            ? ` · Int: ${externalReport.ditec.interstitialStatus}`
                            : ''}
                          {externalReport.ditec.snippetImageDataUrl ? ' + recorte' : ''}
                          {externalReport.ditec.includeAttachment &&
                          externalReport.ditec.previewImageDataUrl
                            ? ' + anexo'
                            : ''}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200 bg-slate-50/70 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!trimmedName}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            {hasExternalReport ? 'Guardar reporte' : 'Guardar detalle'}
          </button>
        </div>
      </form>
    </div>
  );
}
