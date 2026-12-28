import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Droplets,
  Lightbulb,
  MapPin,
  RotateCcw,
  Thermometer,
} from 'lucide-react';
import type {
  AdjacentBoundary,
  AssemblySpec,
  DitecCondensationStatus,
  ExternalReportData,
  FreeLayerHatch,
  HeatFlowDirection,
  HygrothermalClimate,
} from '../types/assembly';
import { formatSdM, formatVaporMu } from '../data/ditecMaterials';
import {
  DEFAULT_CLIMATE,
  HEAT_FLOW_OPTIONS,
  computeHygrothermalAnalysis,
  evaluatePpdaRequirement,
  findCityOrMacro,
  getOgucLimitsForElement,
  resolveClimate,
  resolveFreeModeOptions,
  resolveThermalElementType,
  type GlaserInterface,
  type HygrothermalLayerRow,
} from '../data/hygrothermal';
import {
  OGUC_THERMAL_ZONES_2025,
  OGUC_ZONE_MAP,
  RES_1802_CITIES,
  RES_1802_MACROZONAS,
  type ThermalZoneCode,
} from '../data/res1802Cities';

import { generateHygroRecommendations } from '../utils/hygroRecommendations';
import { HygroRecommendationsModal } from './HygroRecommendationsModal';

interface HygrothermalPanelProps {
  spec: AssemblySpec;
  onClimateChange: (next: HygrothermalClimate) => void;
  onApplySpec?: (next: AssemblySpec) => void;
  externalReport?: ExternalReportData | null;
}

const RES_1802_PDF = `${import.meta.env.BASE_URL}assets/aistudio/Condiciones-de-Calculos-Condensacion_Res.-Ex.-1802_b647e515.pdf`;
const DS15_OGUC_PDF = `${import.meta.env.BASE_URL}assets/aistudio/Modificacion-art-4110-OGUC_Reglamentacion-Termica_7381a9a5.pdf`;
const PPDA_AYSEN_PDF = `${import.meta.env.BASE_URL}assets/aistudio/Folio_1263-1274_331d6b05.pdf`;

function glaserLayerTint(hatch?: FreeLayerHatch, idx = 0): { fill: string; opacity: number } {
  switch (hatch) {
    case 'batting':
      return { fill: '#f59e0b', opacity: 0.08 };
    case 'eps':
      return { fill: '#0284c7', opacity: 0.08 };
    case 'wood':
    case 'wood_stud':
      return { fill: '#d97706', opacity: 0.075 };
    case 'gypsum':
      return { fill: '#64748b', opacity: 0.065 };
    case 'gypsum_rf':
      return { fill: '#ea580c', opacity: 0.07 };
    case 'gypsum_rh':
      return { fill: '#0d9488', opacity: 0.075 };
    case 'cement':
    case 'concrete':
    case 'silicate':
      return { fill: '#475569', opacity: 0.09 };
    case 'brick':
      return { fill: '#b45309', opacity: 0.09 };
    case 'air':
      return { fill: '#38bdf8', opacity: 0.045 };
    case 'metal':
    case 'steel_stud':
    case 'steel_r35':
    case 'steel_r40':
      return { fill: '#334155', opacity: 0.095 };
    case 'ceramic':
      return { fill: '#94a3b8', opacity: 0.075 };
    case 'adhesive':
      return { fill: '#a8a29e', opacity: 0.085 };
    default:
      return idx % 2 === 0
        ? { fill: '#94a3b8', opacity: 0.055 }
        : { fill: '#cbd5e1', opacity: 0.03 };
  }
}

function cleanGlaserLayerName(rawLabel: string): string {
  return rawLabel.replace(/^C\d+\s*[·↳]\s*/, '').trim() || rawLabel;
}

function GlaserChart({
  interfaces,
  layers,
  hasCondensation,
}: {
  interfaces: GlaserInterface[];
  layers: HygrothermalLayerRow[];
  hasCondensation: boolean;
}) {
  if (interfaces.length < 2) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-200 rounded px-4 py-6 text-center text-xs text-slate-500">
        Agrega al menos una capa para graficar el perfil de presiones de vapor (Glaser).
      </div>
    );
  }

  const width = 620;
  const height = 210;
  const padL = 50;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxP = Math.max(
    600,
    ...interfaces.map((p) => Math.max(p.psatPa, p.pvPa))
  );
  const yMax = Math.ceil((maxP * 1.12) / 200) * 200;
  const yTickCount = 4;
  const yTicks = Array.from({ length: yTickCount + 1 }, (_, i) =>
    Math.round((yMax / yTickCount) * i)
  );

  const totalIdx = Math.max(interfaces.length - 1, 1);
  const tStart = interfaces[0].tempC;
  const tEnd = interfaces[totalIdx].tempC;
  const tSpan = tEnd - tStart;
  const hasTempSpan = Math.abs(tSpan) > 0.01;
  const xFor = (i: number) => {
    const frac = hasTempSpan
      ? Math.max(0, Math.min(1, (interfaces[i].tempC - tStart) / tSpan))
      : i / totalIdx;
    return padL + frac * innerW;
  };
  const yFor = (pa: number) =>
    padT + innerH - (Math.max(0, Math.min(yMax, pa)) / yMax) * innerH;

  // De-overlap X-axis labels when conductive/thin layers sit close in temperature
  const showInterfaceLabel = new Array<boolean>(interfaces.length).fill(false);
  const showTempLabel = new Array<boolean>(interfaces.length).fill(false);
  const placedLabelXs: number[] = [];
  const placedTempXs: number[] = [];

  const priorityIndices = [
    0,
    totalIdx,
    ...interfaces
      .map((pt, i) => (pt.condensation && i !== 0 && i !== totalIdx ? i : -1))
      .filter((i) => i >= 0),
  ];
  for (const idx of priorityIndices) {
    const x = xFor(idx);
    if (!showInterfaceLabel[idx]) {
      if (idx === 0 || idx === totalIdx || placedLabelXs.every((px) => Math.abs(px - x) >= 18)) {
        showInterfaceLabel[idx] = true;
        placedLabelXs.push(x);
      }
    }
    if (!showTempLabel[idx]) {
      if (idx === 0 || idx === totalIdx || placedTempXs.every((px) => Math.abs(px - x) >= 32)) {
        showTempLabel[idx] = true;
        placedTempXs.push(x);
      }
    }
  }
  for (let i = 1; i < totalIdx; i++) {
    if (showInterfaceLabel[i]) continue;
    const x = xFor(i);
    if (placedLabelXs.every((px) => Math.abs(px - x) >= 22)) {
      showInterfaceLabel[i] = true;
      placedLabelXs.push(x);
    }
  }

  const psatPath = interfaces
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(pt.psatPa).toFixed(1)}`)
    .join(' ');
  const pvPath = interfaces
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(pt.pvPa).toFixed(1)}`)
    .join(' ');

  const psatArea = `${psatPath} L ${xFor(totalIdx).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded p-2.5 overflow-x-auto print:p-1.5 print:border-slate-300 print:overflow-visible print-avoid-break">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 print:mb-1">
        <span className="text-[11px] font-semibold text-slate-700 print:text-[9.5px]">
          Perfil de presión de vapor — Método de Glaser (NCh 1973){' '}
          <span className="font-normal text-slate-500">· eje X: temperatura (°C)</span>
        </span>
        <div className="flex items-center gap-3 text-[11px] text-slate-600 print:text-[9px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-blue-700 rounded-full inline-block" />
            Psat (Pa)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`w-3 h-0.5 rounded-full inline-block ${
                hasCondensation ? 'bg-red-600' : 'bg-amber-600'
              }`}
            />
            Pv (Pa)
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[420px] block print:min-w-0 print:max-h-[135px]">
        <defs>
          {layers.map((layer, i) => {
            const x1 = xFor(i);
            const x2 = xFor(i + 1);
            return (
              <clipPath key={`glaser-clip-${i}`} id={`glaser-band-clip-${i}`}>
                <rect x={x1 + 1} y={padT} width={Math.max(0, x2 - x1 - 2)} height={innerH} />
              </clipPath>
            );
          })}
        </defs>

        {/* Faint wall layer bands behind the curves for material reference */}
        {layers.map((layer, i) => {
          const x1 = xFor(i);
          const x2 = xFor(i + 1);
          const bandW = Math.max(0, x2 - x1);
          const midX = x1 + bandW / 2;
          const tint = glaserLayerTint(layer.hatch, i);
          const shortName = cleanGlaserLayerName(layer.label);
          const maxHorizChars = Math.max(4, Math.floor((bandW - 6) / 3.9));
          const horizLabel =
            shortName.length > maxHorizChars
              ? `${shortName.slice(0, maxHorizChars - 1)}…`
              : shortName;
          const maxVertChars = Math.max(6, Math.floor((innerH - 18) / 4.0));
          const vertLabel =
            shortName.length > maxVertChars
              ? `${shortName.slice(0, maxVertChars - 1)}…`
              : shortName;

          return (
            <g key={`band-${layer.id}-${i}`}>
              <title>
                {layer.label} ({layer.thicknessMm} mm · R {layer.rValue.toFixed(3)} m²K/W · Sd{' '}
                {formatSdM(layer.sdM)} m)
              </title>
              <rect
                x={x1}
                y={padT}
                width={bandW}
                height={innerH}
                fill={tint.fill}
                fillOpacity={tint.opacity}
              />
              {layer.hatch === 'eps' && (
                <line
                  x1={x1}
                  y1={padT + innerH}
                  x2={x2}
                  y2={padT}
                  stroke="#0284c7"
                  strokeOpacity={0.07}
                  strokeWidth={0.7}
                />
              )}
              {layer.hatch === 'batting' && (
                <path
                  d={`M ${x1 + bandW * 0.25} ${padT + 4} Q ${x1 + bandW * 0.75} ${padT + innerH * 0.25} ${x1 + bandW * 0.25} ${padT + innerH * 0.5} T ${x1 + bandW * 0.25} ${padT + innerH - 4}`}
                  fill="none"
                  stroke="#b45309"
                  strokeOpacity={0.08}
                  strokeWidth={0.8}
                />
              )}
              {bandW >= 42 ? (
                <text
                  x={midX}
                  y={padT + 10}
                  textAnchor="middle"
                  fontSize={6.8}
                  fontFamily="Public Sans, sans-serif"
                  fill="#475569"
                  fillOpacity={0.58}
                  clipPath={`url(#glaser-band-clip-${i})`}
                >
                  {horizLabel}
                </text>
              ) : bandW >= 12 ? (
                <text
                  x={midX}
                  y={padT + innerH / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={6.5}
                  fontFamily="Public Sans, sans-serif"
                  fill="#475569"
                  fillOpacity={0.5}
                  transform={`rotate(-90 ${midX.toFixed(1)} ${(padT + innerH / 2).toFixed(1)})`}
                  clipPath={`url(#glaser-band-clip-${i})`}
                >
                  {vertLabel}
                </text>
              ) : null}
            </g>
          );
        })}

        {yTicks.map((tick) => {
          const y = yFor(tick);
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
                x={padL - 7}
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

        {interfaces.map((pt, i) => {
          const x = xFor(i);
          return (
            <line
              key={`v-${pt.index}`}
              x1={x}
              y1={padT}
              x2={x}
              y2={padT + innerH}
              stroke={pt.condensation ? '#fecaca' : '#cbd5e1'}
              strokeWidth={pt.condensation ? 1.2 : 0.7}
              strokeDasharray={i === 0 || i === totalIdx ? undefined : '2 2'}
            />
          );
        })}

        <path d={psatArea} fill="#1d4ed8" fillOpacity={0.055} />
        <path d={psatPath} fill="none" stroke="#1d4ed8" strokeWidth={2} />
        <path
          d={pvPath}
          fill="none"
          stroke={hasCondensation ? '#dc2626' : '#d97706'}
          strokeWidth={2}
          strokeDasharray="5 3"
        />

        {interfaces.map((pt, i) => {
          const x = xFor(i);
          const yPsat = yFor(pt.psatPa);
          const yPv = yFor(pt.pvPa);
          const label = i === 0 ? 'Int.' : i === totalIdx ? 'Ext.' : `C${i}`;
          return (
            <g key={`pt-${pt.index}`}>
              <circle
                cx={x}
                cy={yPsat}
                r={2.8}
                fill="#ffffff"
                stroke="#1d4ed8"
                strokeWidth={1.5}
              />
              <circle
                cx={x}
                cy={yPv}
                r={pt.condensation ? 4 : 2.8}
                fill={pt.condensation ? '#dc2626' : '#ffffff'}
                stroke={pt.condensation ? '#991b1b' : '#d97706'}
                strokeWidth={1.5}
              />
              {showInterfaceLabel[i] && (
                <text
                  x={x}
                  y={height - 14}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={pt.condensation || i === 0 || i === totalIdx ? 700 : 400}
                  fill={pt.condensation ? '#b91c1c' : '#475569'}
                >
                  {label}
                </text>
              )}
              {showTempLabel[i] && (
                <text
                  x={x}
                  y={height - 3}
                  textAnchor="middle"
                  fontSize={7.5}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={pt.condensation ? '#dc2626' : '#64748b'}
                >
                  {pt.tempC.toFixed(1)}°C
                </text>
              )}
            </g>
          );
        })}

        <text
          x={padL - 38}
          y={padT + innerH / 2}
          textAnchor="middle"
          fontSize={9}
          fontFamily="IBM Plex Mono, monospace"
          fill="#64748b"
          transform={`rotate(-90 ${padL - 38} ${padT + innerH / 2})`}
        >
          Pa
        </text>
      </svg>
    </div>
  );
}

export function HygrothermalPanel({
  spec,
  onClimateChange,
  onApplySpec,
  externalReport = null,
}: HygrothermalPanelProps) {
  const climate = resolveClimate(spec);
  const [zoneFilter, setZoneFilter] = useState<'TODAS' | ThermalZoneCode>('TODAS');
  const [isRecOpen, setIsRecOpen] = useState(false);
  const [appliedRecNote, setAppliedRecNote] = useState<string | null>(null);
  const result = useMemo(
    () => computeHygrothermalAnalysis(spec, climate),
    [spec, climate]
  );

  // External THERM override for U and Rt
  const activeTherm =
    externalReport?.therm.enabled &&
    externalReport.therm.uValue !== null &&
    externalReport.therm.uValue !== undefined &&
    externalReport.therm.uValue > 0
      ? externalReport.therm
      : null;
  const effectiveU = activeTherm?.uValue ?? result.u;
  const effectiveRt = activeTherm?.uValue
    ? activeTherm.rtValue && activeTherm.rtValue > 0
      ? activeTherm.rtValue
      : 1 / activeTherm.uValue
    : result.rt;

  // External DITEC condensation override
  const activeDitec = externalReport?.ditec.enabled ? externalReport.ditec : null;
  const ditecSurfOverride: DitecCondensationStatus =
    activeDitec && activeDitec.surfaceStatus !== 'auto'
      ? activeDitec.surfaceStatus
      : 'auto';
  const ditecIntOverride: DitecCondensationStatus =
    activeDitec && activeDitec.interstitialStatus !== 'auto'
      ? activeDitec.interstitialStatus
      : 'auto';

  const locationInfo = findCityOrMacro(climate.cityId);
  const selectedCity = locationInfo.city;
  const zoneReq = selectedCity ? OGUC_ZONE_MAP[selectedCity.zone] : null;
  const thermalElement = useMemo(() => resolveThermalElementType(spec), [spec]);
  const ogucLimit = zoneReq ? getOgucLimitsForElement(zoneReq, thermalElement.type) : null;
  const meetsOgucU = ogucLimit ? effectiveU <= ogucLimit.maxU : null;
  const ppda = useMemo(
    () => evaluatePpdaRequirement(spec, climate.cityId, effectiveU),
    [spec, climate.cityId, effectiveU]
  );
  const failsAnyThermalReq = meetsOgucU === false || ppda?.meets === false;
  const hasAnyHygroIssue =
    result.surface.hasCondensation ||
    result.surface.hasMoldRisk ||
    result.hasInterstitialCondensation ||
    failsAnyThermalReq;

  const recommendationsBundle = useMemo(
    () =>
      isRecOpen ? generateHygroRecommendations(spec, climate, result) : null,
    [isRecOpen, spec, climate, result]
  );

  const isDefaultSantiago =
    climate.cityId === DEFAULT_CLIMATE.cityId &&
    climate.tiC === DEFAULT_CLIMATE.tiC &&
    climate.hriPct === DEFAULT_CLIMATE.hriPct &&
    climate.teC === DEFAULT_CLIMATE.teC &&
    climate.hrePct === DEFAULT_CLIMATE.hrePct;

  const visibleCities = useMemo(
    () =>
      zoneFilter === 'TODAS'
        ? RES_1802_CITIES
        : RES_1802_CITIES.filter((c) => c.zone === zoneFilter),
    [zoneFilter]
  );

  const visibleZones = useMemo(
    () =>
      zoneFilter === 'TODAS'
        ? OGUC_THERMAL_ZONES_2025.map((z) => z.zone)
        : [zoneFilter],
    [zoneFilter]
  );

  const handleSelectLocation = (id: string) => {
    if (id === 'custom') {
      onClimateChange({ ...climate, cityId: 'custom' });
      return;
    }
    const city = RES_1802_CITIES.find((c) => c.id === id);
    if (city) {
      onClimateChange({
        cityId: city.id,
        tiC: city.tiC,
        hriPct: city.hriPct,
        teC: city.teC,
        hrePct: city.hrePct,
      });
      return;
    }
    const macro = RES_1802_MACROZONAS.find((m) => m.id === id);
    if (macro) {
      onClimateChange({
        cityId: macro.id,
        tiC: DEFAULT_CLIMATE.tiC,
        hriPct: DEFAULT_CLIMATE.hriPct,
        teC: macro.teC,
        hrePct: macro.hrePct,
      });
    }
  };

  const handleZoneFilterChange = (nextZone: 'TODAS' | ThermalZoneCode) => {
    setZoneFilter(nextZone);
    if (nextZone !== 'TODAS' && selectedCity && selectedCity.zone !== nextZone) {
      const firstInZone = RES_1802_CITIES.find((c) => c.zone === nextZone);
      if (firstInZone) {
        onClimateChange({
          cityId: firstInZone.id,
          tiC: firstInZone.tiC,
          hriPct: firstInZone.hriPct,
          teC: firstInZone.teC,
          hrePct: firstInZone.hrePct,
        });
      }
    }
  };

  const handleNumberChange = (
    field: 'tiC' | 'hriPct' | 'teC' | 'hrePct',
    raw: string
  ) => {
    const parsed = Number(raw);
    const val = Number.isFinite(parsed) ? parsed : 0;
    const clamped =
      field === 'hriPct' || field === 'hrePct'
        ? Math.max(0, Math.min(100, val))
        : Math.max(-40, Math.min(60, val));

    const next: HygrothermalClimate = {
      ...climate,
      [field]: clamped,
    };

    const currentMatches =
      selectedCity &&
      selectedCity.tiC === next.tiC &&
      selectedCity.hriPct === next.hriPct &&
      selectedCity.teC === next.teC &&
      selectedCity.hrePct === next.hrePct;

    if (!currentMatches) {
      const matchingMacro = RES_1802_MACROZONAS.find(
        (m) =>
          next.tiC === DEFAULT_CLIMATE.tiC &&
          next.hriPct === DEFAULT_CLIMATE.hriPct &&
          m.teC === next.teC &&
          m.hrePct === next.hrePct
      );
      next.cityId = matchingMacro ? matchingMacro.id : 'custom';
    }
    onClimateChange(next);
  };

  const handleResetClimate = () => {
    setZoneFilter('TODAS');
    onClimateChange({ ...DEFAULT_CLIMATE });
  };

  const flowLabel =
    result.heatFlow === 'ascendente'
      ? 'Ascendente'
      : result.heatFlow === 'descendente'
      ? 'Descendente'
      : 'Horizontal';

  const handleHeatFlowUpdate = (heatFlow: HeatFlowDirection) => {
    if (!onApplySpec) return;
    const isHorizCat =
      spec.category === 'cielo' ||
      spec.category === 'losa' ||
      spec.category === 'entrepiso' ||
      spec.category === 'techumbre';
    const nextCategory =
      heatFlow === 'horizontal' && isHorizCat
        ? 'perimetral'
        : heatFlow === 'ascendente' && !isHorizCat
        ? 'techumbre'
        : heatFlow === 'descendente' && !isHorizCat
        ? 'losa'
        : spec.category;
    onApplySpec({
      ...spec,
      category: nextCategory,
      freeModeOptions: {
        ...resolveFreeModeOptions(spec),
        heatFlow,
      },
    });
  };

  const handleBoundaryUpdate = (adjacentBoundary: AdjacentBoundary) => {
    if (!onApplySpec) return;
    onApplySpec({
      ...spec,
      freeModeOptions: {
        ...resolveFreeModeOptions(spec),
        adjacentBoundary,
      },
    });
  };

  const statusMeta = (
    status: Exclude<DitecCondensationStatus, 'auto'>
  ) => {
    switch (status) {
      case 'condensa':
        return {
          label: 'Condensa',
          color: 'text-red-700',
          bg: 'border-red-200 bg-red-50/40',
          icon: AlertTriangle,
        };
      case 'riesgo_moho':
        return {
          label: 'Riesgo moho',
          color: 'text-amber-700',
          bg: 'border-amber-200 bg-amber-50/40',
          icon: AlertTriangle,
        };
      case 'exento':
        return {
          label: 'Exento',
          color: 'text-slate-700',
          bg: 'border-slate-200 bg-slate-50',
          icon: CheckCircle2,
        };
      case 'no_condensa':
      default:
        return {
          label: 'No condensa',
          color: 'text-emerald-700',
          bg: 'border-slate-200 bg-white',
          icon: CheckCircle2,
        };
    }
  };

  const surfaceStatus =
    ditecSurfOverride !== 'auto'
      ? statusMeta(ditecSurfOverride)
      : result.surface.hasCondensation
      ? statusMeta('condensa')
      : result.surface.hasMoldRisk
      ? statusMeta('riesgo_moho')
      : statusMeta('no_condensa');

  const interstitialStatus =
    ditecIntOverride !== 'auto'
      ? statusMeta(ditecIntOverride)
      : result.interstitialExempt
      ? statusMeta('exento')
      : result.hasInterstitialCondensation
      ? statusMeta('condensa')
      : statusMeta('no_condensa');

  const SurfaceIcon = surfaceStatus.icon;
  const InterstitialIcon = interstitialStatus.icon;

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden print:border-0 print:rounded-none print:overflow-visible">
      <div className="print-avoid-break print:border print:border-slate-300 print:rounded-md print:overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50/70 print:px-3 print:py-1.5 print:border-slate-300">
          <div className="flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-emerald-700 shrink-0 print:w-3.5 print:h-3.5" />
            <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900 print:text-xs">
              Higrotermia por cálculo · NCh 853 / NCh 1973
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-500 print:text-[9px]">
            {locationInfo.label}
            {locationInfo.zoneLabel ? ` (${locationInfo.zoneLabel})` : ''} · Ti {result.climate.tiC}°C /{' '}
            {result.climate.hriPct}% · Te {result.climate.teC}°C / {result.climate.hrePct}%
          </span>
        </div>

        {/* KPI Strip */}
        <div className="p-4 pb-0 print:p-2 print:pb-2">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 print:grid-cols-4 print:gap-1.5">
          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 print:border-slate-300">
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              <span>Resistencia térmica (Rt)</span>
              {activeTherm && (
                <span className="font-mono text-[8.5px] font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded px-1 py-0.2">
                  THERM
                </span>
              )}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 print:mt-0.5">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums print:text-sm">
                {effectiveRt.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500 print:text-[9px]">m²K/W</span>
            </div>
            <div className="font-mono text-[10px] text-slate-500 mt-0.5 print:text-[8.5px]">
              {activeTherm ? (
                <>
                  Interno {result.rt.toFixed(2)} · corr. 1/U THERM
                  {zoneReq ? ` · mín. ${zoneReq.minRtMuro.toFixed(2)}` : ''}
                </>
              ) : (
                <>
                  Rsi {result.rsi.toFixed(2)} · Rse {result.rse.toFixed(2)}
                  {zoneReq ? ` · mín. ${zoneReq.minRtMuro.toFixed(2)}` : ''}
                </>
              )}
            </div>
          </div>

          <div
            className={`border rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 ${
              failsAnyThermalReq
                ? 'border-amber-200 bg-amber-50/35'
                : activeTherm
                ? 'border-blue-300 bg-blue-50/25'
                : 'border-slate-200 bg-white print:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              <span>Valor U</span>
              {activeTherm && (
                <span className="font-mono text-[8.5px] font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded px-1 py-0.2">
                  THERM
                </span>
              )}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 print:mt-0.5">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums print:text-sm">
                {effectiveU.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500 print:text-[9px]">W/m²K</span>
              {activeTherm && (
                <span className="font-mono text-[9.5px] text-slate-500 line-through print:text-[8px]">
                  {result.u.toFixed(2)}
                </span>
              )}
            </div>
            <div
              className={`text-[10px] font-medium mt-0.5 print:text-[8.5px] ${
                meetsOgucU === true
                  ? 'text-emerald-700'
                  : meetsOgucU === false
                  ? 'text-amber-700'
                  : 'text-slate-500'
              }`}
            >
              {zoneReq && ogucLimit
                ? `Zona ${zoneReq.zone} (${ogucLimit.shortLabel}): ${meetsOgucU ? 'Cumple' : 'Excede'} U máx. ${ogucLimit.maxU.toFixed(2)}`
                : activeTherm
                ? activeTherm.reportReference || 'Transmitancia corregida THERM'
                : 'Transmitancia térmica (1/Rt)'}
            </div>
            {ppda && (
              <div
                className={`text-[10px] font-semibold mt-0.5 print:text-[8.5px] ${
                  ppda.meets ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                PPDA ({ppda.elementLabel}): {ppda.meets ? 'Cumple' : 'No cumple'} U máx.{' '}
                {ppda.maxU.toFixed(2)}
              </div>
            )}
          </div>

          <div className={`border rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 ${surfaceStatus.bg}`}>
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              <span>Cond. superficial</span>
              <div className="flex items-center gap-1 shrink-0">
                {ditecSurfOverride !== 'auto' && (
                  <span className="font-mono text-[8.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-1">
                    DITEC
                  </span>
                )}
                <SurfaceIcon className={`w-3.5 h-3.5 shrink-0 print:w-3 print:h-3 ${surfaceStatus.color}`} />
              </div>
            </div>
            <div className={`mt-1 font-display text-lg font-bold leading-tight print:mt-0.5 print:text-sm ${surfaceStatus.color}`}>
              {surfaceStatus.label}
            </div>
            <div className="font-mono text-[10px] text-slate-600 mt-0.5 tabular-nums print:text-[8.5px]">
              {ditecSurfOverride !== 'auto'
                ? activeDitec?.surfaceDetail || activeDitec?.reference || 'Según PDF planilla DITEC'
                : `Tsi ${result.surface.tsiC.toFixed(1)}°C · HRsi ${result.surface.hrsiPct.toFixed(0)}% · fRsi ${result.surface.fRsi.toFixed(2)}`}
            </div>
            <div className="font-mono text-[10px] text-slate-500 tabular-nums print:text-[8.5px] truncate">
              {ditecSurfOverride !== 'auto'
                ? activeDitec?.fileName || 'Referencia externa DITEC'
                : `T rocío int. ${result.tDewIntC.toFixed(1)}°C`}
            </div>
          </div>

          <div className={`border rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 ${interstitialStatus.bg}`}>
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              <span>Cond. intersticial</span>
              <div className="flex items-center gap-1 shrink-0">
                {ditecIntOverride !== 'auto' && (
                  <span className="font-mono text-[8.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-1">
                    DITEC
                  </span>
                )}
                <InterstitialIcon className={`w-3.5 h-3.5 shrink-0 print:w-3 print:h-3 ${interstitialStatus.color}`} />
              </div>
            </div>
            <div className={`mt-1 font-display text-lg font-bold leading-tight print:mt-0.5 print:text-sm ${interstitialStatus.color}`}>
              {interstitialStatus.label}
            </div>
            <div className="font-mono text-[10px] text-slate-600 mt-0.5 tabular-nums print:text-[8.5px]">
              {ditecIntOverride !== 'auto'
                ? activeDitec?.interstitialDetail || activeDitec?.reference || 'Según PDF planilla DITEC'
                : result.interstitialExempt
                ? 'Barrera interior μ=∞ (Res. 1802 §1.3)'
                : result.hasInterstitialCondensation
                ? `${result.condensingInterfaces.length} ${
                    result.condensingInterfaces.length === 1 ? 'interfaz afectada' : 'interfaces afectadas'
                  }`
                : 'Sin planos con Pv > Psat'}
            </div>
            <div className="font-mono text-[10px] text-slate-500 tabular-nums print:text-[8.5px] truncate">
              Sd total ={' '}
              {activeDitec?.sdTotalText?.trim()
                ? activeDitec.sdTotalText.trim()
                : result.sdTotalM !== null
                ? `${formatSdM(result.sdTotalM)} m`
                : '—'}
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Remaining body sections (paginate cleanly across pages) */}
      <div className="p-4 space-y-4 print:px-0 print:pt-2 print:pb-0 print:space-y-2">
        {/* External report reference strip (THERM & DITEC) */}
        {(activeTherm ||
          activeDitec ||
          (externalReport?.therm.enabled && externalReport.therm.uFactorImageDataUrl)) && (
          <div className="space-y-2 print:space-y-1.5 print-avoid-break">
            {(activeTherm || activeDitec) && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 rounded border border-blue-200 bg-blue-50/45 text-[10.5px] text-slate-700 print:text-[8.5px] print:px-2.5 print:py-1">
                {activeTherm && (
                  <span>
                    <strong className="text-blue-900">THERM:</strong>{' '}
                    {activeTherm.reportReference || activeTherm.reportFileName || 'Corrección térmica aplicada'}
                    {activeTherm.notes ? ` — ${activeTherm.notes}` : ''}
                    {activeTherm.reportFileName ? ` (${activeTherm.reportFileName})` : ''}
                  </span>
                )}
                {activeTherm && activeDitec && <span className="text-slate-400">·</span>}
                {activeDitec && (
                  <span>
                    <strong className="text-emerald-900">DITEC:</strong>{' '}
                    {activeDitec.reference || 'Planilla condensaciones'}
                    {activeDitec.fileName ? ` (${activeDitec.fileName})` : ''}
                    {activeDitec.includeAttachment && activeDitec.previewImageDataUrl
                      ? ' · Anexo pág. 2'
                      : ''}
                  </span>
                )}
              </div>
            )}

            {((externalReport?.therm.enabled && externalReport.therm.uFactorImageDataUrl) ||
              (activeDitec?.snippetImageDataUrl)) && (
              <div
                className={`grid grid-cols-1 gap-2 print:gap-1.5 ${
                  externalReport?.therm.enabled &&
                  externalReport.therm.uFactorImageDataUrl &&
                  activeDitec?.snippetImageDataUrl
                    ? 'md:grid-cols-2 print:grid-cols-2'
                    : ''
                }`}
              >
                {externalReport?.therm.enabled && externalReport.therm.uFactorImageDataUrl && (
                  <div className="border border-blue-200 rounded-md bg-white overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 bg-blue-50/60 border-b border-blue-200 text-[10.5px] print:px-2 print:py-0.5 print:text-[8.5px]">
                      <span className="font-semibold text-blue-900">
                        Respaldo ventana U-factor · THERM
                      </span>
                      <span className="font-mono text-slate-600">
                        {activeTherm?.uValue
                          ? `U = ${activeTherm.uValue.toFixed(3)} W/m²K · Rt = ${effectiveRt.toFixed(2)}`
                          : externalReport.therm.reportReference || 'Captura'}
                      </span>
                    </div>
                    <div className="p-2 flex items-center justify-center bg-slate-50/50 print:p-1">
                      <img
                        src={externalReport.therm.uFactorImageDataUrl}
                        alt="Respaldo ventana U-factor de THERM"
                        className="max-w-full max-h-52 object-contain rounded border border-slate-200 bg-white print:max-h-[42mm]"
                      />
                    </div>
                  </div>
                )}

                {activeDitec?.snippetImageDataUrl && (
                  <div className="border border-emerald-200 rounded-md bg-white overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 bg-emerald-50/60 border-b border-emerald-200 text-[10.5px] print:px-2 print:py-0.5 print:text-[8.5px]">
                      <span className="font-semibold text-emerald-900">
                        Respaldo condensación · DITEC
                      </span>
                      <span className="font-mono text-slate-600">
                        {activeDitec.snippetCaption || activeDitec.fileName || 'Recorte PDF'}
                      </span>
                    </div>
                    <div className="p-2 flex items-center justify-center bg-slate-50/50 print:p-1">
                      <img
                        src={activeDitec.snippetImageDataUrl}
                        alt="Recorte resultado condensación planilla DITEC"
                        className="max-w-full max-h-52 object-contain rounded border border-slate-200 bg-white print:max-h-[42mm]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Automatic PPDA Puerto Aysén verification banner (Art. 18, Tabla N° 11) */}
        {ppda && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded border text-xs print:px-2.5 print:py-1 print:text-[9px] print-avoid-break ${
              ppda.meets
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                : 'bg-red-50/60 border-red-200 text-red-900'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              {ppda.meets ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-red-700 shrink-0" />
              )}
              <span className="font-semibold">
                {ppda.programName} ({ppda.reference})
              </span>
              <span className="text-slate-400">·</span>
              <span>
                Clasificación automática: <strong>{ppda.elementLabel}</strong>
                <span className="text-slate-600"> ({ppda.elementReason})</span>
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono">
                U máx. PPDA: <strong>{ppda.maxU.toFixed(2)}</strong> W/m²K (Rt mín. {ppda.minRt.toFixed(2)} · R100 ≥ {ppda.minR100})
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`font-display text-xs font-bold uppercase tracking-wide ${
                  ppda.meets ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {ppda.meets ? 'Cumple PPDA' : 'No cumple PPDA'}
              </span>
              <a
                href={PPDA_AYSEN_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="no-print inline-flex items-center gap-0.5 text-[11px] font-medium text-blue-700 hover:underline"
              >
                Ver PDF
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {/* Glaser SVG chart */}
        <GlaserChart
          interfaces={result.interfaces}
          layers={result.layers}
          hasCondensation={result.hasInterstitialCondensation}
        />

        {/* Recommendations trigger right under the condensation chart */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded border border-slate-200 bg-slate-50/60">
          <div className="text-[11px] text-slate-600 leading-snug min-w-0">
            {appliedRecNote ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                Aplicado: {appliedRecNote}
              </span>
            ) : hasAnyHygroIssue ? (
              <span>
                Se detectaron observaciones higrotérmicas. Revisa propuestas calculadas para corregirlas.
              </span>
            ) : (
              <span>
                Sin condensación ni riesgo de moho bajo las condiciones actuales.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setAppliedRecNote(null);
              setIsRecOpen(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hasAnyHygroIssue
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Recomendaciones
          </button>
        </div>

        {/* Per-layer calculation table */}
        {(result.layers.length > 0 || result.exemptCladdingLayers.length > 0) && (
          <div className="space-y-1.5 print:space-y-1 print-avoid-break">
            <div className="overflow-x-auto border border-slate-200 rounded print:border-slate-300 print:overflow-visible">
              <table className="w-full text-[11px] print:text-[8.5px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 print:border-slate-300">
                  <tr>
                    <th className="text-left font-semibold px-2.5 py-1.5 whitespace-nowrap print:px-1.5 print:py-0.5">Capa</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">e (mm)</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">λ / R</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">R (m²K/W)</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">μ [-]</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">Sd (m)</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">T (°C)</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">Psat (Pa)</th>
                    <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap print:px-1 print:py-0.5">Pv (Pa)</th>
                    <th className="text-center font-semibold px-2.5 py-1.5 whitespace-nowrap print:px-1.5 print:py-0.5">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="bg-slate-50/50 text-slate-600">
                    <td className="px-2.5 py-1.5 font-medium print:px-1.5 print:py-0.5">Sup. interior (Cara A)</td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">—</td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">Rsi</td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">
                      {result.rsi.toFixed(2)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">—</td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">—</td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">
                      {result.surface.tsiC.toFixed(1)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">
                      {Math.round(result.surface.psatTsiPa)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">
                      {Math.round(result.pviPa)}
                    </td>
                    <td className="px-2.5 py-1.5 text-center font-semibold print:px-1.5 print:py-0.5">
                      {result.surface.hasCondensation ? (
                        <span className="text-red-700">Condensa</span>
                      ) : result.surface.hasMoldRisk ? (
                        <span className="text-amber-700">Moho</span>
                      ) : (
                        <span className="text-emerald-700">OK</span>
                      )}
                    </td>
                  </tr>

                  {result.layers.map((row) => (
                    <tr
                      key={row.id}
                      className={
                        row.condensation
                          ? 'bg-red-50/60'
                          : row.nested
                          ? 'bg-amber-50/40'
                          : 'hover:bg-slate-50/70'
                      }
                    >
                      <td className="px-2.5 py-1.5 font-medium text-slate-800 print:px-1.5 print:py-0.5">{row.label}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700 print:px-1 print:py-0.5">
                        {row.thicknessMm}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600 print:px-1 print:py-0.5">
                        {row.lambdaOrR}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700 print:px-1 print:py-0.5">
                        {row.rValue.toFixed(3)}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600 print:px-1 print:py-0.5">
                        {formatVaporMu(row.vaporMu)}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700 print:px-1 print:py-0.5">
                        {formatSdM(row.sdM)}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700 print:px-1 print:py-0.5">
                        {row.tempOutC.toFixed(1)}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700 print:px-1 print:py-0.5">
                        {Math.round(row.psatOutPa)}
                      </td>
                      <td
                        className={`px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5 ${
                          row.condensation ? 'font-bold text-red-700' : 'text-slate-700'
                        }`}
                      >
                        {Math.round(row.pvOutPa)}
                      </td>
                      <td className="px-2.5 py-1.5 text-center font-semibold print:px-1.5 print:py-0.5">
                        {result.interstitialExempt ? (
                          <span className="text-slate-500">Exento</span>
                        ) : row.condensation ? (
                          <span className="text-red-700">Condensa</span>
                        ) : (
                          <span className="text-emerald-700">OK</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {result.exemptCladdingLayers.map((ex) => (
                    <tr
                      key={ex.id}
                      className="bg-slate-50/70 text-slate-500 italic"
                      title="Revestimiento exterior con cámaras de aire excluido del cálculo según numeral 1.3 de la Res. Ex. N° 1.802 (V. y U.) de 2025"
                    >
                      <td className="px-2.5 py-1.5 font-medium text-slate-600 print:px-1.5 print:py-0.5">{ex.label}</td>
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">{ex.thicknessMm}</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2 py-1.5 text-right font-mono print:px-1 print:py-0.5">—</td>
                      <td className="px-2.5 py-1.5 text-center not-italic font-semibold text-slate-500 whitespace-nowrap print:px-1.5 print:py-0.5">
                        Exento §1.3
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {result.exemptCladdingLayers.length > 0 && (
              <p className="text-[11px] text-slate-500 px-0.5 print:text-[8.5px]">
                Revestimiento exterior con cámaras de aire excluido del cálculo térmico y de condensación según numeral 1.3 de la Res. Ex. N° 1.802 (V. y U.) de 2025.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Compact print-only conditions footer */}
      <div className="hidden print:flex flex-wrap items-center justify-between gap-2 mt-2 px-3 py-1.5 border border-slate-300 rounded bg-slate-50 text-[8.5px] text-slate-600 font-mono print-avoid-break">
        <span>
          Emplazamiento: <strong className="text-slate-900">{locationInfo.label}</strong>
          {locationInfo.zoneLabel ? ` (${locationInfo.zoneLabel})` : ''} · Ti {result.climate.tiC}°C / HRi{' '}
          {result.climate.hriPct}% · Te {result.climate.teC}°C / HRe {result.climate.hrePct}%
        </span>
        <span>
          Pvi {Math.round(result.pviPa)} Pa · Pve {Math.round(result.pvePa)} Pa · Flujo {flowLabel.toLowerCase()} · Rsi{' '}
          {result.rsi.toFixed(2).replace('.', ',')} / Rse{' '}
          {result.rse.toFixed(2).replace('.', ',')} m²K/W
        </span>
      </div>

      {/* Bottom section: Official Res. Ex. 1802 Anexo 1 cities & D.S. N° 15 zone */}
      <div className="no-print px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
              Comuna / ciudad y condiciones de cálculo (Res. Ex. 1802)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Droplets className="w-3 h-3 text-blue-600" />
              Pvi {Math.round(result.pviPa)} Pa · Pve {Math.round(result.pvePa)} Pa
            </span>
            {!isDefaultSantiago && (
              <button
                type="button"
                onClick={handleResetClimate}
                title="Restablecer a Santiago (Zona D · Res. Ex. 1802)"
                className="inline-flex items-center gap-1 px-2 py-0.5 font-sans text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Restablecer
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
          <div>
            <label
              htmlFor="hygro-zone"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              Zona térmica
            </label>
            <select
              id="hygro-zone"
              value={zoneFilter}
              onChange={(e) => handleZoneFilterChange(e.target.value as 'TODAS' | ThermalZoneCode)}
              className="w-full font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="TODAS">Todas (A–I)</option>
              {OGUC_THERMAL_ZONES_2025.map((z) => {
                const lim = getOgucLimitsForElement(z, thermalElement.type);
                return (
                  <option key={z.zone} value={z.zone}>
                    Zona {z.zone} (U≤{lim.maxU.toFixed(2)})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="hygro-city"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              Ciudad / comuna
            </label>
            <select
              id="hygro-city"
              value={locationInfo.kind === 'custom' ? 'custom' : climate.cityId}
              onChange={(e) => handleSelectLocation(e.target.value)}
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {visibleZones.map((z) => {
                const lim = getOgucLimitsForElement(OGUC_ZONE_MAP[z], thermalElement.type);
                return (
                  <optgroup key={z} label={`Zona ${z} (${lim.shortLabel} · U máx. ${lim.maxU.toFixed(2)})`}>
                    {visibleCities
                      .filter((c) => c.zone === z)
                      .map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.label}
                          {city.particularity ? ` [${city.zoneLabel}]` : ''} — {city.teC.toFixed(1)}°C / {city.hrePct}%
                        </option>
                      ))}
                  </optgroup>
                );
              })}
              {zoneFilter === 'TODAS' && (
                <optgroup label="Macrozonas Térmicas (Res. Ex. 1802)">
                  {RES_1802_MACROZONAS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} — {m.teC.toFixed(1)}°C / {m.hrePct}%
                    </option>
                  ))}
                </optgroup>
              )}
              <option value="custom">Personalizada</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="hygro-ti"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              T interior (°C)
            </label>
            <input
              id="hygro-ti"
              type="number"
              step="0.5"
              min={-40}
              max={60}
              value={climate.tiC}
              onChange={(e) => handleNumberChange('tiC', e.target.value)}
              className="w-full font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="hygro-hri"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              HR interior (%)
            </label>
            <input
              id="hygro-hri"
              type="number"
              step="1"
              min={0}
              max={100}
              value={climate.hriPct}
              onChange={(e) => handleNumberChange('hriPct', e.target.value)}
              className="w-full font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="hygro-te"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              T exterior (°C)
            </label>
            <input
              id="hygro-te"
              type="number"
              step="0.1"
              min={-40}
              max={60}
              value={climate.teC}
              onChange={(e) => handleNumberChange('teC', e.target.value)}
              className="w-full font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="hygro-hre"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              HR exterior (%)
            </label>
            <input
              id="hygro-hre"
              type="number"
              step="1"
              min={0}
              max={100}
              value={climate.hrePct}
              onChange={(e) => handleNumberChange('hrePct', e.target.value)}
              className="w-full font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        {onApplySpec && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-600">
                Flujo de calor (Rsi / Rse):
              </span>
              <div className="inline-flex rounded border border-slate-200 bg-white p-0.5">
                {HEAT_FLOW_OPTIONS.map((opt) => {
                  const active = result.heatFlow === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleHeatFlowUpdate(opt.value)}
                      className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {opt.shortLabel} ({opt.rsi.toFixed(2).replace('.', ',')})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-600">Rse:</span>
              <div className="inline-flex rounded border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  aria-pressed={result.adjacentBoundary === 'exterior'}
                  onClick={() => handleBoundaryUpdate('exterior')}
                  className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    result.adjacentBoundary === 'exterior'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Exterior (0,04)
                </button>
                <button
                  type="button"
                  aria-pressed={result.adjacentBoundary === 'interior'}
                  onClick={() => handleBoundaryUpdate('interior')}
                  className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    result.adjacentBoundary === 'interior'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Interior ({result.rsi.toFixed(2).replace('.', ',')})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Official source reference links */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-[11px] text-slate-500">
          <span>
            Interior norma: Ti 19 °C, HRi hasta 75% · Flujo {flowLabel.toLowerCase()}: Rsi{' '}
            {result.rsi.toFixed(2).replace('.', ',')} / Rse{' '}
            {result.rse.toFixed(2).replace('.', ',')} m²K/W ({result.adjacentBoundary === 'interior' ? 'interior-interior' : 'interior-exterior'}) · φsicr 100% (moho 80%).
          </span>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={RES_1802_PDF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
            >
              Res. Ex. 1802
              <ArrowUpRight className="w-3 h-3" />
            </a>
            <a
              href={DS15_OGUC_PDF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
            >
              D.S. N° 15 · Art. 4.1.10 OGUC
              <ArrowUpRight className="w-3 h-3" />
            </a>
            {ppda && (
              <a
                href={PPDA_AYSEN_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
              >
                PPDA Aysén · Art. 18
                <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
      {isRecOpen && recommendationsBundle && (
        <HygroRecommendationsModal
          bundle={recommendationsBundle}
          currentResult={result}
          onClose={() => setIsRecOpen(false)}
          onApply={(nextSpec, rec) => {
            if (onApplySpec) {
              onApplySpec(nextSpec);
            }
            setIsRecOpen(false);
            setAppliedRecNote(rec.title);
            window.setTimeout(() => {
              setAppliedRecNote((prev) => (prev === rec.title ? null : prev));
            }, 5000);
          }}
        />
      )}
    </div>
  );
}
