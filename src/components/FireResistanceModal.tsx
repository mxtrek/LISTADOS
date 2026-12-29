import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Flame,
  Info,
  ShieldAlert,
  Thermometer,
  Volume2,
  X,
} from 'lucide-react';
import {
  OGUC_ART_433_MINUTES,
  OGUC_FIRE_DESTINOS,
  OGUC_FIRE_ELEMENTS,
  OGUC_FIRE_PDF_PATH,
  matchNumericBracketIndex,
  matchTabla3BracketIndex,
  type FireBuildingType,
  type FireDestinoDef,
} from '../data/ogucFireTables';
import { OGUC_ACOUSTIC_PDF_PATH } from '../data/ogucAcousticRules';
import { AcousticRequirementsPanel } from './AcousticRequirementsPanel';

export interface FireSelectionPayload {
  fireMinutes: number;
  buildingType: FireBuildingType;
  destinoName: string;
  floors: number;
  elementCol: number;
  elementName: string;
  art435N14Applied: boolean;
}

interface FireResistanceModalProps {
  onClose: () => void;
  onApplyFireRating: (payload: FireSelectionPayload) => void;
}

interface FireRequirementsSectionProps {
  onApplyFireRating?: (payload: FireSelectionPayload) => void;
  onApplyAcousticRating?: (minRw: number) => void;
  onGoToDesigner?: () => void;
  onGoToProposer?: () => void;
}

const TYPE_STYLES: Record<
  FireBuildingType,
  { badge: string; border: string; bg: string; text: string; label: string }
> = {
  a: {
    badge: 'bg-red-700 text-white border-red-800',
    border: 'border-red-200',
    bg: 'bg-red-50/70',
    text: 'text-red-900',
    label: 'Tipo a (Exigencia máxima)',
  },
  b: {
    badge: 'bg-orange-600 text-white border-orange-700',
    border: 'border-orange-200',
    bg: 'bg-orange-50/70',
    text: 'text-orange-900',
    label: 'Tipo b (Exigencia alta)',
  },
  c: {
    badge: 'bg-amber-600 text-white border-amber-700',
    border: 'border-amber-200',
    bg: 'bg-amber-50/70',
    text: 'text-amber-900',
    label: 'Tipo c (Exigencia media)',
  },
  d: {
    badge: 'bg-emerald-700 text-white border-emerald-800',
    border: 'border-emerald-200',
    bg: 'bg-emerald-50/70',
    text: 'text-emerald-900',
    label: 'Tipo d (Exigencia base)',
  },
};

const TABLA1_DESTINOS = OGUC_FIRE_DESTINOS.filter((d) => d.table === 'tabla1');
const TABLA2_DESTINOS = OGUC_FIRE_DESTINOS.filter((d) => d.table === 'tabla2');
const TABLA3_DESTINOS = OGUC_FIRE_DESTINOS.filter((d) => d.table === 'tabla3');

function useOgucFireCalculation() {
  const [destinoId, setDestinoId] = useState<string>('t1_habitacional');
  const [floors, setFloors] = useState<number>(1);
  const [paramInput, setParamInput] = useState<string>('');
  const [manualBracketIdx, setManualBracketIdx] = useState<number>(0);
  const [hasFuelStudy, setHasFuelStudy] = useState<boolean>(true);
  const [mediaInput, setMediaInput] = useState<string>('');
  const [puntualInput, setPuntualInput] = useState<string>('');
  const [applyArt435N14, setApplyArt435N14] = useState<boolean>(false);

  const destino: FireDestinoDef = useMemo(
    () => OGUC_FIRE_DESTINOS.find((d) => d.id === destinoId) ?? OGUC_FIRE_DESTINOS[0],
    [destinoId]
  );

  const pdfPageForTable =
    destino.table === 'tabla1' ? 6 : destino.table === 'tabla2' ? 7 : 8;

  const handleSelectDestino = (nextId: string) => {
    setDestinoId(nextId);
    const nextDest = OGUC_FIRE_DESTINOS.find((d) => d.id === nextId) ?? OGUC_FIRE_DESTINOS[0];
    setParamInput('');
    setMediaInput('');
    setPuntualInput('');
    setManualBracketIdx(nextDest.rows.length - 1);
    setHasFuelStudy(true);
    if (nextId !== 't1_habitacional') {
      setApplyArt435N14(false);
    }
  };

  const handleFloorChange = (next: number) => {
    const clamped = Math.max(1, Math.min(60, Math.round(next) || 1));
    setFloors(clamped);
    if (clamped > 2) {
      setApplyArt435N14(false);
    }
  };

  const activeBracketIdx = useMemo(() => {
    if (!destino.requiresParameter) return 0;

    if (destino.table === 'tabla1' || destino.table === 'tabla2') {
      const trimmed = paramInput.trim().replace(',', '.');
      if (trimmed !== '') {
        const num = Number(trimmed);
        if (Number.isFinite(num) && num >= 0) {
          return matchNumericBracketIndex(destino.rows, num);
        }
      }
      return Math.min(manualBracketIdx, destino.rows.length - 1);
    }

    const mTrim = mediaInput.trim().replace(',', '.');
    const pTrim = puntualInput.trim().replace(',', '.');
    const mVal = mTrim !== '' && Number.isFinite(Number(mTrim)) ? Number(mTrim) : null;
    const pVal = pTrim !== '' && Number.isFinite(Number(pTrim)) ? Number(pTrim) : null;
    if (mVal !== null || pVal !== null) {
      return matchTabla3BracketIndex(destino.rows, mVal, pVal);
    }
    return Math.min(manualBracketIdx, destino.rows.length - 1);
  }, [destino, paramInput, mediaInput, puntualInput, manualBracketIdx]);

  const activeRow = destino.rows[activeBracketIdx] ?? destino.rows[0];
  const floorColIdx = Math.min(Math.max(1, floors) - 1, destino.maxFloorColumn - 1);

  const withoutFuelStudy = destino.table === 'tabla3' && !hasFuelStudy;
  const buildingType: FireBuildingType = withoutFuelStudy
    ? 'a'
    : activeRow.classes[floorColIdx] ?? 'a';

  const canApplyArt435N14 = destino.id === 't1_habitacional' && floors <= 2;
  const isArt435N14Active = canApplyArt435N14 && applyArt435N14;

  const baseMinutes = OGUC_ART_433_MINUTES[buildingType];

  const elementResults = useMemo(() => {
    return OGUC_FIRE_ELEMENTS.map((el, idx) => {
      const base = baseMinutes[idx];
      let effective = base;
      let note: string | null = null;
      let isReduced = false;

      if (isArt435N14Active) {
        if (el.col === 5 || el.col === 8) {
          effective = 15;
          isReduced = base !== 15;
          note = 'Rebajado a F-15 según Art. 4.3.5 N° 14 (elementos soportantes).';
        } else if (el.col === 4) {
          note = 'Condición obligatoria para aplicar Art. 4.3.5 N° 14 (muro divisorio / adosamiento).';
        }
      }

      if (el.col === 2 && floors < 7) {
        note = 'Exigible solo en edificios de 7 o más pisos (Art. 4.3.5 N° 7).';
      } else if (el.col === 3) {
        note = note ?? 'Obligatorio solo si circula en caja cerrada por sus 4 costados (Art. 4.3.5 N° 8).';
      } else if (el.col === 7 && floors <= 2 && effective !== null) {
        note = note ?? 'Escaleras interiores de hasta 2 pisos en una misma unidad están exentas (Art. 4.3.5 N° 13).';
      }

      return {
        ...el,
        baseMinutes: base,
        effectiveMinutes: effective,
        isReduced,
        note,
      };
    });
  }, [baseMinutes, isArt435N14Active, floors]);

  const floorHeaders = useMemo(() => {
    const arr: string[] = [];
    for (let i = 1; i < destino.maxFloorColumn; i++) arr.push(String(i));
    arr.push(`${destino.maxFloorColumn}+`);
    return arr;
  }, [destino.maxFloorColumn]);

  const elementGroups = useMemo(
    () => [
      {
        key: 'vertical',
        title: 'Elementos verticales',
        items: elementResults.filter((e) => e.group === 'vertical'),
      },
      {
        key: 'vertical_horizontal',
        title: 'Elementos verticales y horizontales',
        items: elementResults.filter((e) => e.group === 'vertical_horizontal'),
      },
      {
        key: 'horizontal',
        title: 'Elementos horizontales',
        items: elementResults.filter((e) => e.group === 'horizontal'),
      },
    ],
    [elementResults]
  );

  return {
    destinoId,
    destino,
    floors,
    paramInput,
    setParamInput,
    setManualBracketIdx,
    hasFuelStudy,
    setHasFuelStudy,
    mediaInput,
    setMediaInput,
    puntualInput,
    setPuntualInput,
    applyArt435N14,
    setApplyArt435N14,
    pdfPageForTable,
    handleSelectDestino,
    handleFloorChange,
    activeBracketIdx,
    activeRow,
    floorColIdx,
    withoutFuelStudy,
    buildingType,
    canApplyArt435N14,
    isArt435N14Active,
    floorHeaders,
    elementGroups,
    typeStyle: TYPE_STYLES[buildingType],
  };
}

type FireCalcState = ReturnType<typeof useOgucFireCalculation>;

function DestinoField({ calc, idPrefix }: { calc: FireCalcState; idPrefix: string }) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={`${idPrefix}-destino`}
        className="block text-xs font-semibold text-slate-900"
      >
        1. Destino de la edificación
      </label>
      <select
        id={`${idPrefix}-destino`}
        value={calc.destinoId}
        onChange={(e) => calc.handleSelectDestino(e.target.value)}
        className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
      >
        <optgroup label="TABLA 1 — Por superficie edificada (m²)">
          {TABLA1_DESTINOS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </optgroup>
        <optgroup label="TABLA 2 — Por máximo de ocupantes">
          {TABLA2_DESTINOS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </optgroup>
        <optgroup label="TABLA 3 — Por densidad de carga combustible">
          {TABLA3_DESTINOS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </optgroup>
      </select>
      <div className="text-[11px] text-slate-500">
        Aplica: <span className="font-semibold text-slate-700">{calc.destino.tableLabel}</span>
      </div>
      {calc.destino.note && (
        <div className="flex items-start gap-1.5 text-[10.5px] text-slate-600 bg-slate-50 border border-slate-200 rounded p-2">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>{calc.destino.note}</span>
        </div>
      )}
    </div>
  );
}

function FloorsField({ calc, idPrefix }: { calc: FireCalcState; idPrefix: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`${idPrefix}-floors`}
          className="text-xs font-semibold text-slate-900"
        >
          2. Número de pisos
        </label>
        <span className="text-[11px] font-mono text-slate-600">
          Columna:{' '}
          {calc.floors >= calc.destino.maxFloorColumn
            ? `${calc.destino.maxFloorColumn} o más`
            : `${calc.floors} ${calc.floors === 1 ? 'piso' : 'pisos'}`}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => calc.handleFloorChange(calc.floors - 1)}
          disabled={calc.floors <= 1}
          className="w-8 h-8 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-800 font-bold text-sm cursor-pointer"
          aria-label="Disminuir pisos"
        >
          -
        </button>
        <input
          id={`${idPrefix}-floors`}
          type="number"
          min={1}
          max={60}
          value={calc.floors}
          onChange={(e) => calc.handleFloorChange(Number(e.target.value))}
          className="flex-1 text-center font-mono text-sm font-bold text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
        />
        <button
          type="button"
          onClick={() => calc.handleFloorChange(calc.floors + 1)}
          disabled={calc.floors >= 60}
          className="w-8 h-8 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-800 font-bold text-sm cursor-pointer"
          aria-label="Aumentar pisos"
        >
          +
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => {
          const isActive = n === 7 ? calc.floors >= 7 : calc.floors === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => calc.handleFloorChange(n)}
              className={`py-1 text-[11px] font-mono font-semibold rounded border cursor-pointer transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {n === 7 ? '7+' : n}
            </button>
          );
        })}
      </div>
      <p className="text-[10.5px] text-slate-500 leading-snug">
        Art. 4.3.5 N° 1: Cada piso considera hasta 3,5 m de altura; alturas superiores se dividen por 3,5 m sumando la fracción como un piso más.
      </p>
    </div>
  );
}

function ParameterField({ calc, idPrefix }: { calc: FireCalcState; idPrefix: string }) {
  const { destino } = calc;
  return (
    <div className="space-y-2">
      {destino.table === 'tabla1' && !destino.requiresParameter && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-900">
            3. Superficie edificada
          </div>
          <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-2">
            En Tabla 1, <strong className="text-slate-800">{destino.name}</strong> clasifica para <strong>cualquier superficie</strong> según el número de pisos.
          </div>
        </div>
      )}

      {destino.table === 'tabla1' && destino.requiresParameter && (
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-area`}
            className="block text-xs font-semibold text-slate-900"
          >
            3. Superficie edificada (m²)
          </label>
          <input
            id={`${idPrefix}-area`}
            type="number"
            min={0}
            step="any"
            value={calc.paramInput}
            onChange={(e) => calc.setParamInput(e.target.value)}
            placeholder="Ingresa superficie en m² o elige un tramo abajo"
            className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
          />
          <div className="space-y-1">
            {destino.rows.map((r, idx) => {
              const selected = idx === calc.activeBracketIdx;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    calc.setParamInput('');
                    calc.setManualBracketIdx(idx);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded border text-[11.5px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-amber-50 border-amber-500 text-amber-950 font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{r.label}</span>
                  <span className="font-mono text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">
                    Tipo {r.classes[calc.floorColIdx]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {destino.table === 'tabla2' && (
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-occupants`}
            className="block text-xs font-semibold text-slate-900"
          >
            3. Máximo de ocupantes (Tabla 2)
          </label>
          <input
            id={`${idPrefix}-occupants`}
            type="number"
            min={0}
            step={1}
            value={calc.paramInput}
            onChange={(e) => calc.setParamInput(e.target.value)}
            placeholder="Ingresa n° de ocupantes o elige un tramo abajo"
            className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
          />
          <div className="space-y-1">
            {destino.rows.map((r, idx) => {
              const selected = idx === calc.activeBracketIdx;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    calc.setParamInput('');
                    calc.setManualBracketIdx(idx);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded border text-[11.5px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-amber-50 border-amber-500 text-amber-950 font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{r.label}</span>
                  <span className="font-mono text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">
                    Tipo {r.classes[calc.floorColIdx]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {destino.table === 'tabla3' && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-900">
            3. Densidad de carga combustible (Tabla 3)
          </div>
          <label className="flex items-start gap-2 text-[11.5px] text-slate-800 bg-slate-50 border border-slate-200 rounded p-2 cursor-pointer">
            <input
              type="checkbox"
              checked={calc.hasFuelStudy}
              onChange={(e) => calc.setHasFuelStudy(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-600"
            />
            <span>
              <span className="font-semibold">Presenta Estudio de Carga Combustible</span>
              <span className="block text-[10.5px] text-slate-500">
                Sin estudio, el Art. 4.3.4 exige proyectar según <strong>Tipo a</strong>.
              </span>
            </span>
          </label>

          {calc.hasFuelStudy && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor={`${idPrefix}-media`}
                    className="block text-[10.5px] font-medium text-slate-600 mb-1"
                  >
                    Media (MJ/m² · NCh 1916)
                  </label>
                  <input
                    id={`${idPrefix}-media`}
                    type="number"
                    min={0}
                    step="any"
                    value={calc.mediaInput}
                    onChange={(e) => calc.setMediaInput(e.target.value)}
                    placeholder="Ej: 1500"
                    className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${idPrefix}-puntual`}
                    className="block text-[10.5px] font-medium text-slate-600 mb-1"
                  >
                    Puntual máx. (MJ/m² · NCh 1993)
                  </label>
                  <input
                    id={`${idPrefix}-puntual`}
                    type="number"
                    min={0}
                    step="any"
                    value={calc.puntualInput}
                    onChange={(e) => calc.setPuntualInput(e.target.value)}
                    placeholder="Ej: 8000"
                    className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
                  />
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500">
                (*) Se aplica el tramo más exigente entre Media y Puntual Máxima.
              </p>
              <div className="space-y-1 max-h-40 overflow-y-auto pane-scroll pr-0.5">
                {destino.rows.map((r, idx) => {
                  const selected = idx === calc.activeBracketIdx;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        calc.setMediaInput('');
                        calc.setPuntualInput('');
                        calc.setManualBracketIdx(idx);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded border text-[11px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-amber-50 border-amber-500 text-amber-950 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="leading-snug">
                        <span className="block">Media: {r.mediaLabel}</span>
                        <span className="block text-[10px] text-slate-500">
                          Puntual: {r.puntualLabel} MJ/m²
                        </span>
                      </span>
                      <span className="font-mono text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 shrink-0">
                        Tipo {r.classes[calc.floorColIdx]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

    </div>
  );
}

function FireResultsPanel({
  calc,
  onApplyFireRating,
  applyButtonLabel = 'Usar',
}: {
  calc: FireCalcState;
  onApplyFireRating?: (payload: FireSelectionPayload) => void;
  applyButtonLabel?: string;
}) {
  const { typeStyle, destino, activeRow, floors, buildingType } = calc;

  return (
    <div className="space-y-3.5">
      {/* Resulting Type Card */}
      <div className={`border rounded-lg p-3.5 ${typeStyle.border} ${typeStyle.bg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
              Clasificación resultante · Art. 4.3.4 OGUC
            </div>
            <div className={`text-sm font-bold ${typeStyle.text}`}>
              {typeStyle.label}
            </div>
            <div className="text-[11px] text-slate-700">
              {destino.name} ·{' '}
              {calc.withoutFuelStudy
                ? 'Sin estudio de carga combustible'
                : activeRow.label}{' '}
              · {floors} {floors === 1 ? 'piso' : 'pisos'}
            </div>
          </div>
          <div
            className={`w-13 h-13 rounded-lg border-2 flex flex-col items-center justify-center shrink-0 shadow-xs ${typeStyle.badge}`}
          >
            <span className="text-[9px] font-semibold uppercase leading-none opacity-85">
              Tipo
            </span>
            <span className="font-mono text-2xl font-black leading-none mt-0.5">
              {buildingType}
            </span>
          </div>
        </div>

        {/* Compact row preview of the table */}
        {!calc.withoutFuelStudy && (
          <div className="mt-2.5 pt-2 border-t border-slate-900/10">
            <div className="text-[10px] font-medium text-slate-600 mb-1">
              Fila aplicada ({destino.tableLabel} — N° de pisos):
            </div>
            <div
              className={`grid gap-1 text-center font-mono text-[11px] ${
                calc.floorHeaders.length === 7
                  ? 'grid-cols-7'
                  : calc.floorHeaders.length === 6
                  ? 'grid-cols-6'
                  : 'grid-cols-5'
              }`}
            >
              {calc.floorHeaders.map((h, i) => {
                const isActiveCol = i === calc.floorColIdx;
                const cls = activeRow.classes[i];
                return (
                  <div
                    key={h}
                    className={`rounded py-1 border ${
                      isActiveCol
                        ? 'bg-slate-900 text-white border-slate-900 font-bold'
                        : 'bg-white/80 text-slate-600 border-slate-200'
                    }`}
                  >
                    <div className="text-[9px] opacity-75">{h}p</div>
                    <div className="text-xs leading-tight">{cls}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {calc.isArt435N14Active && (
          <div className="mt-2.5 flex items-start gap-2 bg-white/85 border border-amber-300 rounded px-2.5 py-2 text-[11px] text-amber-950">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Art. 4.3.5 N° 14 activo:</strong> Todos los elementos y componentes soportantes requieren a lo menos <strong>F-15</strong> (muro de adosamiento o divisorio mantiene <strong>F-60</strong> según columna (4)).
            </span>
          </div>
        )}
      </div>

      {/* Excepción Art. 4.3.5 N° 14 dentro de la columna de fuego */}
      {calc.canApplyArt435N14 && (
        <div className="border border-amber-200 bg-amber-50/75 rounded-lg p-3">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={calc.applyArt435N14}
              onChange={(e) => calc.setApplyArt435N14(e.target.checked)}
              className="mt-0.5 rounded border-amber-400 text-amber-700 focus:ring-amber-600"
            />
            <span className="text-[11px] text-amber-950 leading-snug">
              <strong className="block">
                Aplicar Art. 4.3.5 N° 14 (Vivienda ≤ 140 m² y hasta 2 pisos)
              </strong>
              Viviendas aisladas, pareadas o continuas de hasta 2 pisos y superficie edificada ≤ 140 m²: requieren a lo menos <strong>F-15</strong> en todos sus elementos y componentes soportantes, siempre que el muro de adosamiento o divisorio cumpla columna (4) (<strong>F-60</strong>).
            </span>
          </label>
        </div>
      )}

      {/* Art. 4.3.3 Elements List */}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
              Elementos constructivos (Tabla Art. 4.3.3)
            </h3>
            {onApplyFireRating && (
              <p className="text-[10.5px] text-slate-500">
                Haz clic en &ldquo;{applyButtonLabel}&rdquo; en cualquier elemento para filtrar soluciones con esa F requerida.
              </p>
            )}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {calc.elementGroups.map((grp) => (
            <div key={grp.key}>
              <div className="px-3.5 py-1 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                {grp.title}
              </div>
              <div className="divide-y divide-slate-100">
                {grp.items.map((el) => {
                  const hasReq = el.effectiveMinutes !== null;
                  return (
                    <div
                      key={el.col}
                      className="px-3.5 py-2 flex items-center justify-between gap-2.5 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-slate-900 font-medium leading-snug">
                          <span className="font-mono text-slate-500 mr-1.5">
                            ({el.col})
                          </span>
                          {el.name}
                        </div>
                        {el.note && (
                          <div className="text-[10.5px] text-slate-500 mt-0.5 leading-snug">
                            {el.note}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {hasReq ? (
                          <div className="flex items-center gap-1.5">
                            {el.isReduced && el.baseMinutes !== null && (
                              <span className="font-mono text-[10px] text-slate-400 line-through">
                                F-{el.baseMinutes}
                              </span>
                            )}
                            <span
                              className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${
                                el.isReduced
                                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                  : 'bg-amber-100 text-amber-950 border-amber-300'
                              }`}
                            >
                              F-{el.effectiveMinutes}
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-400 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                            — Sin req.
                          </span>
                        )}

                        {onApplyFireRating && hasReq && el.effectiveMinutes !== null && (
                          <button
                            type="button"
                            onClick={() =>
                              onApplyFireRating({
                                fireMinutes: el.effectiveMinutes as number,
                                buildingType,
                                destinoName: destino.name,
                                floors,
                                elementCol: el.col,
                                elementName: el.name,
                                art435N14Applied: calc.isArt435N14Active,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold text-amber-900 bg-white border border-amber-300 rounded hover:bg-amber-600 hover:text-white hover:border-amber-700 transition-colors cursor-pointer"
                            title={`Aplicar F-${el.effectiveMinutes} en Propuesta de soluciones`}
                          >
                            <Check className="w-3 h-3" />
                            {applyButtonLabel}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FireResistanceModal({
  onClose,
  onApplyFireRating,
}: FireResistanceModalProps) {
  const calc = useOgucFireCalculation();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[1px] p-3 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fire-resistance-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/90 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-md bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 text-amber-700" />
            </div>
            <div className="min-w-0">
              <h2
                id="fire-resistance-modal-title"
                className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate"
              >
                Definir resistencia al fuego requerida (OGUC)
              </h2>
              <p className="text-[11px] text-slate-600 truncate">
                Art. 4.3.3 y Art. 4.3.4 (Tablas 1, 2 y 3) — Clasificación del edificio y exigencia F por elemento
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 pane-scroll">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-4">
              <DestinoField calc={calc} idPrefix="modal-fire" />
              <FloorsField calc={calc} idPrefix="modal-fire" />
              <div className="border-t border-slate-200 pt-3">
                <ParameterField calc={calc} idPrefix="modal-fire" />
              </div>
            </div>
            <div className="lg:col-span-7">
              <FireResultsPanel
                calc={calc}
                onApplyFireRating={onApplyFireRating}
                applyButtonLabel="Usar"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-slate-200 bg-slate-50/90 shrink-0">
          <a
            href={`${OGUC_FIRE_PDF_PATH}#page=${calc.pdfPageForTable}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
          >
            Ver tablas OGUC Cap. 3 (PDF pág. {calc.pdfPageForTable})
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function FireRequirementsSection({
  onApplyFireRating,
  onApplyAcousticRating,
  onGoToDesigner,
  onGoToProposer,
}: FireRequirementsSectionProps) {
  const calc = useOgucFireCalculation();

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-5 space-y-4">
      {/* Section Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-amber-800">
            Revisión normativa · OGUC
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-900 leading-tight">
            Revisar requisitos del proyecto
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Define destino, número de pisos y superficie edificada para consultar los requisitos constructivos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onGoToProposer && (
            <button
              type="button"
              onClick={onGoToProposer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Buscar soluciones
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onGoToDesigner && (
            <button
              type="button"
              onClick={onGoToDesigner}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Ir al configurador
            </button>
          )}
        </div>
      </div>

      {/* PART 1 (Top): Destino, Número de pisos y Superficie edificada */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div>
            <DestinoField calc={calc} idPrefix="req-fire" />
          </div>
          <div className="lg:border-l lg:border-slate-200 lg:pl-5">
            <FloorsField calc={calc} idPrefix="req-fire" />
          </div>
          <div className="lg:border-l lg:border-slate-200 lg:pl-5">
            <ParameterField calc={calc} idPrefix="req-fire" />
          </div>
        </div>
      </section>

      {/* PARTS 2, 3, 4 (Bottom 3 columns): Fuego | Acústicos | Térmicos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Column 1 (Left): Requerimientos de fuego */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 bg-amber-50/70 border-b border-amber-200/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Flame className="w-4 h-4 text-amber-700 shrink-0" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-slate-900 truncate">
                Requerimientos de fuego
              </h3>
            </div>
            <a
              href={`${OGUC_FIRE_PDF_PATH}#page=${calc.pdfPageForTable}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline shrink-0"
            >
              OGUC pág. {calc.pdfPageForTable}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="p-4">
            <FireResultsPanel
              calc={calc}
              onApplyFireRating={onApplyFireRating}
              applyButtonLabel="Buscar F"
            />
          </div>
        </section>

        {/* Column 2 (Center): Requerimientos acústicos (OGUC Art. 4.1.6 y Art. 4.1.5) */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 bg-blue-50/60 border-b border-blue-200/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Volume2 className="w-4 h-4 text-blue-700 shrink-0" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-slate-900 truncate">
                Requerimientos acústicos
              </h3>
            </div>
            <a
              href={`${OGUC_ACOUSTIC_PDF_PATH}#page=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline shrink-0"
            >
              OGUC Art. 4.1.6
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="p-4">
            <AcousticRequirementsPanel
              destinoId={calc.destino.id}
              destinoName={calc.destino.name}
              floors={calc.floors}
              onApplyAcousticRating={onApplyAcousticRating}
            />
          </div>
        </section>

        {/* Column 3 (Right): Requerimientos térmicos — Próximamente */}
        <section className="lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 bg-emerald-50/60 border-b border-emerald-200/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Thermometer className="w-4 h-4 text-emerald-700 shrink-0" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-slate-900 truncate">
                Requerimientos térmicos
              </h3>
            </div>
          </div>
          <div className="p-6 text-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <Clock className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="inline-block px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[11px] font-semibold uppercase tracking-wide">
              Próximamente
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Esta sección queda pendiente para una próxima actualización.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
