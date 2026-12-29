import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpDown,
  CheckCircle2,
  FileUp,
  Info,
  Layers,
  X,
} from 'lucide-react';
import type {
  AdjacentBoundary,
  FreeLayer,
  HeatFlowDirection,
  WallCategory,
} from '../types/assembly';
import {
  getCombinedMaterials,
  getMaterialGroups,
} from '../data/ditecMaterials';
import {
  DXF_UNIT_OPTIONS,
  IGNORE_LAYER_VALUE,
  buildFreeLayersFromDxf,
  buildInitialDxfSettings,
  evaluateActiveDxfIssues,
  getUnitFactorToMm,
  type DxfImportSettings,
  type DxfParseResult,
  type DxfUnit,
} from '../utils/dxfR12Parser';

interface DxfImportModalProps {
  parsed: DxfParseResult;
  onClose: () => void;
  onPickAnotherFile: () => void;
  onConfirmImport: (payload: {
    freeLayers: FreeLayer[];
    category: WallCategory;
    heatFlow: HeatFlowDirection;
    adjacentBoundary: AdjacentBoundary;
  }) => void;
}

export function DxfImportModal({
  parsed,
  onClose,
  onPickAnotherFile,
  onConfirmImport,
}: DxfImportModalProps) {
  const [settings, setSettings] = useState<DxfImportSettings>(() =>
    buildInitialDxfSettings(parsed)
  );
  const [hoveredLayer, setHoveredLayer] = useState<string | null>(null);

  // Reset modal settings whenever a new DXF file is loaded
  useEffect(() => {
    setSettings(buildInitialDxfSettings(parsed));
    setHoveredLayer(null);
  }, [parsed]);

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const evaluation = useMemo(
    () => evaluateActiveDxfIssues(parsed, settings),
    [parsed, settings]
  );

  const overlapPolyIds = useMemo(() => {
    const s = new Set<string>();
    evaluation.activeOverlaps.forEach((ov) => {
      s.add(ov.polyAId);
      s.add(ov.polyBId);
    });
    return s;
  }, [evaluation.activeOverlaps]);

  const unitFactor = getUnitFactorToMm(settings.unit);

  const previewGeometry = useMemo(() => {
    const b = parsed.bounds;
    if (!b) return null;
    const rawW = Math.max(b.maxX - b.minX, 1e-3);
    const rawH = Math.max(b.maxY - b.minY, 1e-3);

    // Fit cleanly inside SVG viewport preserving aspect ratio
    const maxDrawW = 460;
    const maxDrawH = 340;
    const scale = Math.min(maxDrawW / rawW, maxDrawH / rawH);
    const drawW = rawW * scale;
    const drawH = rawH * scale;
    const padX = 76;
    const padY = 54;
    const vbWidth = Math.max(360, drawW + padX * 2);
    const vbHeight = Math.max(280, drawH + padY * 2);
    const offsetX = (vbWidth - drawW) / 2;
    const offsetY = (vbHeight - drawH) / 2;

    const toSvgX = (x: number) => offsetX + (x - b.minX) * scale;
    // Flip CAD +Y axis to SVG upward
    const toSvgY = (y: number) => offsetY + (b.maxY - y) * scale;

    return {
      vbWidth,
      vbHeight,
      offsetX,
      offsetY,
      drawW,
      drawH,
      toSvgX,
      toSvgY,
      totalWidthMm: Math.round(rawW * unitFactor * 10) / 10,
      totalHeightMm: Math.round(rawH * unitFactor * 10) / 10,
    };
  }, [parsed.bounds, unitFactor]);

  const layerColorMap = useMemo(() => {
    const m = new Map<string, string>();
    parsed.layers.forEach((l) => m.set(l.name, l.hexColor));
    return m;
  }, [parsed.layers]);

  const handleOrientationChange = (orientation: 'vertical' | 'horizontal') => {
    setSettings((prev) => ({
      ...prev,
      orientation,
      interiorSide: orientation === 'horizontal' ? 'bottom' : 'left',
    }));
  };

  const handleLayerMaterialChange = (layerName: string, materialId: string) => {
    setSettings((prev) => ({
      ...prev,
      layerMaterials: {
        ...prev.layerMaterials,
        [layerName]: materialId,
      },
    }));
  };

  const handleConfirm = () => {
    if (!evaluation.canImport) return;
    const payload = buildFreeLayersFromDxf(parsed, settings);
    onConfirmImport(payload);
  };

  const activeCount = evaluation.orderedLayers.filter(
    (r) => !r.ignored && r.layer.closedCount > 0 && r.thicknessMm > 0
  ).length;
  const errorCount = evaluation.issues.filter((i) => i.severity === 'error').length;
  const warningCount = evaluation.issues.filter((i) => i.severity === 'warning').length;

  const isHorizontal = settings.orientation === 'horizontal';
  const bothInterior = settings.adjacentBoundary === 'interior';
  const rsiLabel = isHorizontal
    ? settings.interiorSide === 'top'
      ? 'Rsi 0,17'
      : 'Rsi 0,10'
    : 'Rsi 0,13';
  const rseLabel = bothInterior ? rsiLabel : 'Rse 0,04';

  const leftBadge =
    settings.interiorSide === 'left'
      ? { title: 'INTERIOR', sub: rsiLabel, isInt: true }
      : { title: bothInterior ? 'INTERIOR' : 'EXTERIOR', sub: rseLabel, isInt: bothInterior };
  const rightBadge =
    settings.interiorSide === 'right'
      ? { title: 'INTERIOR', sub: rsiLabel, isInt: true }
      : { title: bothInterior ? 'INTERIOR' : 'EXTERIOR', sub: rseLabel, isInt: bothInterior };
  const topBadge =
    settings.interiorSide === 'top'
      ? { title: 'INTERIOR', sub: rsiLabel, isInt: true }
      : { title: bothInterior ? 'INTERIOR' : 'EXTERIOR', sub: rseLabel, isInt: bothInterior };
  const bottomBadge =
    settings.interiorSide === 'bottom'
      ? { title: 'INTERIOR', sub: rsiLabel, isInt: true }
      : { title: bothInterior ? 'INTERIOR' : 'EXTERIOR', sub: rseLabel, isInt: bothInterior };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Importar archivo DXF R12"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900 leading-none">
                  Importar detalle DXF R12
                </h2>
                <span
                  className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                    parsed.isR12
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {parsed.isBinary
                    ? 'BINARIO'
                    : parsed.isR12
                    ? 'R12 · AC1009'
                    : parsed.acadVersion || 'Sin versión'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                {parsed.fileName} · {parsed.polygons.length}{' '}
                {parsed.polygons.length === 1 ? 'polígono' : 'polígonos'} · {parsed.layers.length}{' '}
                {parsed.layers.length === 1 ? 'layer' : 'layers'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de importación DXF"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,1fr)] divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left: SVG Preview + Legend + Warnings */}
          <div className="flex flex-col min-h-0 lg:overflow-y-auto bg-slate-50/40 p-4 space-y-3">
            <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-100 bg-slate-50/70">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-700">
                  Vista previa del DXF
                </span>
                {previewGeometry && (
                  <span className="font-mono text-[10.5px] text-slate-500 tabular-nums">
                    Ancho {previewGeometry.totalWidthMm} mm × Alto {previewGeometry.totalHeightMm} mm
                  </span>
                )}
              </div>

              {previewGeometry ? (
                <div className="drafting-grid p-2.5 flex items-center justify-center">
                  <svg
                    viewBox={`0 0 ${previewGeometry.vbWidth} ${previewGeometry.vbHeight}`}
                    className="w-full max-h-[370px] h-auto block"
                    role="img"
                    aria-label="Vista previa de polígonos importados desde DXF"
                  >
                    <defs>
                      <pattern
                        id="dxf-overlap-hatch"
                        width="8"
                        height="8"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <rect width="8" height="8" fill="#ef4444" fillOpacity="0.22" />
                        <line x1="0" y1="0" x2="0" y2="8" stroke="#dc2626" strokeWidth="1.6" />
                      </pattern>
                    </defs>

                    {/* Loose lines (non-polygon warning entities) */}
                    {parsed.looseLines.map((ln, idx) => (
                      <line
                        key={`ln-${idx}`}
                        x1={previewGeometry.toSvgX(ln.p1.x)}
                        y1={previewGeometry.toSvgY(ln.p1.y)}
                        x2={previewGeometry.toSvgX(ln.p2.x)}
                        y2={previewGeometry.toSvgY(ln.p2.y)}
                        stroke="#94a3b8"
                        strokeWidth={1.1}
                        strokeDasharray="4 3"
                      />
                    ))}

                    {/* Polygons */}
                    {parsed.polygons.map((poly) => {
                      const ignored =
                        settings.layerMaterials[poly.layer] === IGNORE_LAYER_VALUE;
                      const isOverlap = !ignored && overlapPolyIds.has(poly.id);
                      const isOpen = !ignored && !poly.closed;
                      const isSelf = !ignored && poly.selfIntersects;
                      const isHovered = hoveredLayer === poly.layer;
                      const baseColor = layerColorMap.get(poly.layer) ?? '#334155';
                      const ptsStr = poly.points
                        .map((p) => `${previewGeometry.toSvgX(p.x).toFixed(1)},${previewGeometry.toSvgY(p.y).toFixed(1)}`)
                        .join(' ');
                      const dimOther = hoveredLayer !== null && !isHovered;

                      if (!poly.closed) {
                        const first = poly.points[0];
                        const last = poly.points[poly.points.length - 1];
                        return (
                          <g
                            key={poly.id}
                            opacity={ignored ? 0.25 : dimOther ? 0.35 : 1}
                            onMouseEnter={() => setHoveredLayer(poly.layer)}
                            onMouseLeave={() => setHoveredLayer(null)}
                          >
                            <polyline
                              points={ptsStr}
                              fill="none"
                              stroke={ignored ? '#94a3b8' : '#d97706'}
                              strokeWidth={isHovered ? 2.8 : 2}
                              strokeDasharray="5 3"
                            />
                            {!ignored && first && last && (
                              <>
                                <circle
                                  cx={previewGeometry.toSvgX(first.x)}
                                  cy={previewGeometry.toSvgY(first.y)}
                                  r={3.5}
                                  fill="#fef3c7"
                                  stroke="#d97706"
                                  strokeWidth={1.5}
                                />
                                <circle
                                  cx={previewGeometry.toSvgX(last.x)}
                                  cy={previewGeometry.toSvgY(last.y)}
                                  r={3.5}
                                  fill="#fef3c7"
                                  stroke="#d97706"
                                  strokeWidth={1.5}
                                />
                              </>
                            )}
                          </g>
                        );
                      }

                      return (
                        <polygon
                          key={poly.id}
                          points={ptsStr}
                          fill={
                            ignored
                              ? '#e2e8f0'
                              : isOverlap
                              ? 'url(#dxf-overlap-hatch)'
                              : baseColor
                          }
                          fillOpacity={
                            ignored ? 0.22 : isOverlap ? 1 : isHovered ? 0.42 : 0.24
                          }
                          stroke={
                            ignored
                              ? '#94a3b8'
                              : isOverlap || isSelf
                              ? '#dc2626'
                              : baseColor
                          }
                          strokeWidth={
                            isOverlap || isSelf ? 2.4 : isHovered ? 2.4 : 1.3
                          }
                          strokeDasharray={ignored ? '3 3' : isSelf ? '4 2' : undefined}
                          opacity={dimOther ? 0.32 : 1}
                          onMouseEnter={() => setHoveredLayer(poly.layer)}
                          onMouseLeave={() => setHoveredLayer(null)}
                          className="cursor-pointer transition-opacity"
                        >
                          <title>
                            {poly.layer}
                            {isOverlap ? ' · TRASLAPE' : isOpen ? ' · ABIERTA' : isSelf ? ' · AUTOINTERSECCIÓN' : ''}
                          </title>
                        </polygon>
                      );
                    })}

                    {/* Live Interior / Exterior side indicators */}
                    {isHorizontal ? (
                      <>
                        <g>
                          <text
                            x={previewGeometry.offsetX + previewGeometry.drawW / 2}
                            y={Math.max(18, previewGeometry.offsetY - 22)}
                            textAnchor="middle"
                            fontSize={10}
                            fontWeight={700}
                            fontFamily="Barlow Condensed, sans-serif"
                            letterSpacing="0.08em"
                            fill={topBadge.isInt ? '#0f172a' : '#0369a1'}
                          >
                            ▲ {topBadge.title}
                          </text>
                          <text
                            x={previewGeometry.offsetX + previewGeometry.drawW / 2}
                            y={Math.max(29, previewGeometry.offsetY - 10)}
                            textAnchor="middle"
                            fontSize={8.5}
                            fontFamily="IBM Plex Mono, monospace"
                            fill="#64748b"
                          >
                            {topBadge.sub}
                          </text>
                        </g>
                        <g>
                          <text
                            x={previewGeometry.offsetX + previewGeometry.drawW / 2}
                            y={previewGeometry.offsetY + previewGeometry.drawH + 19}
                            textAnchor="middle"
                            fontSize={10}
                            fontWeight={700}
                            fontFamily="Barlow Condensed, sans-serif"
                            letterSpacing="0.08em"
                            fill={bottomBadge.isInt ? '#0f172a' : '#0369a1'}
                          >
                            ▼ {bottomBadge.title}
                          </text>
                          <text
                            x={previewGeometry.offsetX + previewGeometry.drawW / 2}
                            y={previewGeometry.offsetY + previewGeometry.drawH + 30}
                            textAnchor="middle"
                            fontSize={8.5}
                            fontFamily="IBM Plex Mono, monospace"
                            fill="#64748b"
                          >
                            {bottomBadge.sub}
                          </text>
                        </g>
                      </>
                    ) : (
                      <>
                        <g>
                          <text
                            x={Math.max(12, previewGeometry.offsetX - 12)}
                            y={previewGeometry.offsetY + previewGeometry.drawH / 2 - 4}
                            textAnchor="end"
                            fontSize={10}
                            fontWeight={700}
                            fontFamily="Barlow Condensed, sans-serif"
                            letterSpacing="0.06em"
                            fill={leftBadge.isInt ? '#0f172a' : '#0369a1'}
                          >
                            {leftBadge.title}
                          </text>
                          <text
                            x={Math.max(12, previewGeometry.offsetX - 12)}
                            y={previewGeometry.offsetY + previewGeometry.drawH / 2 + 8}
                            textAnchor="end"
                            fontSize={8.5}
                            fontFamily="IBM Plex Mono, monospace"
                            fill="#64748b"
                          >
                            {leftBadge.sub}
                          </text>
                        </g>
                        <g>
                          <text
                            x={previewGeometry.offsetX + previewGeometry.drawW + 12}
                            y={previewGeometry.offsetY + previewGeometry.drawH / 2 - 4}
                            textAnchor="start"
                            fontSize={10}
                            fontWeight={700}
                            fontFamily="Barlow Condensed, sans-serif"
                            letterSpacing="0.06em"
                            fill={rightBadge.isInt ? '#0f172a' : '#0369a1'}
                          >
                            {rightBadge.title}
                          </text>
                          <text
                            x={previewGeometry.offsetX + previewGeometry.drawW + 12}
                            y={previewGeometry.offsetY + previewGeometry.drawH / 2 + 8}
                            textAnchor="start"
                            fontSize={8.5}
                            fontFamily="IBM Plex Mono, monospace"
                            fill="#64748b"
                          >
                            {rightBadge.sub}
                          </text>
                        </g>
                      </>
                    )}
                  </svg>
                </div>
              ) : (
                <div className="py-12 px-4 text-center text-xs text-slate-400 italic">
                  Sin geometría dibujable en este archivo DXF.
                </div>
              )}

              {/* Compact legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 border-t border-slate-100 text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-500/30 border border-blue-600" />
                  Polígono cerrado
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs border border-dashed border-amber-600 bg-amber-100" />
                  Polilínea abierta
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs border border-red-600 bg-red-500/30" />
                  Traslape / cruce
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs border border-dashed border-slate-400 bg-slate-200/60" />
                  Ignorado / línea suelta
                </span>
              </div>
            </div>

            {/* Validation issues & recommendations */}
            <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-100 bg-slate-50/70">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-700">
                  Validación y recomendaciones
                </span>
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  {errorCount > 0 ? (
                    <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-semibold">
                      {errorCount} {errorCount === 1 ? 'error' : 'errores'}
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      Sin errores
                    </span>
                  )}
                  {warningCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                      {warningCount} {warningCount === 1 ? 'aviso' : 'avisos'}
                    </span>
                  )}
                </div>
              </div>

              {evaluation.issues.length === 0 ? (
                <div className="px-3.5 py-3 flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50/35">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    El DXF cumple todos los requisitos: R12 válido, polígonos cerrados y sin traslapes.
                  </span>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-52 overflow-y-auto">
                  {evaluation.issues.map((issue) => {
                    const isErr = issue.severity === 'error';
                    const isWarn = issue.severity === 'warning';
                    const Icon = isErr ? AlertCircle : isWarn ? AlertTriangle : Info;
                    return (
                      <li
                        key={issue.id}
                        className={`px-3.5 py-2.5 flex items-start gap-2 text-[11px] leading-snug ${
                          isErr
                            ? 'bg-red-50/55 text-red-950'
                            : isWarn
                            ? 'bg-amber-50/45 text-amber-950'
                            : 'bg-slate-50/40 text-slate-700'
                        }`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                            isErr
                              ? 'text-red-600'
                              : isWarn
                              ? 'text-amber-600'
                              : 'text-slate-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold">{issue.title}</div>
                          <div className="text-[10.5px] opacity-85 mt-0.5">
                            <strong>Sugerencia:</strong> {issue.recommendation}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Right: Settings & Layer-to-Material Mapping */}
          <div className="flex flex-col min-h-0 lg:overflow-y-auto p-4 space-y-4">
            {/* Drawing settings box */}
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3 space-y-3">
              <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                Configuración de lectura del DXF
              </div>

              {/* Unit selector */}
              <div className="space-y-1">
                <label
                  htmlFor="dxf-unit-select"
                  className="flex items-center justify-between text-[11px] font-medium text-slate-700"
                >
                  <span>Unidad en que se dibujó el DXF</span>
                  {parsed.detectedUnit && (
                    <span className="font-mono text-[9.5px] text-emerald-700 font-semibold">
                      Detectada: {parsed.detectedUnit}
                    </span>
                  )}
                </label>
                <select
                  id="dxf-unit-select"
                  value={settings.unit}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      unit: e.target.value as DxfUnit,
                    }))
                  }
                  className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {DXF_UNIT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Orientation toggle */}
              <div className="space-y-1">
                <div className="text-[11px] font-medium text-slate-700">
                  Orientación del elemento
                </div>
                <div className="grid grid-cols-2 gap-1 bg-white p-0.5 rounded border border-slate-200">
                  <button
                    type="button"
                    aria-pressed={!isHorizontal}
                    onClick={() => handleOrientationChange('vertical')}
                    className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 text-[11px] font-semibold rounded-sm transition-colors cursor-pointer ${
                      !isHorizontal
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Vertical (Muro)
                  </button>
                  <button
                    type="button"
                    aria-pressed={isHorizontal}
                    onClick={() => handleOrientationChange('horizontal')}
                    className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 text-[11px] font-semibold rounded-sm transition-colors cursor-pointer ${
                      isHorizontal
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Horizontal (Tech. / Piso)
                  </button>
                </div>
              </div>

              {/* Interior / Exterior side */}
              <div className="space-y-1">
                <div className="text-[11px] font-medium text-slate-700">
                  Lado interior (Cara A · Rsi) y lado exterior
                </div>
                {isHorizontal ? (
                  <div className="grid grid-cols-2 gap-1 bg-white p-0.5 rounded border border-slate-200">
                    <button
                      type="button"
                      aria-pressed={settings.interiorSide === 'bottom'}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, interiorSide: 'bottom' }))
                      }
                      className={`px-2 py-1.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer ${
                        settings.interiorSide === 'bottom'
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      Int. abajo · Ext. arriba
                    </button>
                    <button
                      type="button"
                      aria-pressed={settings.interiorSide === 'top'}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, interiorSide: 'top' }))
                      }
                      className={`px-2 py-1.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer ${
                        settings.interiorSide === 'top'
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      Int. arriba · Ext. abajo
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1 bg-white p-0.5 rounded border border-slate-200">
                    <button
                      type="button"
                      aria-pressed={settings.interiorSide === 'left'}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, interiorSide: 'left' }))
                      }
                      className={`px-2 py-1.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer ${
                        settings.interiorSide === 'left'
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      Int. izq. → Ext. der.
                    </button>
                    <button
                      type="button"
                      aria-pressed={settings.interiorSide === 'right'}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, interiorSide: 'right' }))
                      }
                      className={`px-2 py-1.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer ${
                        settings.interiorSide === 'right'
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      Ext. izq. ← Int. der.
                    </button>
                  </div>
                )}
              </div>

              {/* Opposite side condition */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-medium text-slate-700">
                  Cara opuesta (Rse)
                </span>
                <div className="inline-flex rounded border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    aria-pressed={settings.adjacentBoundary === 'exterior'}
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, adjacentBoundary: 'exterior' }))
                    }
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded-sm transition-colors cursor-pointer ${
                      settings.adjacentBoundary === 'exterior'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Exterior (0,04)
                  </button>
                  <button
                    type="button"
                    aria-pressed={settings.adjacentBoundary === 'interior'}
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, adjacentBoundary: 'interior' }))
                    }
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded-sm transition-colors cursor-pointer ${
                      settings.adjacentBoundary === 'interior'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Interior (2× Rsi)
                  </button>
                </div>
              </div>
            </div>

            {/* Layer-to-material mapping */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                  Material por layer (orden Cara A → B)
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  1 layer = 1 material
                </span>
              </div>

              {evaluation.orderedLayers.length === 0 ? (
                <div className="text-xs text-slate-400 italic py-6 text-center border border-dashed border-slate-200 rounded">
                  No se detectaron layers con geometría.
                </div>
              ) : (
                <div className="space-y-2">
                  {evaluation.orderedLayers.map((row) => {
                    const hasIssue =
                      !row.ignored &&
                      (row.hasOpen || row.hasOverlap || row.hasSelfIntersect || row.hasDegenerate);
                    const isHovered = hoveredLayer === row.layer.name;
                    return (
                      <div
                        key={row.layer.name}
                        onMouseEnter={() => setHoveredLayer(row.layer.name)}
                        onMouseLeave={() => setHoveredLayer(null)}
                        className={`rounded-md border p-2.5 space-y-1.5 transition-colors ${
                          row.ignored
                            ? 'bg-slate-50 border-slate-200 opacity-75'
                            : hasIssue
                            ? 'bg-red-50/40 border-red-300'
                            : isHovered
                            ? 'bg-blue-50/40 border-blue-400'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3 h-3 rounded-xs shrink-0 border border-black/20"
                              style={{
                                backgroundColor: row.ignored
                                  ? '#cbd5e1'
                                  : row.layer.hexColor,
                              }}
                            />
                            <span className="font-mono text-xs font-semibold text-slate-900 truncate">
                              {row.layer.name}
                            </span>
                            <span className="text-[10px] text-slate-500 shrink-0">
                              ({row.layer.polygonCount}{' '}
                              {row.layer.polygonCount === 1 ? 'pol.' : 'pols.'})
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums shrink-0">
                            {row.ignored || row.layer.closedCount === 0
                              ? '—'
                              : `${row.thicknessMm} mm`}
                          </span>
                        </div>

                        <select
                          aria-label={`Material para layer ${row.layer.name}`}
                          value={row.materialId}
                          onChange={(e) =>
                            handleLayerMaterialChange(row.layer.name, e.target.value)
                          }
                          className="w-full text-[11px] font-medium text-slate-900 bg-white border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        >
                          <option value={IGNORE_LAYER_VALUE}>
                            — Ignorar este layer (no importar) —
                          </option>
                          {getMaterialGroups().map((group) => (
                            <optgroup key={group} label={group}>
                              {getCombinedMaterials()
                                .filter((m) => m.group === group)
                                .map((m) => (
                                  <option key={m.id} value={m.id}>
                                    {m.label}
                                  </option>
                                ))}
                            </optgroup>
                          ))}
                        </select>

                        {hasIssue && (
                          <div className="text-[10px] font-medium text-red-700 flex flex-wrap items-center gap-x-2">
                            {row.hasOverlap && <span>• Traslape con otro polígono</span>}
                            {row.hasOpen && <span>• Polígono abierto</span>}
                            {row.hasSelfIntersect && <span>• Contorno auto-intersectado</span>}
                            {row.hasDegenerate && <span>• Sin área válida</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-slate-200 bg-slate-50/80 shrink-0">
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            {activeCount} {activeCount === 1 ? 'capa lista' : 'capas listas'} · e total ={' '}
            <strong className="text-slate-900">{evaluation.totalThicknessMm} mm</strong>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPickAnotherFile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              Otro archivo
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!evaluation.canImport}
              title={
                evaluation.canImport
                  ? 'Importar las capas configuradas al modo Capas libres'
                  : 'Corrige o ignora los layers con errores antes de importar'
              }
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              Importar a Capas libres
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
