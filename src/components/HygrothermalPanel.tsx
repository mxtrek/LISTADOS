import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Lightbulb,
  MapPin,
  RotateCcw,
  Thermometer,
} from 'lucide-react';
import type { AssemblySpec, HygrothermalClimate } from '../types/assembly';
import { formatSdM, formatVaporMu } from '../data/ditecMaterials';
import {
  DEFAULT_CLIMATE,
  computeHygrothermalAnalysis,
  evaluatePpdaRequirement,
  findCityOrMacro,
  resolveClimate,
  type GlaserInterface,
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
}

const RES_1802_PDF = `${import.meta.env.BASE_URL}assets/aistudio/Condiciones-de-Calculos-Condensacion_Res.-Ex.-1802_b647e515.pdf`;
const DS15_OGUC_PDF = `${import.meta.env.BASE_URL}assets/aistudio/Modificacion-art-4110-OGUC_Reglamentacion-Termica_7381a9a5.pdf`;
const PPDA_AYSEN_PDF = `${import.meta.env.BASE_URL}assets/aistudio/Folio_1263-1274_331d6b05.pdf`;

function GlaserChart({
  interfaces,
  hasCondensation,
}: {
  interfaces: GlaserInterface[];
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
  const xFor = (i: number) => padL + (i / totalIdx) * innerW;
  const yFor = (pa: number) =>
    padT + innerH - (Math.max(0, Math.min(yMax, pa)) / yMax) * innerH;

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
          Perfil de presión de vapor — Método de Glaser (NCh 1973)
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

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[420px] block print:min-w-0 print:max-h-[145px]">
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
              stroke={pt.condensation ? '#fecaca' : '#e2e8f0'}
              strokeWidth={pt.condensation ? 1.2 : 0.7}
              strokeDasharray={i === 0 || i === totalIdx ? undefined : '2 2'}
            />
          );
        })}

        <path d={psatArea} fill="#1d4ed8" fillOpacity={0.07} />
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
          const showLabel =
            interfaces.length <= 12 ||
            i === 0 ||
            i === totalIdx ||
            pt.condensation ||
            i % 2 === 0;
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
              {showLabel && (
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
              {(i === 0 || i === totalIdx || pt.condensation) && (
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
}: HygrothermalPanelProps) {
  const climate = resolveClimate(spec);
  const [zoneFilter, setZoneFilter] = useState<'TODAS' | ThermalZoneCode>('TODAS');
  const [isRecOpen, setIsRecOpen] = useState(false);
  const [appliedRecNote, setAppliedRecNote] = useState<string | null>(null);
  const [showUDetail, setShowUDetail] = useState(false);
  const [activeGlaserKey, setActiveGlaserKey] = useState<'A' | 'B'>('A');
  const result = useMemo(
    () => computeHygrothermalAnalysis(spec, climate),
    [spec, climate]
  );

  const hasFraming = result.thermalBreakdown.hasFraming;
  const activeSection =
    hasFraming && activeGlaserKey === 'B' ? result.sectionB : result.sectionA;
  const worstSurfaceKey: 'A' | 'B' | null = hasFraming
    ? result.sectionB.surface.tsiC < result.sectionA.surface.tsiC
      ? 'B'
      : 'A'
    : null;
  const fmtSectionTag = (s: 'A' | 'B' | 'ambas' | null) =>
    s === 'ambas' ? 'Ambas sec.' : s ? `Sec. ${s}` : null;

  const handleUpdatePrimaryFraming = (patch: {
    studSpacingCm?: number;
    studWidthMm?: number;
  }) => {
    if (!onApplySpec || !spec.freeLayers) return;
    let updated = false;
    const nextLayers = spec.freeLayers.map((l) => {
      if (!updated && (l.hatch === 'steel_stud' || l.hatch === 'wood_stud')) {
        updated = true;
        return { ...l, ...patch };
      }
      return l;
    });
    if (updated) {
      onApplySpec({ ...spec, freeLayers: nextLayers });
    }
  };

  const locationInfo = findCityOrMacro(climate.cityId);
  const selectedCity = locationInfo.city;
  const zoneReq = selectedCity ? OGUC_ZONE_MAP[selectedCity.zone] : null;
  const meetsOgucU = zoneReq ? result.u <= zoneReq.maxUMuro : null;
  const ppda = useMemo(
    () => evaluatePpdaRequirement(spec, climate.cityId, result.u),
    [spec, climate.cityId, result.u]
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

  const surfaceStatus = result.surface.hasCondensation
    ? {
        label: 'Condensa',
        color: 'text-red-700',
        bg: 'border-red-200 bg-red-50/40',
        icon: AlertTriangle,
      }
    : result.surface.hasMoldRisk
    ? {
        label: 'Riesgo moho',
        color: 'text-amber-700',
        bg: 'border-amber-200 bg-amber-50/40',
        icon: AlertTriangle,
      }
    : {
        label: 'No condensa',
        color: 'text-emerald-700',
        bg: 'border-slate-200 bg-white',
        icon: CheckCircle2,
      };

  const interstitialStatus = result.interstitialExempt
    ? {
        label: 'Exento',
        color: 'text-slate-700',
        bg: 'border-slate-200 bg-slate-50',
        icon: CheckCircle2,
      }
    : result.hasInterstitialCondensation
    ? {
        label: 'Condensa',
        color: 'text-red-700',
        bg: 'border-red-200 bg-red-50/40',
        icon: AlertTriangle,
      }
    : {
        label: 'No condensa',
        color: 'text-emerald-700',
        bg: 'border-slate-200 bg-white',
        icon: CheckCircle2,
      };

  const SurfaceIcon = surfaceStatus.icon;
  const InterstitialIcon = interstitialStatus.icon;

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-card print:border-slate-300">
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

      {/* Main body */}
      <div className="p-4 space-y-4 print:p-2.5 print:space-y-2">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 print:grid-cols-4 print:gap-1.5">
          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 print:border-slate-300">
            <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              Resistencia térmica (Rt)
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 print:mt-0.5">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums print:text-sm">
                {result.rt.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500 print:text-[9px]">m²K/W</span>
            </div>
            <div className="font-mono text-[10px] text-slate-500 mt-0.5 print:text-[8.5px]">
              Rsi {result.rsi.toFixed(2)} · Rse {result.rse.toFixed(2)}
              {zoneReq ? ` · mín. ${zoneReq.minRtMuro.toFixed(2)}` : ''}
            </div>
          </div>

          <div
            className={`border rounded-md px-3.5 py-2.5 flex flex-col print:px-2.5 print:py-1.5 ${
              failsAnyThermalReq
                ? 'border-amber-200 bg-amber-50/35'
                : 'border-slate-200 bg-white print:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
                Valor U
              </div>
              <button
                type="button"
                onClick={() => setShowUDetail((prev) => !prev)}
                className="no-print inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 cursor-pointer whitespace-nowrap shrink-0"
                aria-expanded={showUDetail}
              >
                {showUDetail ? 'Ocultar' : 'Ver desarrollo'}
                {showUDetail ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 print:mt-0.5">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums print:text-sm">
                {result.u.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500 print:text-[9px]">W/m²K</span>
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
              {zoneReq
                ? `Zona ${zoneReq.zone}: ${meetsOgucU ? 'Cumple' : 'Excede'} U máx. ${zoneReq.maxUMuro.toFixed(2)}`
                : 'Transmitancia térmica (1/Rt)'}
            </div>
            {ppda && (
              <div
                className={`text-[10px] font-semibold mt-0.5 print:text-[8.5px] ${
                  ppda.meets ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                PPDA ({ppda.wallMass.label}): {ppda.meets ? 'Cumple' : 'No cumple'} U máx.{' '}
                {ppda.maxU.toFixed(2)}
              </div>
            )}
          </div>

          <div className={`border rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 ${surfaceStatus.bg}`}>
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              <span>Cond. superficial</span>
              <SurfaceIcon className={`w-3.5 h-3.5 shrink-0 print:w-3 print:h-3 ${surfaceStatus.color}`} />
            </div>
            <div className={`mt-1 font-display text-lg font-bold leading-tight print:mt-0.5 print:text-sm ${surfaceStatus.color}`}>
              {surfaceStatus.label}
              {result.failedSurfaceSection && (
                <span className="ml-1.5 font-mono text-[10px] font-semibold align-middle opacity-90">
                  ({fmtSectionTag(result.failedSurfaceSection)})
                </span>
              )}
            </div>
            <div className="font-mono text-[10px] text-slate-600 mt-0.5 tabular-nums print:text-[8.5px]">
              Tsi {result.surface.tsiC.toFixed(1)}°C · HRsi {result.surface.hrsiPct.toFixed(0)}% · fRsi{' '}
              {result.surface.fRsi.toFixed(2)}
              {worstSurfaceKey && (
                <span className="text-slate-500"> · peor Sec. {worstSurfaceKey}</span>
              )}
            </div>
            <div className="font-mono text-[10px] text-slate-500 tabular-nums print:text-[8.5px]">
              T rocío int. {result.tDewIntC.toFixed(1)}°C
            </div>
          </div>

          <div className={`border rounded-md px-3.5 py-2.5 print:px-2.5 print:py-1.5 ${interstitialStatus.bg}`}>
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 print:text-[9.5px]">
              <span>Cond. intersticial</span>
              <InterstitialIcon className={`w-3.5 h-3.5 shrink-0 print:w-3 print:h-3 ${interstitialStatus.color}`} />
            </div>
            <div className={`mt-1 font-display text-lg font-bold leading-tight print:mt-0.5 print:text-sm ${interstitialStatus.color}`}>
              {interstitialStatus.label}
              {result.failedInterstitialSection && (
                <span className="ml-1.5 font-mono text-[10px] font-semibold align-middle opacity-90">
                  ({fmtSectionTag(result.failedInterstitialSection)})
                </span>
              )}
            </div>
            <div className="font-mono text-[10px] text-slate-600 mt-0.5 tabular-nums print:text-[8.5px]">
              {result.interstitialExempt
                ? 'Barrera interior μ=∞ (Res. 1802 §1.3)'
                : result.hasInterstitialCondensation
                ? hasFraming
                  ? `Condensa en ${
                      result.failedInterstitialSection === 'ambas'
                        ? `Sec. A (${result.sectionA.condensingInterfaces.length}) y Sec. B (${result.sectionB.condensingInterfaces.length})`
                        : result.failedInterstitialSection === 'B'
                        ? `Sec. B (${result.sectionB.condensingInterfaces.length} ${
                            result.sectionB.condensingInterfaces.length === 1 ? 'interfaz' : 'interfaces'
                          })`
                        : `Sec. A (${result.sectionA.condensingInterfaces.length} ${
                            result.sectionA.condensingInterfaces.length === 1 ? 'interfaz' : 'interfaces'
                          })`
                    }`
                  : `${result.condensingInterfaces.length} ${
                      result.condensingInterfaces.length === 1 ? 'interfaz afectada' : 'interfaces afectadas'
                    }`
                : 'Sin planos con Pv > Psat'}
            </div>
            <div className="font-mono text-[10px] text-slate-500 tabular-nums print:text-[8.5px]">
              Sd {hasFraming ? `Sec. ${activeSection.key}` : 'total'} ={' '}
              {activeSection.sdTotalM !== null ? `${formatSdM(activeSection.sdTotalM)} m` : '—'}
            </div>
          </div>
        </div>

        {/* Expandable NCh 853 thermal calculation breakdown (sections & area fractions) */}
        {showUDetail && (() => {
          const tb = result.thermalBreakdown;
          const fmtNum = (n: number, dec = 3) => n.toFixed(dec).replace('.', ',');
          return (
            <div className="border border-blue-200 rounded-md overflow-hidden bg-white print-avoid-break">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-blue-50/70 border-b border-blue-200">
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-900">
                    Desarrollo del cálculo térmico · NCh 853{' '}
                    <span className="font-mono text-[10px] font-medium text-blue-800 normal-case">
                      ({tb.hasFraming ? 'Elemento heterogéneo — método de secciones' : 'Elemento homogéneo'})
                    </span>
                  </div>
                  {tb.hasFraming && tb.studSpacingCm !== null && tb.studWidthMm !== null && (
                    <div className="text-[10.5px] text-slate-600 mt-0.5 font-mono">
                      f_B = ancho / separación = {tb.studWidthMm} mm / {tb.studSpacingCm * 10} mm ={' '}
                      <strong>{(tb.fB * 100).toFixed(1)}%</strong> · f_A = 1 − f_B ={' '}
                      <strong>{(tb.fA * 100).toFixed(1)}%</strong>
                    </div>
                  )}
                </div>

                {tb.hasFraming && onApplySpec && tb.studSpacingCm !== null && tb.studWidthMm !== null && (
                  <div className="no-print flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="text-slate-600 font-medium">Separación:</span>
                    {[40, 60].map((cm) => (
                      <button
                        key={cm}
                        type="button"
                        onClick={() => handleUpdatePrimaryFraming({ studSpacingCm: cm })}
                        className={`px-2 py-0.5 font-mono rounded border cursor-pointer ${
                          tb.studSpacingCm === cm
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {cm} cm
                      </button>
                    ))}
                    <input
                      type="number"
                      min={10}
                      max={200}
                      step={1}
                      value={tb.studSpacingCm}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v) && v > 0) {
                          handleUpdatePrimaryFraming({ studSpacingCm: Math.max(10, Math.min(200, v)) });
                        }
                      }}
                      aria-label="Separación entre ejes en cm"
                      className="w-12 font-mono text-[10px] bg-white border border-slate-300 rounded px-1.5 py-0.5 text-right focus:outline-none focus:border-blue-600"
                    />
                    <span className="text-slate-500">cm · ancho</span>
                    <input
                      type="number"
                      min={5}
                      max={200}
                      step={1}
                      value={tb.studWidthMm}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v) && v > 0) {
                          handleUpdatePrimaryFraming({ studWidthMm: Math.max(5, Math.min(200, v)) });
                        }
                      }}
                      aria-label="Ancho de pie derecho o ala en mm"
                      className="w-12 font-mono text-[10px] bg-white border border-slate-300 rounded px-1.5 py-0.5 text-right focus:outline-none focus:border-blue-600"
                    />
                    <span className="text-slate-500">mm</span>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse">
                  <thead className="bg-slate-800 text-white">
                    <tr>
                      <th className="text-center font-semibold px-2 py-2 border-r border-slate-700 whitespace-nowrap w-[84px]">
                        Espesor d<br />
                        <span className="font-mono text-[9.5px] font-normal text-slate-300">[m]</span>
                      </th>
                      <th className="text-center font-semibold px-2 py-2 border-r border-slate-700 whitespace-nowrap w-[76px]">
                        Capa
                      </th>
                      {tb.hasFraming ? (
                        <>
                          <th className="text-left font-semibold px-2.5 py-2 border-r border-slate-700">
                            <div>Sección A · Aislación</div>
                            <div className="font-mono text-[10px] font-normal text-blue-200 mt-0.5">
                              f = {fmtNum(tb.fA, 3)} ({(tb.fA * 100).toFixed(1)}%)
                            </div>
                          </th>
                          <th className="text-left font-semibold px-2.5 py-2 border-r border-slate-700">
                            <div>Sección B · Estructura</div>
                            <div className="font-mono text-[10px] font-normal text-amber-200 mt-0.5">
                              f = {fmtNum(tb.fB, 3)} ({(tb.fB * 100).toFixed(1)}%)
                            </div>
                          </th>
                        </>
                      ) : (
                        <th className="text-left font-semibold px-2.5 py-2 border-r border-slate-700">
                          <div>Sección única (homogénea)</div>
                          <div className="font-mono text-[10px] font-normal text-blue-200 mt-0.5">
                            f = 1,000 (100,0%)
                          </div>
                        </th>
                      )}
                      <th className="text-right font-semibold px-2.5 py-2 whitespace-nowrap w-[96px]">
                        RT eq<br />
                        <span className="font-mono text-[9.5px] font-normal text-slate-300">[m²K/W]</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-slate-50/70 text-slate-600">
                      <td className="px-2 py-1.5 text-center font-mono border-r border-slate-200">—</td>
                      <td className="px-2 py-1.5 text-center font-semibold border-r border-slate-200">Rsi</td>
                      {tb.hasFraming ? (
                        <>
                          <td className="px-2.5 py-1.5 border-r border-slate-200">Resistencia superficial interior (muro)</td>
                          <td className="px-2.5 py-1.5 border-r border-slate-200">Resistencia superficial interior (muro)</td>
                        </>
                      ) : (
                        <td className="px-2.5 py-1.5 border-r border-slate-200">Resistencia superficial interior (muro)</td>
                      )}
                      <td className="px-2.5 py-1.5 text-right font-mono tabular-nums font-medium">
                        {fmtNum(tb.rsi, 3)}
                      </td>
                    </tr>

                    {tb.rows.map((row) => (
                      <tr
                        key={row.id}
                        className={
                          row.isExempt
                            ? 'bg-slate-50/60 text-slate-400 italic'
                            : row.isHeterogeneous
                            ? 'bg-amber-50/45'
                            : 'hover:bg-slate-50/60'
                        }
                      >
                        <td className="px-2 py-1.5 text-center font-mono tabular-nums text-slate-700 border-r border-slate-200 whitespace-nowrap">
                          {row.thicknessM < 0.001 && row.thicknessM > 0
                            ? fmtNum(row.thicknessM, 5)
                            : row.thicknessM < 0.01 && row.thicknessM > 0
                            ? fmtNum(row.thicknessM, 4)
                            : fmtNum(row.thicknessM, 3)}
                        </td>
                        <td className="px-2 py-1.5 text-center font-semibold text-slate-800 border-r border-slate-200 whitespace-nowrap">
                          {row.layerLabel}
                        </td>
                        {tb.hasFraming ? (
                          <>
                            <td className="px-2.5 py-1.5 text-slate-700 border-r border-slate-200 leading-snug">
                              <div>{row.secADescription}</div>
                              {row.isHeterogeneous && (
                                <div className="font-mono text-[10px] text-blue-700 mt-0.5">
                                  R_A = {fmtNum(row.rA, 3)} m²K/W
                                </div>
                              )}
                            </td>
                            <td className="px-2.5 py-1.5 text-slate-700 border-r border-slate-200 leading-snug">
                              <div>{row.secBDescription}</div>
                              {row.isHeterogeneous && (
                                <div className="font-mono text-[10px] text-amber-800 mt-0.5">
                                  R_B = {fmtNum(row.rB, 3)} m²K/W
                                </div>
                              )}
                            </td>
                          </>
                        ) : (
                          <td className="px-2.5 py-1.5 text-slate-700 border-r border-slate-200 leading-snug">
                            {row.secADescription}
                          </td>
                        )}
                        <td className="px-2.5 py-1.5 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                          {row.isExempt ? '—' : fmtNum(row.rEq, 3)}
                        </td>
                      </tr>
                    ))}

                    <tr className="bg-slate-50/70 text-slate-600">
                      <td className="px-2 py-1.5 text-center font-mono border-r border-slate-200">—</td>
                      <td className="px-2 py-1.5 text-center font-semibold border-r border-slate-200">Rse</td>
                      {tb.hasFraming ? (
                        <>
                          <td className="px-2.5 py-1.5 border-r border-slate-200">Resistencia superficial exterior (muro)</td>
                          <td className="px-2.5 py-1.5 border-r border-slate-200">Resistencia superficial exterior (muro)</td>
                        </>
                      ) : (
                        <td className="px-2.5 py-1.5 border-r border-slate-200">Resistencia superficial exterior (muro)</td>
                      )}
                      <td className="px-2.5 py-1.5 text-right font-mono tabular-nums font-medium">
                        {fmtNum(tb.rse, 3)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-100 border-t-2 border-slate-300 text-slate-900 font-semibold">
                    <tr>
                      <td className="px-2 py-2 text-center font-mono text-[10.5px] border-r border-slate-300 whitespace-nowrap">
                        Σ {fmtNum(tb.totalThicknessM, 4)} m
                      </td>
                      <td className="px-2 py-2 text-center text-[10.5px] border-r border-slate-300 whitespace-nowrap">
                        RT sec.
                      </td>
                      {tb.hasFraming ? (
                        <>
                          <td className="px-2.5 py-2 font-mono border-r border-slate-300">
                            RT Sección A = {fmtNum(tb.rtSectionA, 3)} m²K/W
                          </td>
                          <td className="px-2.5 py-2 font-mono border-r border-slate-300">
                            RT Sección B = {fmtNum(tb.rtSectionB, 3)} m²K/W
                          </td>
                        </>
                      ) : (
                        <td className="px-2.5 py-2 font-mono border-r border-slate-300">
                          RT = Rsi + ΣR + Rse = {fmtNum(tb.rtSectionA, 3)} m²K/W
                        </td>
                      )}
                      <td className="px-2.5 py-2 text-right font-mono tabular-nums">
                        {fmtNum(tb.rtLowerLimit, 3)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {tb.hasFraming && (
                <div className="px-3.5 py-2.5 border-t border-slate-200 bg-slate-50/70 space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="bg-white border border-slate-200 rounded px-2.5 py-1.5">
                      <div className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-500">
                        RT,sup (paralelo)
                      </div>
                      <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        {fmtNum(tb.rtUpperLimit, 3)} <span className="text-[9.5px] font-normal text-slate-500">m²K/W</span>
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded px-2.5 py-1.5">
                      <div className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-500">
                        RT,inf (serie eq.)
                      </div>
                      <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        {fmtNum(tb.rtLowerLimit, 3)} <span className="text-[9.5px] font-normal text-slate-500">m²K/W</span>
                      </div>
                    </div>
                    <div className="bg-white border border-blue-200 rounded px-2.5 py-1.5">
                      <div className="text-[9.5px] font-semibold uppercase tracking-wide text-blue-700">
                        RT final (prom.)
                      </div>
                      <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        {fmtNum(tb.rtFinal, 3)} <span className="text-[9.5px] font-normal text-slate-500">→ U {tb.uFinal.toFixed(2)}</span>
                      </div>
                    </div>
                    <div
                      className={`border rounded px-2.5 py-1.5 ${
                        tb.errorValid
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-amber-50/70 border-amber-300'
                      }`}
                    >
                      <div className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-600">
                        Error relativo (ε)
                      </div>
                      <div
                        className={`font-mono font-bold tabular-nums mt-0.5 ${
                          tb.errorValid ? 'text-emerald-700' : 'text-amber-800'
                        }`}
                      >
                        {tb.relativeErrorPct.toFixed(1).replace('.', ',')}%{' '}
                        <span className="font-sans text-[10px] font-semibold">
                          {tb.errorValid ? '(≤ 20% OK)' : '(> 20%)'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {!tb.errorValid && (
                    <p className="text-[10.5px] text-amber-900 leading-snug">
                      El error relativo supera el 20% (frecuente en montantes metálicos sin corte de puente térmico). Según el numeral 3 de la Res. Ex. 1802 (NCh 853), se puede aplicar el método detallado (§4.3) o acreditar el valor R100 del aislante.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })()}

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
                Clasificación automática: <strong>{ppda.wallMass.label}</strong>
                <span className="text-slate-600"> ({ppda.wallMass.reason})</span>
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

        {/* Independent Glaser section selector (Res. Ex. 1802 §1.1 / NCh 1973) */}
        {hasFraming && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="no-print inline-flex flex-wrap items-center gap-1.5">
              {([result.sectionA, result.sectionB] as const).map((sec) => {
                const isSelected = activeSection.key === sec.key;
                const hasIssue =
                  sec.hasInterstitialCondensation ||
                  sec.surface.hasCondensation ||
                  sec.surface.hasMoldRisk;
                const hasSevere =
                  sec.hasInterstitialCondensation || sec.surface.hasCondensation;
                return (
                  <button
                    key={sec.key}
                    type="button"
                    onClick={() => setActiveGlaserKey(sec.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        hasSevere
                          ? isSelected
                            ? 'bg-red-300'
                            : 'bg-red-500'
                          : hasIssue
                          ? isSelected
                            ? 'bg-amber-300'
                            : 'bg-amber-500'
                          : isSelected
                          ? 'bg-emerald-300'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span>
                      Sección {sec.key} · {sec.name}
                    </span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isSelected ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      (Rt {sec.rt.toFixed(2)})
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="text-[10.5px] font-mono text-slate-500 print:text-[8.5px]">
              <span className="hidden print:inline font-semibold text-slate-700">
                Sección {activeSection.key} · {activeSection.name} (Rt {activeSection.rt.toFixed(2)} m²K/W) ·{' '}
              </span>
              Análisis independiente por sección (Res. Ex. 1802 §1.1)
            </div>
          </div>
        )}

        {/* Glaser SVG chart */}
        <GlaserChart
          interfaces={activeSection.interfaces}
          hasCondensation={activeSection.hasInterstitialCondensation}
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
        {(activeSection.layers.length > 0 || result.exemptCladdingLayers.length > 0) && (
          <div className="space-y-1.5 print:space-y-1 print-avoid-break">
            {hasFraming && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-600 px-0.5 print:text-[8.5px]">
                <span>
                  Detalle higrotérmico ·{' '}
                  <strong className="text-slate-800">
                    Sección {activeSection.key} ({activeSection.name})
                  </strong>{' '}
                  — Rt {activeSection.rt.toFixed(2)} m²K/W · Tsi {activeSection.surface.tsiC.toFixed(1)}°C
                </span>
                <span className="font-mono text-slate-500 tabular-nums">
                  Sec. A: Rt {result.sectionA.rt.toFixed(2)} (
                  {result.sectionA.hasInterstitialCondensation
                    ? 'Cond.'
                    : result.sectionA.surface.hasCondensation
                    ? 'Sup.'
                    : result.sectionA.surface.hasMoldRisk
                    ? 'Moho'
                    : 'OK'}
                  ) · Sec. B: Rt {result.sectionB.rt.toFixed(2)} (
                  {result.sectionB.hasInterstitialCondensation
                    ? 'Cond.'
                    : result.sectionB.surface.hasCondensation
                    ? 'Sup.'
                    : result.sectionB.surface.hasMoldRisk
                    ? 'Moho'
                    : 'OK'}
                  )
                </span>
              </div>
            )}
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
                      {activeSection.surface.tsiC.toFixed(1)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">
                      {Math.round(activeSection.surface.psatTsiPa)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums print:px-1 print:py-0.5">
                      {Math.round(result.pviPa)}
                    </td>
                    <td className="px-2.5 py-1.5 text-center font-semibold print:px-1.5 print:py-0.5">
                      {activeSection.surface.hasCondensation ? (
                        <span className="text-red-700">Condensa</span>
                      ) : activeSection.surface.hasMoldRisk ? (
                        <span className="text-amber-700">Moho</span>
                      ) : (
                        <span className="text-emerald-700">OK</span>
                      )}
                    </td>
                  </tr>

                  {activeSection.layers.map((row) => (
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
                        {activeSection.interstitialExempt ? (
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
      <div className="hidden print:flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-t border-slate-300 bg-slate-50 text-[8.5px] text-slate-600 font-mono">
        <span>
          Emplazamiento: <strong className="text-slate-900">{locationInfo.label}</strong>
          {locationInfo.zoneLabel ? ` (${locationInfo.zoneLabel})` : ''} · Ti {result.climate.tiC}°C / HRi{' '}
          {result.climate.hriPct}% · Te {result.climate.teC}°C / HRe {result.climate.hrePct}%
        </span>
        <span>
          Pvi {Math.round(result.pviPa)} Pa · Pve {Math.round(result.pvePa)} Pa · Rsi 0,13 / Rse 0,04 m²K/W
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
              {OGUC_THERMAL_ZONES_2025.map((z) => (
                <option key={z.zone} value={z.zone}>
                  Zona {z.zone} (U≤{z.maxUMuro.toFixed(2)})
                </option>
              ))}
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
              {visibleZones.map((z) => (
                <optgroup key={z} label={`Zona ${z} (U máx. ${OGUC_ZONE_MAP[z].maxUMuro.toFixed(2)})`}>
                  {visibleCities
                    .filter((c) => c.zone === z)
                    .map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.label}
                        {city.particularity ? ` [${city.zoneLabel}]` : ''} — {city.teC.toFixed(1)}°C / {city.hrePct}%
                      </option>
                    ))}
                </optgroup>
              ))}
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

        {/* Official source reference links */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-[11px] text-slate-500">
          <span>
            Interior norma: Ti 19 °C, HRi hasta 75% · Muro: Rsi 0,13 / Rse 0,04 m²K/W · φsicr 100% (moho 80%).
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
