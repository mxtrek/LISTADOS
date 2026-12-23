import { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  MapPin,
  RotateCcw,
  Thermometer,
} from 'lucide-react';
import type { AssemblySpec, HygrothermalClimate } from '../types/assembly';
import { formatSdM, formatVaporMu } from '../data/ditecMaterials';
import {
  CHILE_CLIMATE_CITIES,
  DEFAULT_CLIMATE,
  computeHygrothermalAnalysis,
  resolveClimate,
  type GlaserInterface,
} from '../data/hygrothermal';

interface HygrothermalPanelProps {
  spec: AssemblySpec;
  onClimateChange: (next: HygrothermalClimate) => void;
}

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
    <div className="bg-slate-50 border border-slate-200 rounded p-2.5 overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
        <span className="text-[11px] font-semibold text-slate-700">
          Perfil de presión de vapor — Método de Glaser (NCh 1973)
        </span>
        <div className="flex items-center gap-3 text-[11px] text-slate-600">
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

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[420px] block">
        {/* Horizontal gridlines & Y labels */}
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

        {/* Vertical interface guide lines */}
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

        {/* Psat fill */}
        <path d={psatArea} fill="#1d4ed8" fillOpacity={0.07} />

        {/* Psat curve */}
        <path d={psatPath} fill="none" stroke="#1d4ed8" strokeWidth={2} />

        {/* Pv curve */}
        <path
          d={pvPath}
          fill="none"
          stroke={hasCondensation ? '#dc2626' : '#d97706'}
          strokeWidth={2}
          strokeDasharray="5 3"
        />

        {/* Points & X labels */}
        {interfaces.map((pt, i) => {
          const x = xFor(i);
          const yPsat = yFor(pt.psatPa);
          const yPv = yFor(pt.pvPa);
          const label = i === 0 ? 'Int.' : i === totalIdx ? `Ext.` : `C${i}`;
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

        {/* Axis labels */}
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

export function HygrothermalPanel({ spec, onClimateChange }: HygrothermalPanelProps) {
  const climate = resolveClimate(spec);
  const result = useMemo(
    () => computeHygrothermalAnalysis(spec, climate),
    [spec, climate]
  );

  const selectedCity = CHILE_CLIMATE_CITIES.find((c) => c.id === climate.cityId);
  const isCustomCity = climate.cityId === 'custom' || !selectedCity;
  const isModifiedFromPreset =
    isCustomCity &&
    (climate.tiC !== DEFAULT_CLIMATE.tiC ||
      climate.hriPct !== DEFAULT_CLIMATE.hriPct ||
      climate.teC !== DEFAULT_CLIMATE.teC ||
      climate.hrePct !== DEFAULT_CLIMATE.hrePct);

  const handleCitySelect = (cityId: string) => {
    if (cityId === 'custom') {
      onClimateChange({ ...climate, cityId: 'custom' });
      return;
    }
    const preset = CHILE_CLIMATE_CITIES.find((c) => c.id === cityId);
    if (!preset) return;
    onClimateChange({
      cityId: preset.id,
      tiC: preset.tiC,
      hriPct: preset.hriPct,
      teC: preset.teC,
      hrePct: preset.hrePct,
    });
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

    const matchingCity = CHILE_CLIMATE_CITIES.find(
      (c) =>
        c.tiC === next.tiC &&
        c.hriPct === next.hriPct &&
        c.teC === next.teC &&
        c.hrePct === next.hrePct
    );
    next.cityId = matchingCity ? matchingCity.id : 'custom';
    onClimateChange(next);
  };

  const handleResetClimate = () => {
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

  const interstitialStatus = result.hasInterstitialCondensation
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
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-emerald-700 shrink-0" />
          <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900">
            Higrotermia por cálculo · NCh 853 / NCh 1973
          </h2>
        </div>
        <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
          {selectedCity ? `${selectedCity.label} (${selectedCity.zone})` : 'Condición personalizada'} ·
          Ti {result.climate.tiC}°C / {result.climate.hriPct}% · Te {result.climate.teC}°C / {result.climate.hrePct}%
        </span>
      </div>

      {/* Main body */}
      <div className="p-4 space-y-4">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5">
            <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              Resistencia térmica (Rt)
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {result.rt.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500">m²K/W</span>
            </div>
            <div className="font-mono text-[10px] text-slate-500 mt-0.5">
              Rsi {result.rsi.toFixed(2)} · Rse {result.rse.toFixed(2)}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5">
            <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              Valor U
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {result.u.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-slate-500">W/m²K</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              Transmitancia térmica (1/Rt)
            </div>
          </div>

          <div className={`border rounded-md px-3.5 py-2.5 ${surfaceStatus.bg}`}>
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Cond. superficial</span>
              <SurfaceIcon className={`w-3.5 h-3.5 shrink-0 ${surfaceStatus.color}`} />
            </div>
            <div className={`mt-1 font-display text-lg font-bold leading-tight ${surfaceStatus.color}`}>
              {surfaceStatus.label}
            </div>
            <div className="font-mono text-[10px] text-slate-600 mt-0.5 tabular-nums">
              Tsi {result.surface.tsiC.toFixed(1)}°C · HRsi {result.surface.hrsiPct.toFixed(0)}% · fRsi{' '}
              {result.surface.fRsi.toFixed(2)}
            </div>
            <div className="font-mono text-[10px] text-slate-500 tabular-nums">
              T rocío int. {result.tDewIntC.toFixed(1)}°C
            </div>
          </div>

          <div className={`border rounded-md px-3.5 py-2.5 ${interstitialStatus.bg}`}>
            <div className="flex items-center justify-between gap-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Cond. intersticial</span>
              <InterstitialIcon className={`w-3.5 h-3.5 shrink-0 ${interstitialStatus.color}`} />
            </div>
            <div className={`mt-1 font-display text-lg font-bold leading-tight ${interstitialStatus.color}`}>
              {interstitialStatus.label}
            </div>
            <div className="font-mono text-[10px] text-slate-600 mt-0.5 tabular-nums">
              {result.hasInterstitialCondensation
                ? `${result.condensingInterfaces.length} ${
                    result.condensingInterfaces.length === 1 ? 'interfaz afectada' : 'interfaces afectadas'
                  }`
                : 'Sin planos con Pv > Psat'}
            </div>
            <div className="font-mono text-[10px] text-slate-500 tabular-nums">
              Sd total = {result.sdTotalM !== null ? `${formatSdM(result.sdTotalM)} m` : '—'}
            </div>
          </div>
        </div>

        {/* Glaser SVG chart */}
        <GlaserChart
          interfaces={result.interfaces}
          hasCondensation={result.hasInterstitialCondensation}
        />

        {/* Per-layer calculation table */}
        {result.layers.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-[11px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-2.5 py-1.5 whitespace-nowrap">Capa</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">e (mm)</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">λ / R</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">R (m²K/W)</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">μ [-]</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">Sd (m)</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">T (°C)</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">Psat (Pa)</th>
                  <th className="text-right font-semibold px-2 py-1.5 whitespace-nowrap">Pv (Pa)</th>
                  <th className="text-center font-semibold px-2.5 py-1.5 whitespace-nowrap">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr className="bg-slate-50/50 text-slate-600">
                  <td className="px-2.5 py-1.5 font-medium">Sup. interior (Cara A)</td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">—</td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">Rsi</td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {result.rsi.toFixed(2)}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">—</td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">—</td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {result.surface.tsiC.toFixed(1)}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {Math.round(result.surface.psatTsiPa)}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {Math.round(result.pviPa)}
                  </td>
                  <td className="px-2.5 py-1.5 text-center font-semibold">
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
                    <td className="px-2.5 py-1.5 font-medium text-slate-800">{row.label}</td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700">
                      {row.thicknessMm}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600">
                      {row.lambdaOrR}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700">
                      {row.rValue.toFixed(3)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600">
                      {formatVaporMu(row.vaporMu)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700">
                      {formatSdM(row.sdM)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700">
                      {row.tempOutC.toFixed(1)}
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-700">
                      {Math.round(row.psatOutPa)}
                    </td>
                    <td
                      className={`px-2 py-1.5 text-right font-mono tabular-nums ${
                        row.condensation ? 'font-bold text-red-700' : 'text-slate-700'
                      }`}
                    >
                      {Math.round(row.pvOutPa)}
                    </td>
                    <td className="px-2.5 py-1.5 text-center font-semibold">
                      {row.condensation ? (
                        <span className="text-red-700">Condensa</span>
                      ) : (
                        <span className="text-emerald-700">OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom section: City and climate inputs */}
      <div className="px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
              Ciudad y condiciones higrotérmicas de cálculo
            </h3>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Droplets className="w-3 h-3 text-blue-600" />
              Pvi {Math.round(result.pviPa)} Pa · Pve {Math.round(result.pvePa)} Pa
            </span>
            {(isModifiedFromPreset || (selectedCity && selectedCity.id !== DEFAULT_CLIMATE.cityId)) && (
              <button
                type="button"
                onClick={handleResetClimate}
                title="Restablecer a Santiago (valores por defecto)"
                className="inline-flex items-center gap-1 px-2 py-0.5 font-sans text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Restablecer
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-end">
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="hygro-city"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              Ciudad
            </label>
            <select
              id="hygro-city"
              value={selectedCity ? selectedCity.id : 'custom'}
              onChange={(e) => handleCitySelect(e.target.value)}
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {CHILE_CLIMATE_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.label} ({city.zone})
                </option>
              ))}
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
              step="0.5"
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
      </div>
    </div>
  );
}
