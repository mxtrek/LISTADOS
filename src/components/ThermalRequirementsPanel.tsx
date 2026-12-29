import { ExternalLink, ShieldAlert } from 'lucide-react';
import {
  OGUC_THERMAL_PDF_PATH,
  PPDA_AYSEN_PDF_PATH,
  type EvaluatedThermalRequirements,
} from '../data/ogucThermalRules';

interface ThermalRequirementsPanelProps {
  thermal: EvaluatedThermalRequirements;
  destinoName: string;
}

const fmtDec = (val: number | null) =>
  val === null ? '—' : val.toFixed(2).replace('.', ',');

export function ThermalRequirementsPanel({
  thermal,
  destinoName,
}: ThermalRequirementsPanelProps) {
  const { city, mapping, isPpdaAysenActive } = thermal;

  if (!mapping.appliesArt4110) {
    return (
      <div className="space-y-3.5">
        <div className="border border-slate-200 bg-slate-50 rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Art. 4.1.10 OGUC · D.S. N° 15
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                {city.label} · {destinoName}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-md bg-slate-800 text-white font-mono text-center shrink-0">
              <div className="text-[9px] uppercase opacity-80 leading-none">Zona</div>
              <div className="text-sm font-black leading-tight">{city.zoneLabel}</div>
            </div>
          </div>
          <p className="text-[11px] text-slate-600 mt-2 leading-snug">
            <strong>Destino exento de exigencia térmica obligatoria OGUC.</strong>{' '}
            {mapping.scopeNote}
          </p>
        </div>

        <div className="border border-slate-200 bg-white rounded-lg p-3 text-[11px] text-slate-600 space-y-1">
          <div className="font-semibold text-slate-800">
            Referencia climática de la comuna (Res. Ex. 1802)
          </div>
          <div className="flex items-center justify-between font-mono tabular-nums">
            <span>Zona térmica NCh 1079:</span>
            <span className="font-semibold text-slate-900">Zona {city.zoneLabel}</span>
          </div>
          <div className="flex items-center justify-between font-mono tabular-nums">
            <span>Exterior mes crítico:</span>
            <span className="font-semibold text-slate-900">
              {city.teC.toFixed(1).replace('.', ',')} °C / {city.hrePct}% HR
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Summary card */}
      <div
        className={`border rounded-lg p-3.5 ${
          isPpdaAysenActive
            ? 'border-amber-300 bg-amber-50/75'
            : 'border-emerald-200 bg-emerald-50/70'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div
              className={`text-[10px] font-semibold uppercase tracking-wider ${
                isPpdaAysenActive ? 'text-amber-800' : 'text-emerald-800'
              }`}
            >
              {isPpdaAysenActive
                ? 'PPDA Puerto Aysén · Art. 18 (Tablas N° 11 y 12)'
                : 'Reglamentación Térmica · Art. 4.1.10 OGUC'}
            </div>
            <div
              className={`text-xs font-bold mt-0.5 ${
                isPpdaAysenActive ? 'text-amber-950' : 'text-emerald-950'
              }`}
            >
              {city.label} · {destinoName}
            </div>
            <div className="text-[10.5px] text-slate-700 mt-0.5 leading-snug">
              {isPpdaAysenActive
                ? 'Aplica estándar PDA para viviendas nuevas (Art. 4.1.10 inc. 2° OGUC).'
                : mapping.numeralLabel}
            </div>
          </div>

          <div
            className={`px-2.5 py-1.5 rounded-md text-white font-mono text-center shrink-0 ${
              isPpdaAysenActive ? 'bg-amber-700' : 'bg-emerald-700'
            }`}
          >
            <div className="text-[9px] uppercase opacity-85 leading-none">
              {isPpdaAysenActive ? 'PPDA' : 'Zona'}
            </div>
            <div className="text-sm font-black leading-tight">
              {isPpdaAysenActive ? 'Aysén' : city.zoneLabel}
            </div>
          </div>
        </div>

        {isPpdaAysenActive && (
          <div className="mt-2.5 flex items-start gap-2 bg-white/85 border border-amber-300 rounded px-2.5 py-1.5 text-[10.5px] text-amber-950 leading-snug">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              En <strong>Puerto Aysén (Zona {city.zoneLabel})</strong> prevalece la tabla del{' '}
              <strong>PPDA Art. 18</strong> sobre OGUC Zona I: diferencia <strong>muro pesado</strong>{' '}
              (U ≤ 0,35 / R100 ≥ 286) y <strong>muro liviano</strong> (U ≤ 0,25 / R100 ≥ 400), y exige
              techo U ≤ 0,20 / R100 ≥ 500.
            </span>
          </div>
        )}

        {!isPpdaAysenActive && thermal.isAysenCity && (
          <div className="mt-2 text-[10.5px] text-emerald-900 bg-white/80 border border-emerald-200 rounded px-2.5 py-1.5 leading-snug">
            El PPDA Puerto Aysén (Art. 18) rige para <strong>viviendas</strong>; para{' '}
            <strong>{destinoName}</strong> aplica OGUC Art. 4.1.10 Zona {city.zoneLabel}.
          </div>
        )}
      </div>

      {/* Main Envelope Table: U máx, Rt mín y R100 mín por complejo constructivo */}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
              Complejos constructivos (U, Rt y R100)
            </h4>
            <p className="text-[10px] text-slate-500">
              U máx. [W/(m²K)] · Rt mín. [(m²K)/W] · R100 mín. aislante (NCh 2251)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-1.5 pl-3.5 pr-2 text-left font-bold">Complejo</th>
                <th className="py-1.5 px-2 text-right font-bold whitespace-nowrap">U máx</th>
                <th className="py-1.5 px-2 text-right font-bold whitespace-nowrap">Rt mín</th>
                <th className="py-1.5 pl-2 pr-3.5 text-right font-bold whitespace-nowrap">
                  R100 mín
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {thermal.complexes.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 pl-3.5 pr-2 align-top">
                    <div className="text-xs font-medium text-slate-900 leading-snug">
                      {item.label}
                    </div>
                    {item.sublabel && (
                      <div className="text-[10px] text-slate-500 leading-snug">
                        {item.sublabel}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-2 text-right align-middle font-mono tabular-nums whitespace-nowrap">
                    {item.uMax !== null ? (
                      <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-100/90 text-emerald-950 border border-emerald-200 font-bold text-[11px]">
                        {fmtDec(item.uMax)}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">—</span>
                    )}
                  </td>
                  <td className="py-2 px-2 text-right align-middle font-mono tabular-nums text-[11px] text-slate-700 whitespace-nowrap">
                    {fmtDec(item.rtMin)}
                  </td>
                  <td className="py-2 pl-2 pr-3.5 text-right align-middle font-mono tabular-nums whitespace-nowrap">
                    {item.r100Min !== null ? (
                      <span className="inline-block px-1.5 py-0.5 rounded bg-slate-900 text-white font-bold text-[11px]">
                        {item.r100Min}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complejo de ventanas */}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
            Complejo de ventanas
          </h4>
          <span className="text-[10px] font-mono text-slate-500 shrink-0">
            {thermal.windowMode === 'ppda_tabla13'
              ? 'PPDA Tabla 11 y 13'
              : thermal.windowMode === 'oguc_tabla3'
              ? 'Art. 4.1.10 Tabla 3'
              : 'Art. 4.1.10 Tabla 12'}
          </span>
        </div>

        <div className="p-3 space-y-2">
          {thermal.windowMode === 'oguc_tabla12' &&
          thermal.windowFixedU !== undefined &&
          thermal.windowFixedRt !== undefined ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] text-slate-700">
                Exigencia directa por zona térmica (sin restricción de % por orientación):
              </div>
              <div className="flex items-center gap-1.5 font-mono tabular-nums">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 border border-emerald-200 text-[11px] font-bold">
                  U ≤ {fmtDec(thermal.windowFixedU)} W/(m²K)
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-semibold">
                  Rt ≥ {fmtDec(thermal.windowFixedRt)} m²K/W
                </span>
              </div>
            </div>
          ) : thermal.windowColumns && thermal.windowPercentages ? (
            <>
              {thermal.windowFixedU !== undefined && (
                <div className="flex items-center justify-between gap-2 text-[11px] bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                  <span className="text-amber-950 font-medium">
                    Transmitancia máx. ventana (PPDA Tabla 11):
                  </span>
                  <span className="font-mono font-bold text-amber-950">
                    U ≤ {fmtDec(thermal.windowFixedU)} W/(m²K)
                  </span>
                </div>
              )}
              <div className="text-[10.5px] text-slate-600">
                % máx. superficie vidriada según orientación y valor U de ventana (alt. Upvm{' '}
                {thermal.windowMode === 'ppda_tabla13' ? 'Tabla N° 15' : 'Tabla 5'}):
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-[10px]">
                      <th className="py-1 pr-2 text-left font-sans font-semibold">Orient.</th>
                      {thermal.windowColumns.map((col) => (
                        <th key={col} className="py-1 px-1 text-right font-semibold">
                          U {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    <tr>
                      <td className="py-1 pr-2 font-sans font-medium">Norte</td>
                      {thermal.windowPercentages.norte.map((v, i) => (
                        <td key={i} className="py-1 px-1 text-right">
                          {v}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-1 pr-2 font-sans font-medium">O - P</td>
                      {thermal.windowPercentages.op.map((v, i) => (
                        <td key={i} className="py-1 px-1 text-right">
                          {v}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-1 pr-2 font-sans font-medium">Sur</td>
                      {thermal.windowPercentages.sur.map((v, i) => (
                        <td key={i} className="py-1 px-1 text-right">
                          {v}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-1 pr-2 font-sans font-medium">OGT</td>
                      {thermal.windowPercentages.ogt.map((v, i) => (
                        <td key={i} className="py-1 px-1 text-right">
                          {v}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {thermal.windowRoofMaxU !== null && thermal.windowRoofMaxU !== undefined && (
            <div className="text-[10.5px] text-slate-500 pt-1 border-t border-slate-100">
              Ventanas en techumbre (inclinación ≤ 60°):{' '}
              <strong className="font-mono text-slate-700">
                U ≤ {fmtDec(thermal.windowRoofMaxU)} W/(m²K)
              </strong>
              .
            </div>
          )}
        </div>
      </div>

      {/* Exigencias complementarias (Condensación, Infiltración, Permeabilidad, Ventilación) */}
      <div className="border border-slate-200 bg-slate-50/70 rounded-lg p-3 space-y-1.5 text-[11px]">
        <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-700">
          Otros requisitos de envolvente
        </div>
        <div className="space-y-1 text-slate-700">
          <div className="flex items-start justify-between gap-2">
            <span className="text-slate-500 shrink-0">Condensación:</span>
            <span className="text-right font-medium text-slate-900">
              {thermal.condensationLabel}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2">
            <span className="text-slate-500 shrink-0">Infiltración aire:</span>
            <span className="text-right font-mono text-[10.5px] font-semibold text-slate-900">
              {thermal.infiltrationLabel}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2">
            <span className="text-slate-500 shrink-0">Permeabilidad P/V:</span>
            <span className="text-right font-mono text-[10.5px] font-semibold text-slate-900">
              {thermal.permeabilityLabel}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2">
            <span className="text-slate-500 shrink-0">Ventilación:</span>
            <span className="text-right font-medium text-slate-900">
              {thermal.ventilationLabel}
            </span>
          </div>
        </div>

        {/* Direct PDF references */}
        <div className="pt-2 mt-1 border-t border-slate-200/80 flex flex-wrap items-center gap-x-3 gap-y-1">
          <a
            href={thermal.sourcePdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10.5px] font-medium text-blue-700 hover:underline"
          >
            Ver {thermal.sourcePdfLabel} (PDF)
            <ExternalLink className="w-3 h-3" />
          </a>
          {isPpdaAysenActive && (
            <a
              href={`${OGUC_THERMAL_PDF_PATH}#page=4`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-slate-600 hover:text-blue-700 hover:underline"
            >
              OGUC Art. 4.1.10 (PDF)
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {!isPpdaAysenActive && thermal.isAysenCity && (
            <a
              href={`${PPDA_AYSEN_PDF_PATH}#page=3`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-slate-600 hover:text-blue-700 hover:underline"
            >
              PPDA Aysén Art. 18 (PDF)
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
