import { useEffect, useState } from 'react';
import { Check, Info, ShieldCheck } from 'lucide-react';
import {
  HOUSING_ACOUSTIC_CASES,
  getAcousticRuleForDestino,
  type AcousticGroupNumber,
  type HousingAcousticCase,
} from '../data/ogucAcousticRules';

interface AcousticRequirementsPanelProps {
  destinoId: string;
  destinoName: string;
  floors: number;
  onApplyAcousticRating?: (minRw: number) => void;
}

const GROUP_STYLES: Record<
  AcousticGroupNumber,
  { badge: string; border: string; bg: string; text: string }
> = {
  1: {
    badge: 'bg-blue-700 text-white border-blue-800',
    border: 'border-blue-200',
    bg: 'bg-blue-50/70',
    text: 'text-blue-950',
  },
  2: {
    badge: 'bg-sky-700 text-white border-sky-800',
    border: 'border-sky-200',
    bg: 'bg-sky-50/70',
    text: 'text-sky-950',
  },
  3: {
    badge: 'bg-slate-600 text-white border-slate-700',
    border: 'border-slate-200',
    bg: 'bg-slate-50',
    text: 'text-slate-900',
  },
  4: {
    badge: 'bg-rose-700 text-white border-rose-800',
    border: 'border-rose-200',
    bg: 'bg-rose-50/70',
    text: 'text-rose-950',
  },
};

export function AcousticRequirementsPanel({
  destinoId,
  destinoName,
  floors,
  onApplyAcousticRating,
}: AcousticRequirementsPanelProps) {
  const rule = getAcousticRuleForDestino(destinoId);
  const [housingCase, setHousingCase] = useState<HousingAcousticCase>('colectivo');

  useEffect(() => {
    if (destinoId === 't1_habitacional' && floors >= 3) {
      setHousingCase('colectivo');
    }
  }, [destinoId, floors]);

  const activeHousing =
    HOUSING_ACOUSTIC_CASES.find((c) => c.id === housingCase) ?? HOUSING_ACOUSTIC_CASES[0];
  const groupStyle = GROUP_STYLES[rule.group415];

  return (
    <div className="space-y-3.5">
      {/* Art. 4.1.6 block */}
      {rule.appliesArt416 ? (
        <>
          {/* Housing case selector per Art. 4.1.6 inciso 1° */}
          <div className="space-y-1.5">
            <label
              htmlFor="oguc-acoustic-housing-case"
              className="block text-[11px] font-semibold text-slate-800"
            >
              Condición de la vivienda (Art. 4.1.6 inciso 1°)
            </label>
            <select
              id="oguc-acoustic-housing-case"
              value={housingCase}
              onChange={(e) => setHousingCase(e.target.value as HousingAcousticCase)}
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {HOUSING_ACOUSTIC_CASES.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[10.5px] text-slate-500 leading-snug">
              {activeHousing.scopeDescription}
            </p>
          </div>

          {activeHousing.applies416 ? (
            <>
              {/* Active Art. 4.1.6 summary card */}
              <div className="border border-blue-200 bg-blue-50/70 rounded-lg p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-800">
                      Exigencias obligatorias · Art. 4.1.6 OGUC
                    </div>
                    <div className="text-xs font-bold text-blue-950 mt-0.5">
                      {destinoName} · {activeHousing.label}
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-md bg-blue-700 text-white font-mono text-center shrink-0">
                    <div className="text-[9px] uppercase opacity-85 leading-none">Mín. aéreo</div>
                    <div className="text-sm font-black leading-tight">45 dB(A)</div>
                  </div>
                </div>
              </div>

              {/* Elements required under Art. 4.1.6 N° 1, 2, 3 */}
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                    Elementos separadores (Art. 4.1.6 N° 1 al 3)
                  </h4>
                </div>
                <div className="divide-y divide-slate-100">
                  {/* N° 1 Horizontal / inclined */}
                  <div className="px-3.5 py-2.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 leading-snug">
                          <span className="font-mono text-slate-500 mr-1">(1)</span>
                          Elementos horizontales o inclinados
                        </div>
                        <div className="text-[10.5px] text-slate-500">
                          Pisos y rampas que separen unidades de vivienda
                          {!activeHousing.appliesHorizontal
                            ? ' (aplica solo si existen unidades superpuestas).'
                            : '.'}
                        </div>
                      </div>
                      {onApplyAcousticRating && (
                        <button
                          type="button"
                          onClick={() => onApplyAcousticRating(45)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold text-blue-900 bg-white border border-blue-300 rounded hover:bg-blue-700 hover:text-white hover:border-blue-800 transition-colors cursor-pointer shrink-0"
                          title="Buscar soluciones con Rw ≥ 45 dB"
                        >
                          <Check className="w-3 h-3" />
                          Buscar 45 dB
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-950 border border-blue-200">
                        Reducción aérea ≥ 45 dB(A)
                      </span>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-950 border border-indigo-200">
                        Impacto normalizado ≤ 75 dB
                      </span>
                    </div>
                  </div>

                  {/* N° 2 Vertical / inclined */}
                  <div className="px-3.5 py-2.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 leading-snug">
                          <span className="font-mono text-slate-500 mr-1">(2)</span>
                          Elementos verticales o inclinados
                        </div>
                        <div className="text-[10.5px] text-slate-500">
                          Muros divisorios o medianeros entre unidades o hacia recintos no habitables.
                        </div>
                      </div>
                      {onApplyAcousticRating && (
                        <button
                          type="button"
                          onClick={() => onApplyAcousticRating(45)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold text-blue-900 bg-white border border-blue-300 rounded hover:bg-blue-700 hover:text-white hover:border-blue-800 transition-colors cursor-pointer shrink-0"
                          title="Buscar soluciones con Rw ≥ 45 dB"
                        >
                          <Check className="w-3 h-3" />
                          Buscar 45 dB
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-950 border border-blue-200">
                        Reducción aérea ≥ 45 dB(A)
                      </span>
                    </div>
                  </div>

                  {/* N° 3 Uniones y encuentros */}
                  <div className="px-3.5 py-2">
                    <div className="text-xs font-semibold text-slate-900 leading-snug">
                      <span className="font-mono text-slate-500 mr-1">(3)</span>
                      Uniones y encuentros entre distinta materialidad
                    </div>
                    <div className="text-[10.5px] text-slate-600 mt-0.5 leading-snug">
                      Deben cumplir las mismas disposiciones de los números (1) y (2) (≥ 45 dB(A) y ≤ 75 dB impacto según corresponda).
                    </div>
                  </div>
                </div>
              </div>

              {/* Exenciones Art. 4.1.6 inciso final */}
              <div className="border border-slate-200 bg-slate-50/80 rounded-lg p-3 space-y-1">
                <div className="text-[11px] font-bold text-slate-800">
                  Exenciones (Art. 4.1.6 inciso final)
                </div>
                <p className="text-[10.5px] text-slate-600 leading-snug">
                  <strong>Ventanas, puertas y estructura de techumbre</strong> están exentas, salvo en <strong>techumbre habitable</strong>, donde las exigencias aplican sólo a los muros medianeros o divisorios que separen unidades de vivienda.
                </p>
              </div>

              {/* Acreditación Art. 4.1.6 N° 4 */}
              <div className="border border-slate-200 rounded-lg p-3 space-y-1.5 bg-white">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  Acreditación de cumplimiento (Art. 4.1.6 N° 4)
                </div>
                <ul className="space-y-1 text-[10.5px] text-slate-600 leading-snug list-disc pl-4">
                  <li>
                    <strong className="text-slate-800">A. Listado Oficial MINVU:</strong> Solución inscrita en el Listado Oficial de Soluciones Constructivas para Aislamiento Acústico.
                  </li>
                  <li>
                    <strong className="text-slate-800">B.1 Informe de Ensayo</strong> (Laboratorio D.S. N° 10/2002): Aéreo <strong>NCh 2786 / ISO 717-1</strong>; Impacto <strong>ISO 140-6 / ISO 717-2</strong>.
                  </li>
                  <li>
                    <strong className="text-slate-800">B.2 Informe de Inspección</strong> (Consultor D.S. N° 135/1978 Subesp. Acústica o Lab. D.S. N° 10/2002): Aéreo aparente <strong>NCh 2785 / ISO 717-1</strong>; Impacto <strong>ISO 140-7 / ISO 717-2</strong>.
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <div className="border border-slate-200 bg-slate-50 rounded-lg p-3.5 space-y-1">
              <div className="text-xs font-bold text-slate-800">
                Art. 4.1.6 — No exigible para vivienda aislada
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Sin unidades de vivienda adosadas/superpuestas ni recintos no habitables contiguos, no aplican los mínimos de 45 dB(A) y 75 dB del Art. 4.1.6.
              </p>
            </div>
          )}
        </>
      ) : (
        /* Non-habitacional: Art. 4.1.6 does not directly apply */
        <div className="border border-slate-200 bg-slate-50 rounded-lg p-3.5 space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Artículo 4.1.6 OGUC
          </div>
          <div className="text-xs font-bold text-slate-900">
            No aplica exigencia habitacional de 45 dB(A) / 75 dB
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Las exigencias del Art. 4.1.6 rigen exclusivamente para elementos que separen o dividan <strong>unidades de vivienda</strong> (edificio colectivo, edificaciones continuas o pareadas, o contiguas a recintos no habitables).
          </p>
        </div>
      )}

      {/* Art. 4.1.5 Classification Card (always relevant per destination) */}
      <div className={`border rounded-lg p-3.5 space-y-2 ${groupStyle.border} ${groupStyle.bg}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
              Clasificación acústica · Art. 4.1.5 OGUC
            </div>
            <div className={`text-xs font-bold mt-0.5 ${groupStyle.text}`}>
              {rule.groupTitle}
            </div>
          </div>
          <span
            className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border shrink-0 ${groupStyle.badge}`}
          >
            Grupo {rule.group415}
          </span>
        </div>

        <p className="text-[11px] text-slate-700 leading-snug">{rule.groupSummary}</p>

        <div className="pt-1.5 border-t border-slate-900/10 text-[11px] text-slate-800 leading-snug">
          <strong>Exigencia:</strong> {rule.normativeObligation}
        </div>

        {rule.extraNote && (
          <div className="flex items-start gap-1.5 bg-white/80 border border-slate-200/80 rounded p-2 text-[10.5px] text-slate-700 leading-snug">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>{rule.extraNote}</span>
          </div>
        )}
      </div>
    </div>
  );
}
