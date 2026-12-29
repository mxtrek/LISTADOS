import { LOGO_PATH } from '../data/catalogOptions';
import type { FireBuildingType } from '../data/ogucFireTables';
import {
  HOUSING_ACOUSTIC_CASES,
  getAcousticRuleForDestino,
  type HousingAcousticCase,
} from '../data/ogucAcousticRules';
import type { EvaluatedThermalRequirements } from '../data/ogucThermalRules';

export interface PrintableFireElement {
  col: number;
  name: string;
  baseMinutes: number | null;
  effectiveMinutes: number | null;
  isReduced: boolean;
  note: string | null;
}

interface RequirementsPrintSheetProps {
  sheetTitle: string;
  projectNote?: string;
  destinoName: string;
  destinoTableLabel: string;
  parameterSummary: string;
  floors: number;
  buildingType: FireBuildingType;
  isArt435N14Active: boolean;
  fireElements: PrintableFireElement[];
  destinoId: string;
  housingCase: HousingAcousticCase;
  thermal: EvaluatedThermalRequirements;
  isPreviewMode: boolean;
}

const fmtDec = (val: number | null) =>
  val === null ? '—' : val.toFixed(2).replace('.', ',');

export function RequirementsPrintSheet({
  sheetTitle,
  projectNote,
  destinoName,
  destinoTableLabel,
  parameterSummary,
  floors,
  buildingType,
  isArt435N14Active,
  fireElements,
  destinoId,
  housingCase,
  thermal,
  isPreviewMode,
}: RequirementsPrintSheetProps) {
  const acousticRule = getAcousticRuleForDestino(destinoId);
  const activeHousing =
    HOUSING_ACOUSTIC_CASES.find((c) => c.id === housingCase) ?? HOUSING_ACOUSTIC_CASES[0];

  const todayLabel = new Date().toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div
      className={
        isPreviewMode
          ? 'bg-white border border-slate-300 shadow-lg rounded-md p-6 max-w-[820px] mx-auto space-y-4 print:max-w-none print:border-0 print:shadow-none print:rounded-none print:p-0 print:space-y-3'
          : 'hidden print:block print:space-y-3 bg-white text-slate-900'
      }
    >
      {/* Executive Header */}
      <div className="flex items-center justify-between gap-4 pb-2.5 border-b-2 border-slate-900 print-avoid-break">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={LOGO_PATH}
            alt="MAS — Max Ampuero Simpson"
            className="w-11 h-11 object-contain shrink-0"
          />
          <div className="min-w-0">
            <div className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Ficha normativa · Requisitos OGUC
            </div>
            <h1 className="font-display text-xl font-bold uppercase tracking-wide text-slate-900 leading-tight">
              {sheetTitle}
            </h1>
            {projectNote && (
              <div className="text-[9.5px] text-slate-600 mt-0.5 leading-snug">
                {projectNote}
              </div>
            )}
          </div>
        </div>
        <div className="text-right shrink-0 font-mono text-[9px] text-slate-600 leading-snug">
          <div className="font-bold text-slate-900">
            Tipo {buildingType.toUpperCase()} · Zona {thermal.city.zoneLabel}
            {thermal.isPpdaAysenActive ? ' (PPDA)' : ''}
          </div>
          <div>{thermal.city.label}</div>
          <div>{todayLabel}</div>
        </div>
      </div>

      {/* General Project Parameters Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 border border-slate-300 rounded p-2.5 text-[10px] print-avoid-break">
        <div>
          <div className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
            Destino
          </div>
          <div className="font-bold text-slate-900 leading-snug">{destinoName}</div>
        </div>
        <div>
          <div className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
            Ciudad / Comuna
          </div>
          <div className="font-bold text-slate-900 leading-snug">
            {thermal.city.label} (Zona {thermal.city.zoneLabel})
          </div>
        </div>
        <div>
          <div className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
            Pisos · Parámetro
          </div>
          <div className="font-bold text-slate-900 leading-snug">
            {floors} {floors === 1 ? 'piso' : 'pisos'} · {parameterSummary}
          </div>
        </div>
        <div>
          <div className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
            {destinoId === 't1_habitacional' ? 'Condición vivienda' : 'Tabla aplicada'}
          </div>
          <div className="font-bold text-slate-900 leading-snug">
            {destinoId === 't1_habitacional' ? activeHousing.label : destinoTableLabel}
          </div>
        </div>
      </div>

      {/* 1. Fire Requirements */}
      <div className="border border-slate-300 rounded overflow-hidden print-avoid-break">
        <div className="px-3 py-1.5 bg-amber-50 border-b border-slate-300 flex items-center justify-between gap-2">
          <div className="font-display text-xs font-bold uppercase tracking-wide text-slate-900">
            1. Requerimientos de seguridad contra incendio (OGUC Art. 4.3.3 y 4.3.4)
          </div>
          <div className="font-mono text-[10px] font-bold text-amber-950">
            Clasificación: Tipo {buildingType}
            {isArt435N14Active ? ' · Art. 4.3.5 N° 14 activo' : ''}
          </div>
        </div>

        {isArt435N14Active && (
          <div className="px-3 py-1.5 bg-amber-50/50 border-b border-slate-200 text-[9.5px] text-amber-950">
            <strong>Art. 4.3.5 N° 14:</strong> Vivienda de hasta 2 pisos y ≤ 140 m² — elementos y componentes soportantes rebajados a <strong>F-15</strong> (muro de adosamiento o divisorio mantiene <strong>F-60</strong> según columna (4)).
          </div>
        )}

        <table className="w-full text-[10px] border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[8.5px] uppercase text-slate-600">
              <th className="py-1 px-2.5 text-left font-bold">Col.</th>
              <th className="py-1 px-2 text-left font-bold">Elemento constructivo (Art. 4.3.3)</th>
              <th className="py-1 px-2.5 text-right font-bold">Exigencia F</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {fireElements.map((el) => (
              <tr key={el.col}>
                <td className="py-1 px-2.5 font-mono text-slate-500 whitespace-nowrap">
                  ({el.col})
                </td>
                <td className="py-1 px-2 text-slate-900">
                  <span className="font-medium">{el.name}</span>
                  {el.note && (
                    <span className="text-[8.5px] text-slate-500 ml-1.5">— {el.note}</span>
                  )}
                </td>
                <td className="py-1 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {el.effectiveMinutes !== null ? (
                    <>
                      {el.isReduced && el.baseMinutes !== null && (
                        <span className="text-slate-400 line-through mr-1">
                          F-{el.baseMinutes}
                        </span>
                      )}
                      <span className="text-slate-900">F-{el.effectiveMinutes}</span>
                    </>
                  ) : (
                    <span className="text-slate-400 font-normal">— Sin req.</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 2. Acoustic Requirements */}
      <div className="border border-slate-300 rounded overflow-hidden print-avoid-break">
        <div className="px-3 py-1.5 bg-blue-50 border-b border-slate-300 flex items-center justify-between gap-2">
          <div className="font-display text-xs font-bold uppercase tracking-wide text-slate-900">
            2. Requerimientos acústicos (OGUC Art. 4.1.6)
          </div>
          <div className="font-mono text-[10px] font-bold text-blue-950">
            {acousticRule.appliesArt416 && activeHousing.applies416
              ? 'Mín. aéreo 45 dB(A) · Impacto ≤ 75 dB'
              : 'Sin exigencia Art. 4.1.6'}
          </div>
        </div>
        <div className="p-2.5 text-[10px] space-y-1.5">
          {acousticRule.appliesArt416 && activeHousing.applies416 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="border border-slate-200 rounded p-2">
                  <div className="font-semibold text-slate-900">
                    (1) Elementos horizontales o inclinados (pisos y rampas)
                  </div>
                  <div className="font-mono text-[9.5px] font-bold text-blue-900 mt-0.5">
                    Reducción aérea ≥ 45 dB(A) · Impacto normalizado ≤ 75 dB
                  </div>
                </div>
                <div className="border border-slate-200 rounded p-2">
                  <div className="font-semibold text-slate-900">
                    (2) Elementos verticales o inclinados (muros divisorios / medianeros)
                  </div>
                  <div className="font-mono text-[9.5px] font-bold text-blue-900 mt-0.5">
                    Reducción aérea ≥ 45 dB(A)
                  </div>
                </div>
              </div>
              <div className="text-[9px] text-slate-600 leading-snug">
                <strong>(3) Uniones y encuentros</strong> entre distinta materialidad deben mantener las exigencias (1) y (2).{' '}
                <strong>Exenciones (inciso final):</strong> Ventanas, puertas y techumbre no habitable están exentas (en techumbre habitable aplica solo a muros medianeros/divisorios entre unidades).
              </div>
            </>
          ) : (
            <div className="text-slate-700 leading-snug">
              {acousticRule.appliesArt416
                ? 'Vivienda aislada: sin unidades de vivienda adosadas/superpuestas ni recintos no habitables contiguos, no aplican los mínimos de 45 dB(A) y 75 dB del Art. 4.1.6.'
                : 'El Art. 4.1.6 aplica exclusivamente a elementos que separen o dividan unidades de vivienda (edificio colectivo, edificaciones continuas o pareadas, o contiguas a recintos no habitables).'}
            </div>
          )}
        </div>
      </div>

      {/* 3. Thermal Requirements */}
      <div className="border border-slate-300 rounded overflow-hidden print-avoid-break">
        <div
          className={`px-3 py-1.5 border-b border-slate-300 flex items-center justify-between gap-2 ${
            thermal.isPpdaAysenActive ? 'bg-amber-50' : 'bg-emerald-50'
          }`}
        >
          <div className="font-display text-xs font-bold uppercase tracking-wide text-slate-900">
            3. Requerimientos térmicos (
            {thermal.isPpdaAysenActive
              ? 'PPDA Puerto Aysén · Art. 18, Tablas N° 11 y 12'
              : 'OGUC Art. 4.1.10 · D.S. N° 15'}
            )
          </div>
          <div className="font-mono text-[10px] font-bold text-slate-900">
            {thermal.city.label} · Zona {thermal.city.zoneLabel}
          </div>
        </div>

        {!thermal.mapping.appliesArt4110 ? (
          <div className="p-2.5 text-[10px] text-slate-700 leading-snug">
            <strong>Destino exento de exigencias obligatorias del Art. 4.1.10 OGUC.</strong>{' '}
            {thermal.mapping.scopeNote}
          </div>
        ) : (
          <div className="p-2.5 space-y-2">
            <table className="w-full text-[10px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[8.5px] uppercase text-slate-600">
                  <th className="py-1 px-2 text-left font-bold">Complejo constructivo</th>
                  <th className="py-1 px-2 text-right font-bold">U máx [W/(m²K)]</th>
                  <th className="py-1 px-2 text-right font-bold">Rt mín [(m²K)/W]</th>
                  <th className="py-1 px-2 text-right font-bold">R100 mín (NCh 2251)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {thermal.complexes.map((item) => (
                  <tr key={item.id}>
                    <td className="py-1 px-2 text-slate-900">
                      <span className="font-medium">{item.label}</span>
                      {item.sublabel && (
                        <span className="text-[8.5px] text-slate-500 ml-1">({item.sublabel})</span>
                      )}
                    </td>
                    <td className="py-1 px-2 text-right font-mono font-bold text-slate-900">
                      {fmtDec(item.uMax)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono text-slate-700">
                      {fmtDec(item.rtMin)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono font-bold text-slate-900">
                      {item.r100Min !== null ? item.r100Min : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Windows */}
            <div className="border-t border-slate-200 pt-2 space-y-1">
              <div className="text-[9.5px] font-bold text-slate-800">
                Complejo de ventanas (
                {thermal.windowMode === 'ppda_tabla13'
                  ? 'PPDA Tabla N° 11 y Tabla N° 13'
                  : thermal.windowMode === 'oguc_tabla3'
                  ? 'Art. 4.1.10 Tabla 3'
                  : 'Art. 4.1.10 Tabla 12'}
                )
              </div>
              {thermal.windowMode === 'oguc_tabla12' &&
              thermal.windowFixedU !== undefined &&
              thermal.windowFixedRt !== undefined ? (
                <div className="text-[9.5px] font-mono text-slate-800">
                  U máx ≤ <strong>{fmtDec(thermal.windowFixedU)} W/(m²K)</strong> · Rt mín ≥{' '}
                  <strong>{fmtDec(thermal.windowFixedRt)} m²K/W</strong>
                  {thermal.windowRoofMaxU !== null && thermal.windowRoofMaxU !== undefined
                    ? ` · Ventanas en techumbre (≤ 60°): U ≤ ${fmtDec(thermal.windowRoofMaxU)} W/(m²K)`
                    : ''}
                </div>
              ) : thermal.windowColumns && thermal.windowPercentages ? (
                <div className="space-y-1">
                  {thermal.windowFixedU !== undefined && (
                    <div className="text-[9px] font-mono text-amber-950 font-semibold">
                      Transmitancia máxima de ventana: U ≤ {fmtDec(thermal.windowFixedU)} W/(m²K)
                    </div>
                  )}
                  <table className="w-full text-[9px] border-collapse font-mono">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600">
                        <th className="py-0.5 text-left font-sans">Orientación</th>
                        {thermal.windowColumns.map((col) => (
                          <th key={col} className="py-0.5 text-right">
                            U {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-0.5 font-sans">Norte</td>
                        {thermal.windowPercentages.norte.map((v, i) => (
                          <td key={i} className="py-0.5 text-right">
                            {v}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-0.5 font-sans">Oriente - Poniente</td>
                        {thermal.windowPercentages.op.map((v, i) => (
                          <td key={i} className="py-0.5 text-right">
                            {v}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-0.5 font-sans">Sur</td>
                        {thermal.windowPercentages.sur.map((v, i) => (
                          <td key={i} className="py-0.5 text-right">
                            {v}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-0.5 font-sans">OGT</td>
                        {thermal.windowPercentages.ogt.map((v, i) => (
                          <td key={i} className="py-0.5 text-right">
                            {v}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>

            {/* Complementary requirements */}
            <div className="border-t border-slate-200 pt-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 text-[9px] text-slate-700">
              <div>
                <strong>Condensación:</strong> {thermal.condensationLabel}
              </div>
              <div>
                <strong>Infiltración aire:</strong> {thermal.infiltrationLabel}
              </div>
              <div>
                <strong>Permeabilidad P/V:</strong> {thermal.permeabilityLabel}
              </div>
              <div>
                <strong>Ventilación:</strong> {thermal.ventilationLabel}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Executive Footer */}
      <div className="flex items-end justify-between gap-4 pt-2 border-t-2 border-slate-900 print-sheet-footer">
        <div className="leading-snug">
          <div className="font-display text-sm font-bold tracking-wide text-slate-900">
            MAX AMPUERO SIMPSON
          </div>
          <div className="text-[9.5px] font-semibold text-slate-700">
            ARQUITECTO · ASESOR SUSTENTABLE
          </div>
          <div className="font-mono text-[8.5px] text-slate-500 mt-0.5">
            CES | CVS | CEV | MINERGIE | ENV SP
          </div>
        </div>
        <div className="text-right leading-snug text-[9px] text-slate-600">
          <div className="font-medium text-blue-800">mampuero@runbox.com</div>
          <div className="font-mono text-[8px] text-slate-500">
            OGUC · Fuego · Acústica · Térmica
          </div>
        </div>
      </div>
    </div>
  );
}
