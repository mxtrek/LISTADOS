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

const fmtDec = (val: number | null | undefined) =>
  val === null || val === undefined ? '—' : val.toFixed(2).replace('.', ',');

function parsePercentValue(raw: string): number {
  const cleaned = raw.replace('%', '').replace(',', '.').trim();
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : 0;
}

function getFireInk(minutes: number | null, isReduced: boolean): string {
  if (minutes === null) return '#cbd5e1';
  if (isReduced) return '#047857';
  if (minutes >= 150) return '#991b1b';
  if (minutes >= 90) return '#b45309';
  if (minutes >= 60) return '#d97706';
  return '#475569';
}

function getTypeStampClasses(buildingType: FireBuildingType): {
  bg: string;
  border: string;
  text: string;
  sub: string;
} {
  switch (buildingType) {
    case 'a':
      return {
        bg: 'bg-red-50',
        border: 'border-red-300',
        text: 'text-red-900',
        sub: 'text-red-700',
      };
    case 'b':
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-300',
        text: 'text-orange-950',
        sub: 'text-orange-700',
      };
    case 'c':
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-300',
        text: 'text-amber-950',
        sub: 'text-amber-700',
      };
    case 'd':
    default:
      return {
        bg: 'bg-yellow-50/90',
        border: 'border-amber-300',
        text: 'text-amber-950',
        sub: 'text-amber-800',
      };
  }
}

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
  const acousticApplies = acousticRule.appliesArt416 && activeHousing.applies416;
  const typeStamp = getTypeStampClasses(buildingType);

  const todayLabel = new Date().toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const fireColLeft = fireElements.slice(0, 5);
  const fireColRight = fireElements.slice(5);
  const typeLevels: FireBuildingType[] = ['d', 'c', 'b', 'a'];

  return (
    <div
      className={
        isPreviewMode
          ? 'bg-white border border-slate-300 shadow-lg rounded-md p-6 max-w-[840px] mx-auto space-y-5 print:max-w-none print:border-0 print:shadow-none print:rounded-none print:p-0 print:space-y-4'
          : 'hidden print:block print:space-y-4 bg-white text-slate-900'
      }
    >
      {/* Architectural Masthead */}
      <div className="pb-3 border-b-2 border-slate-900 print-avoid-break">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={LOGO_PATH}
              alt="MAS — Max Ampuero Simpson"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Ficha normativa de proyecto · OGUC · {todayLabel}
              </div>
              <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900 leading-none mt-0.5">
                {sheetTitle}
              </h1>
              {projectNote && (
                <div className="text-[10px] text-slate-600 mt-1 leading-snug">
                  {projectNote}
                </div>
              )}
            </div>
          </div>

          {/* 3-Discipline Executive Stamps */}
          <div className="flex items-stretch gap-1.5 shrink-0">
            <div
              className={`px-2.5 py-1.5 rounded border text-center min-w-[64px] ${typeStamp.bg} ${typeStamp.border}`}
            >
              <div className={`text-[7.5px] font-bold uppercase tracking-wider ${typeStamp.sub}`}>
                Fuego
              </div>
              <div className={`font-display text-lg font-bold leading-none mt-0.5 ${typeStamp.text}`}>
                TIPO {buildingType.toUpperCase()}
              </div>
            </div>

            <div
              className={`px-2.5 py-1.5 rounded border text-center min-w-[74px] ${
                acousticApplies
                  ? 'bg-blue-50 border-blue-300 text-blue-950'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <div className="text-[7.5px] font-bold uppercase tracking-wider opacity-75">
                Acústica
              </div>
              <div className="font-mono text-xs font-bold leading-tight mt-0.5 tabular-nums">
                {acousticApplies ? '45 dB(A)' : 'Exento'}
              </div>
              {acousticApplies && (
                <div className="font-mono text-[7.5px] opacity-80 leading-none mt-0.5">
                  Imp. ≤75 dB
                </div>
              )}
            </div>

            <div
              className={`px-2.5 py-1.5 rounded border text-center min-w-[72px] ${
                !thermal.mapping.appliesArt4110
                  ? 'bg-slate-50 border-slate-200 text-slate-500'
                  : thermal.isPpdaAysenActive
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-950'
              }`}
            >
              <div className="text-[7.5px] font-bold uppercase tracking-wider opacity-75">
                Térmica
              </div>
              <div className="font-display text-lg font-bold leading-none mt-0.5">
                {thermal.mapping.appliesArt4110 ? `ZONA ${thermal.city.zoneLabel}` : 'EXENTO'}
              </div>
              {thermal.isPpdaAysenActive && (
                <div className="font-mono text-[7px] font-bold uppercase tracking-wider text-amber-800 leading-none mt-0.5">
                  PPDA Aysén
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Unboxed Architectural Metadata Strip */}
        <div className="mt-3 pt-2.5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-3 text-[10px]">
          <div>
            <div className="text-[8px] font-mono uppercase tracking-wider text-slate-500">
              Destino edificación
            </div>
            <div className="font-semibold text-slate-900 leading-snug mt-0.5">{destinoName}</div>
          </div>
          <div className="sm:border-l print:border-l border-slate-200 sm:pl-3 print:pl-3">
            <div className="text-[8px] font-mono uppercase tracking-wider text-slate-500">
              Emplazamiento
            </div>
            <div className="font-semibold text-slate-900 leading-snug mt-0.5">
              {thermal.city.label} · Zona {thermal.city.zoneLabel}
            </div>
          </div>
          <div className="sm:border-l print:border-l border-slate-200 sm:pl-3 print:pl-3">
            <div className="text-[8px] font-mono uppercase tracking-wider text-slate-500">
              Altura y parámetro
            </div>
            <div className="font-semibold text-slate-900 leading-snug mt-0.5 tabular-nums">
              {floors} {floors === 1 ? 'piso' : 'pisos'} · {parameterSummary}
            </div>
          </div>
          <div className="sm:border-l print:border-l border-slate-200 sm:pl-3 print:pl-3">
            <div className="text-[8px] font-mono uppercase tracking-wider text-slate-500">
              {destinoId === 't1_habitacional' ? 'Condición vivienda' : 'Tabla aplicada'}
            </div>
            <div className="font-semibold text-slate-900 leading-snug mt-0.5">
              {destinoId === 't1_habitacional' ? activeHousing.label : destinoTableLabel}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 01: FIRE REQUIREMENTS */}
      <section className="print-avoid-break space-y-2.5">
        <div className="flex items-end justify-between gap-3 pb-1.5 border-b border-slate-300">
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-slate-900 leading-none">
              01. Seguridad contra incendio
            </h2>
            <div className="text-[9px] text-slate-500 mt-0.5">
              Resistencia al fuego requerida por elemento constructivo · OGUC Art. 4.3.3 y 4.3.4 ({destinoTableLabel})
            </div>
          </div>

          {/* Minimalist 4-step Typology Scale */}
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 mr-1">
              Tipo
            </span>
            {typeLevels.map((lvl) => {
              const active = lvl === buildingType;
              return (
                <div
                  key={lvl}
                  className={`w-6 h-5 rounded-sm flex items-center justify-center font-mono text-[10px] font-bold border ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  {lvl.toUpperCase()}
                </div>
              );
            })}
          </div>
        </div>

        {isArt435N14Active && (
          <div className="px-3 py-2 rounded-sm bg-amber-50/80 border border-amber-200 text-[9.5px] text-amber-950 leading-snug">
            <strong>Art. 4.3.5 N° 14 aplicado:</strong> Vivienda de hasta 2 pisos y ≤ 140 m² — elementos y componentes soportantes rebajados a <strong>F-15</strong> (muro de adosamiento o divisorio mantiene <strong>F-60</strong> según columna 4).
          </div>
        )}

        {/* 2-Column Editorial Specification List with Restrained Proportional Scale */}
        <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-6 gap-y-2">
          {[fireColLeft, fireColRight].map((group, gIdx) => (
            <div key={gIdx} className="divide-y divide-slate-200/80">
              {group.map((el) => {
                const effMin = el.effectiveMinutes ?? 0;
                const baseMin = el.baseMinutes ?? 0;
                const effW = Math.round((effMin / 180) * 160);
                const baseW = Math.round((baseMin / 180) * 160);
                const barFill = getFireInk(el.effectiveMinutes, el.isReduced);

                return (
                  <div key={el.col} className="py-1.5 first:pt-0.5 last:pb-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-[9.5px] text-slate-900 leading-snug min-w-0">
                        <span className="font-mono text-[8.5px] font-semibold text-slate-400 mr-1.5">
                          ({el.col})
                        </span>
                        <span className="font-medium">{el.name}</span>
                      </div>
                      <div className="font-mono text-[10.5px] font-bold whitespace-nowrap shrink-0 tabular-nums">
                        {el.effectiveMinutes !== null ? (
                          <>
                            {el.isReduced && el.baseMinutes !== null && (
                              <span className="text-slate-400 line-through font-normal mr-1.5 text-[9px]">
                                F-{el.baseMinutes}
                              </span>
                            )}
                            <span className={el.isReduced ? 'text-emerald-800' : 'text-slate-900'}>
                              F-{el.effectiveMinutes}
                            </span>
                          </>
                        ) : (
                          <span className="text-slate-400 font-normal text-[9px]">Sin req.</span>
                        )}
                      </div>
                    </div>

                    {/* Ultra-thin Architectural Proportional Bar (0..180 min) */}
                    <div className="mt-1">
                      <svg viewBox="0 0 160 4" className="w-full h-[4px] block" aria-hidden="true">
                        <rect x="0" y="0.5" width="160" height="3" fill="#f1f5f9" />
                        {[30, 60, 90, 120, 150].map((tick) => (
                          <line
                            key={tick}
                            x1={(tick / 180) * 160}
                            y1="0.5"
                            x2={(tick / 180) * 160}
                            y2="3.5"
                            stroke="#ffffff"
                            strokeWidth="0.9"
                          />
                        ))}
                        {el.isReduced && baseW > effW && (
                          <rect
                            x="0"
                            y="0.5"
                            width={baseW}
                            height="3"
                            fill="#fde68a"
                          />
                        )}
                        {el.effectiveMinutes !== null && (
                          <rect x="0" y="0.5" width={Math.max(7, effW)} height="3" fill={barFill} />
                        )}
                      </svg>
                    </div>

                    {el.note && (
                      <div className="text-[8px] text-slate-500 mt-0.5 leading-snug">
                        {el.note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 02: ACOUSTIC REQUIREMENTS */}
      <section className="print-avoid-break space-y-2.5">
        <div className="flex items-end justify-between gap-3 pb-1.5 border-b border-slate-300">
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-slate-900 leading-none">
              02. Aislamiento acústico
            </h2>
            <div className="text-[9px] text-slate-500 mt-0.5">
              Elementos divisorios entre unidades de vivienda o contiguos a recintos no habitables · OGUC Art. 4.1.6
            </div>
          </div>
          <div className="font-mono text-[9px] font-semibold text-blue-900 shrink-0">
            {acousticApplies ? 'Exigible · Art. 4.1.6 N° 1–3' : 'No exigible'}
          </div>
        </div>

        {acousticApplies ? (
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3">
              {/* Airborne Sound Insulation */}
              <div className="p-3 rounded-sm bg-slate-50/80 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-[8px] font-semibold uppercase tracking-wider text-blue-800">
                    N° 1 y N° 2 · Aislamiento aéreo
                  </div>
                  <div className="text-[9.5px] font-semibold text-slate-900 mt-0.5 leading-snug">
                    Muros divisorios / medianeros y pisos o rampas
                  </div>
                  <div className="text-[8px] text-slate-500 mt-0.5">
                    Índice de reducción acústica mínimo
                  </div>
                </div>
                <div className="text-right shrink-0 pl-3 border-l border-slate-200">
                  <div className="font-display text-2xl font-bold text-slate-900 leading-none tabular-nums">
                    ≥ 45
                  </div>
                  <div className="font-mono text-[8.5px] font-semibold text-blue-800 mt-0.5">
                    dB(A)
                  </div>
                </div>
              </div>

              {/* Impact Sound Insulation */}
              <div className="p-3 rounded-sm bg-slate-50/80 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-[8px] font-semibold uppercase tracking-wider text-blue-800">
                    N° 1 · Ruido de impacto
                  </div>
                  <div className="text-[9.5px] font-semibold text-slate-900 mt-0.5 leading-snug">
                    Elementos horizontales o inclinados (pisos y rampas)
                  </div>
                  <div className="text-[8px] text-slate-500 mt-0.5">
                    Nivel de presión acústica de impacto normalizado máximo
                  </div>
                </div>
                <div className="text-right shrink-0 pl-3 border-l border-slate-200">
                  <div className="font-display text-2xl font-bold text-slate-900 leading-none tabular-nums">
                    ≤ 75
                  </div>
                  <div className="font-mono text-[8.5px] font-semibold text-blue-800 mt-0.5">
                    dB
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[8.5px] text-slate-600 leading-snug">
              <strong className="text-slate-800">N° 3 Uniones y encuentros:</strong> Los encuentros entre elementos de distinta materialidad deben mantener las exigencias N° 1 y N° 2.{' '}
              <strong className="text-slate-800">Exenciones (inciso final):</strong> Ventanas, puertas y estructura de techumbre no habitable están exentas (en techumbre habitable aplica solo a muros medianeros o divisorios entre unidades).
            </div>
          </div>
        ) : (
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-50 border border-slate-200 text-[9.5px] text-slate-700 leading-snug">
            <strong className="text-slate-900">Sin exigencia obligatoria del Art. 4.1.6 OGUC.</strong>{' '}
            {acousticRule.appliesArt416
              ? 'Vivienda aislada sin unidades de vivienda adosadas o superpuestas ni recintos no habitables contiguos.'
              : 'El Art. 4.1.6 aplica exclusivamente a elementos que separen o dividan unidades de vivienda (edificio colectivo, edificaciones continuas o pareadas, o contiguas a recintos no habitables).'}
          </div>
        )}
      </section>

      {/* SECTION 03: THERMAL REQUIREMENTS */}
      <section className="print-avoid-break space-y-2.5">
        <div className="flex items-end justify-between gap-3 pb-1.5 border-b border-slate-300">
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-slate-900 leading-none">
              03. Acondicionamiento térmico
            </h2>
            <div className="text-[9px] text-slate-500 mt-0.5">
              {thermal.isPpdaAysenActive
                ? 'PPDA Puerto Aysén · Art. 18 (Tablas N° 11, 12, 13, 16, 17 y 19)'
                : `${thermal.mapping.numeralLabel} · D.S. N° 15`}
            </div>
          </div>
          <div className="font-mono text-[9.5px] font-bold text-emerald-900 shrink-0">
            {thermal.city.label} · Zona {thermal.city.zoneLabel}
            {thermal.isPpdaAysenActive ? ' (PPDA)' : ''}
          </div>
        </div>

        {!thermal.mapping.appliesArt4110 ? (
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-50 border border-slate-200 text-[9.5px] text-slate-700 leading-snug">
            <strong className="text-slate-900">Destino exento de exigencias obligatorias del Art. 4.1.10 OGUC.</strong>{' '}
            {thermal.mapping.scopeNote}
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Architectural Metric Cards (3 columns, clean typography, zero clip-art) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5">
              {thermal.complexes.map((item) => {
                const r100BarW =
                  item.r100Min !== null ? Math.min(100, Math.round((item.r100Min / 500) * 100)) : 0;

                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-sm bg-white border border-slate-200 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="text-[9.5px] font-bold text-slate-900 leading-tight">
                          {item.label}
                        </div>
                        <span className="font-mono text-[7px] text-slate-400 shrink-0">
                          {item.tableRef}
                        </span>
                      </div>
                      {item.sublabel && (
                        <div className="text-[7.5px] text-slate-500 leading-snug mt-0.5">
                          {item.sublabel}
                        </div>
                      )}
                    </div>

                    {/* High-Contrast Dual/Triple Metric Block */}
                    <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-100 tabular-nums">
                      <div>
                        <div className="text-[7px] font-mono uppercase text-slate-400">U máx</div>
                        <div className="font-display text-lg font-bold text-slate-900 leading-none mt-0.5">
                          {fmtDec(item.uMax)}
                        </div>
                        <div className="text-[6.5px] font-mono text-slate-400 mt-0.5">W/m²K</div>
                      </div>
                      <div className="border-l border-slate-100 pl-1.5">
                        <div className="text-[7px] font-mono uppercase text-slate-400">Rt mín</div>
                        <div className="font-display text-base font-semibold text-slate-700 leading-none mt-1">
                          {fmtDec(item.rtMin)}
                        </div>
                        <div className="text-[6.5px] font-mono text-slate-400 mt-0.5">m²K/W</div>
                      </div>
                      <div className="border-l border-slate-100 pl-1.5">
                        <div className="text-[7px] font-mono uppercase text-emerald-700 font-semibold">
                          R100
                        </div>
                        <div className="font-display text-lg font-bold text-emerald-900 leading-none mt-0.5">
                          {item.r100Min !== null ? item.r100Min : '—'}
                        </div>
                        <div className="text-[6.5px] font-mono text-slate-400 mt-0.5">NCh 2251</div>
                      </div>
                    </div>

                    {/* Minimalist proportional hair-bar for R100 */}
                    {item.r100Min !== null && (
                      <svg viewBox="0 0 100 3" className="w-full h-[3px] block" aria-hidden="true">
                        <rect x="0" y="0" width="100" height="3" fill="#f1f5f9" />
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(8, r100BarW)}
                          height="3"
                          fill={thermal.isPpdaAysenActive ? '#b45309' : '#047857'}
                        />
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Windows Specification Panel */}
            <div className="p-3 rounded-sm bg-slate-50/70 border border-slate-200 print-avoid-break">
              <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-slate-200">
                <div className="text-[9.5px] font-bold uppercase tracking-wide text-slate-900">
                  Complejo de ventanas ·{' '}
                  {thermal.windowMode === 'ppda_tabla13'
                    ? 'PPDA Tabla N° 11 y Tabla N° 13'
                    : thermal.windowMode === 'oguc_tabla3'
                    ? 'Art. 4.1.10 Tabla 3 — Superficie máxima vidriada'
                    : 'Art. 4.1.10 Tabla 12'}
                </div>
                {thermal.windowFixedU !== undefined && (
                  <div className="font-mono text-[9.5px] font-bold text-slate-900 shrink-0 tabular-nums">
                    U máx ≤ {fmtDec(thermal.windowFixedU)} W/(m²K)
                    {thermal.windowRoofMaxU ? ` · Techumbre ≤ ${fmtDec(thermal.windowRoofMaxU)}` : ''}
                  </div>
                )}
              </div>

              {thermal.windowMode === 'oguc_tabla12' &&
              thermal.windowFixedU !== undefined &&
              thermal.windowFixedRt !== undefined ? (
                <div className="flex items-center justify-between gap-4 text-[9.5px]">
                  <div className="text-slate-700 leading-snug">
                    Exigencia directa por transmitancia térmica de ventana completa (marco + vidrio) para uso {destinoName}.
                  </div>
                  <div className="flex items-center gap-4 shrink-0 tabular-nums">
                    <div>
                      <div className="font-mono text-[7.5px] uppercase text-slate-500">U máx</div>
                      <div className="font-display text-lg font-bold text-slate-900 leading-none">
                        {fmtDec(thermal.windowFixedU)} <span className="font-mono text-[8.5px] font-normal">W/m²K</span>
                      </div>
                    </div>
                    <div className="border-l border-slate-200 pl-3">
                      <div className="font-mono text-[7.5px] uppercase text-slate-500">Rt mín</div>
                      <div className="font-display text-lg font-bold text-slate-900 leading-none">
                        {fmtDec(thermal.windowFixedRt)} <span className="font-mono text-[8.5px] font-normal">m²K/W</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : thermal.windowColumns && thermal.windowPercentages ? (
                <div className="space-y-1">
                  {/* Column Headers */}
                  <div className="grid grid-cols-12 gap-1.5 items-center text-[8px] font-mono text-slate-500 pb-0.5">
                    <div className="col-span-3 font-sans font-semibold text-slate-700">
                      Orientación
                    </div>
                    <div className="col-span-9 grid grid-flow-col auto-cols-fr gap-1 text-center">
                      {thermal.windowColumns.map((col) => (
                        <div key={col} className="font-semibold text-slate-700">
                          U {col}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Clean Proportional Fill Matrix */}
                  {(
                    [
                      { label: 'Norte', values: thermal.windowPercentages.norte, fill: '#cbd5e1' },
                      { label: 'Oriente - Poniente', values: thermal.windowPercentages.op, fill: '#dbeafe' },
                      { label: 'Sur', values: thermal.windowPercentages.sur, fill: '#e2e8f0' },
                      { label: 'OGT (Global)', values: thermal.windowPercentages.ogt, fill: '#d1fae5' },
                    ] as const
                  ).map((row) => (
                    <div key={row.label} className="grid grid-cols-12 gap-1.5 items-center">
                      <div className="col-span-3 text-[8.5px] font-medium text-slate-800 truncate">
                        {row.label}
                      </div>
                      <div className="col-span-9 grid grid-flow-col auto-cols-fr gap-1">
                        {row.values.map((val, idx) => {
                          const pct = parsePercentValue(val);
                          return (
                            <div
                              key={idx}
                              className="relative bg-white border border-slate-200/80 rounded-xs overflow-hidden h-[18px] flex items-center justify-center"
                            >
                              <svg
                                viewBox="0 0 100 18"
                                preserveAspectRatio="none"
                                className="absolute inset-0 w-full h-full"
                                aria-hidden="true"
                              >
                                <rect x="0" y="0" width={pct} height="18" fill={row.fill} />
                              </svg>
                              <span className="relative z-10 font-mono text-[8.5px] font-bold text-slate-900 tabular-nums">
                                {val}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* 4-Part Complementary Performance Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2 text-[8.5px]">
              {[
                { label: 'Condensación', value: thermal.condensationLabel },
                { label: 'Infiltración aire', value: thermal.infiltrationLabel },
                { label: 'Permeabilidad P/V', value: thermal.permeabilityLabel },
                { label: 'Ventilación', value: thermal.ventilationLabel },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-2 rounded-sm bg-slate-50/80 border border-slate-200 leading-snug"
                >
                  <div className="font-mono text-[7.5px] font-bold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </div>
                  <div className="text-slate-800 font-medium mt-0.5">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Architectural Colophon / Footer */}
      <div className="flex items-end justify-between gap-4 pt-2.5 border-t-2 border-slate-900 print-sheet-footer">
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
            Ficha normativa OGUC · Fuego · Acústica · Térmica
          </div>
        </div>
      </div>
    </div>
  );
}
