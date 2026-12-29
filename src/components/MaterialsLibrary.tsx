import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { FreeLayerHatch, VaporValue } from '../types/assembly';
import { FREE_LAYER_HATCH_MAP, FREE_LAYER_HATCH_OPTIONS } from '../data/catalogOptions';
import {
  FREE_MATERIALS_LIBRARY,
  MATERIAL_SOURCE_PDFS,
  formatSdM,
  formatVaporMu,
  getCombinedMaterials,
  getMaterialSourceInfo,
  sanitizeSourceUrl,
  type DitecMaterialEntry,
  type MaterialLibraryGroup,
} from '../data/ditecMaterials';
import {
  parseImportedMaterialsJson,
  triggerCustomMaterialsDownload,
} from '../utils/customMaterials';

interface MaterialsLibraryProps {
  customMaterials: DitecMaterialEntry[];
  onSaveCustom: (material: DitecMaterialEntry) => void;
  onDeleteCustom: (id: string) => void;
  onImportCustom: (imported: DitecMaterialEntry[]) => void;
}

type ThermalMode = 'lambda' | 'r' | 'exempt';
type VaporMode = 'mu' | 'sd' | 'none';

interface FormState {
  id: string | null;
  name: string;
  hatch: FreeLayerHatch;
  defaultThicknessMm: string;
  thermalMode: ThermalMode;
  lambdaWmK: string;
  thermalR: string;
  vaporMode: VaporMode;
  vaporMu: string;
  vaporMuInf: boolean;
  vaporMuWet: string;
  vaporSdM: string;
  densityLabel: string;
  source: string;
  sourceUrl: string;
  note: string;
}

const EMPTY_FORM: FormState = {
  id: null,
  name: '',
  hatch: 'batting',
  defaultThicknessMm: '50',
  thermalMode: 'lambda',
  lambdaWmK: '0.040',
  thermalR: '0',
  vaporMode: 'mu',
  vaporMu: '1',
  vaporMuInf: false,
  vaporMuWet: '',
  vaporSdM: '0.2',
  densityLabel: '',
  source: '',
  sourceUrl: '',
  note: '',
};

function materialToForm(mat: DitecMaterialEntry, asNewCopy = false): FormState {
  const thermalMode: ThermalMode = mat.hygroExempt
    ? 'exempt'
    : mat.lambdaWmK !== null && mat.lambdaWmK !== undefined
    ? 'lambda'
    : 'r';

  const vaporMode: VaporMode =
    mat.vaporSdM !== null && mat.vaporSdM !== undefined
      ? 'sd'
      : mat.vaporMu !== null && mat.vaporMu !== undefined
      ? 'mu'
      : 'none';

  return {
    id: asNewCopy ? null : mat.id,
    name: asNewCopy ? `${mat.defaultName} (copia)` : mat.defaultName,
    hatch: mat.hatch,
    defaultThicknessMm: String(mat.defaultThicknessMm),
    thermalMode,
    lambdaWmK:
      mat.lambdaWmK !== null && mat.lambdaWmK !== undefined ? String(mat.lambdaWmK) : '0.040',
    thermalR:
      mat.thermalR !== null && mat.thermalR !== undefined ? String(mat.thermalR) : '0',
    vaporMode,
    vaporMu: typeof mat.vaporMu === 'number' ? String(mat.vaporMu) : '1',
    vaporMuInf: mat.vaporMu === 'inf',
    vaporMuWet: typeof mat.vaporMuWet === 'number' ? String(mat.vaporMuWet) : '',
    vaporSdM:
      mat.vaporSdM !== null && mat.vaporSdM !== undefined ? String(mat.vaporSdM) : '0.2',
    densityLabel: mat.densityLabel ?? '',
    source: mat.isCustom ? mat.source ?? '' : getMaterialSourceInfo(mat).label,
    sourceUrl: mat.isCustom ? mat.sourceUrl ?? '' : '',
    note: mat.note ?? '',
  };
}

function parsePositiveFloat(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) return null;
  const val = Number(normalized);
  return Number.isFinite(val) ? val : null;
}

export function MaterialsLibrary({
  customMaterials,
  onSaveCustom,
  onDeleteCustom,
  onImportCustom,
}: MaterialsLibraryProps) {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'TODAS' | MaterialLibraryGroup>('TODAS');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allMaterials = useMemo(
    () => getCombinedMaterials(customMaterials),
    [customMaterials]
  );

  const groupCounts = useMemo(() => {
    const counts = new Map<MaterialLibraryGroup, number>();
    for (const m of allMaterials) {
      counts.set(m.group, (counts.get(m.group) ?? 0) + 1);
    }
    return counts;
  }, [allMaterials]);

  const filterGroups: MaterialLibraryGroup[] = [
    'Materiales propios',
    'Estructuras con cavidad',
    'Cámara de aire (NCh 853 / NCh 1973)',
    'DITEC (nov. 2025)',
    'Biblioteca de usuario',
    'ISO 10456 — Tabla 3',
    'ISO 10456 — Tabla 5 (Sd)',
  ];

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMaterials.filter((m) => {
      if (groupFilter !== 'TODAS' && m.group !== groupFilter) return false;
      if (!q) return true;
      const src = getMaterialSourceInfo(m);
      return (
        m.label.toLowerCase().includes(q) ||
        m.defaultName.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        (m.note ?? '').toLowerCase().includes(q) ||
        (m.densityLabel ?? '').toLowerCase().includes(q) ||
        src.label.toLowerCase().includes(q)
      );
    });
  }, [allMaterials, groupFilter, search]);

  const openNewModal = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (mat: DitecMaterialEntry) => {
    setForm(materialToForm(mat, false));
    setFormError(null);
    setIsModalOpen(true);
  };

  const openCopyModal = (mat: DitecMaterialEntry) => {
    setForm(materialToForm(mat, true));
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    if (!cleanName) {
      setFormError('Ingresa un nombre para el material.');
      return;
    }
    const thickness = parsePositiveFloat(form.defaultThicknessMm);
    if (thickness === null || thickness <= 0) {
      setFormError('Ingresa un espesor válido mayor que 0 mm.');
      return;
    }

    let lambdaWmK: number | null = null;
    let thermalR: number | null = null;
    let hygroExempt = false;

    if (form.thermalMode === 'lambda') {
      const lam = parsePositiveFloat(form.lambdaWmK);
      if (lam === null || lam <= 0) {
        setFormError('Ingresa una conductividad térmica λ válida mayor que 0.');
        return;
      }
      lambdaWmK = lam;
    } else if (form.thermalMode === 'r') {
      const rVal = parsePositiveFloat(form.thermalR);
      if (rVal === null || rVal < 0) {
        setFormError('Ingresa una resistencia térmica R válida (0 o mayor).');
        return;
      }
      thermalR = rVal;
    } else {
      hygroExempt = true;
    }

    let vaporMu: VaporValue = null;
    let vaporMuWet: VaporValue = null;
    let vaporSdM: number | null = null;

    if (!hygroExempt) {
      if (form.vaporMode === 'mu') {
        if (form.vaporMuInf) {
          vaporMu = 'inf';
          vaporMuWet = 'inf';
        } else {
          const mu = parsePositiveFloat(form.vaporMu);
          if (mu === null || mu < 0) {
            setFormError('Ingresa un factor μ válido (0 o mayor) o marca barrera infinita (∞).');
            return;
          }
          vaporMu = mu;
          if (form.vaporMuWet.trim()) {
            const muW = parsePositiveFloat(form.vaporMuWet);
            if (muW === null || muW < 0) {
              setFormError('Ingresa un valor válido para μ húmedo o déjalo vacío.');
              return;
            }
            vaporMuWet = muW;
          }
        }
      } else if (form.vaporMode === 'sd') {
        const sd = parsePositiveFloat(form.vaporSdM);
        if (sd === null || sd < 0) {
          setFormError('Ingresa un valor de Sd válido (0 o mayor).');
          return;
        }
        vaporSdM = sd;
      }
    }

    const rawUrl = form.sourceUrl.trim();
    const safeUrl = rawUrl ? sanitizeSourceUrl(rawUrl) : undefined;
    if (rawUrl && !safeUrl) {
      setFormError('El enlace debe comenzar con https:// o http://.');
      return;
    }

    const id =
      form.id ?? `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    const entry: DitecMaterialEntry = {
      id,
      label: cleanName,
      defaultName: cleanName,
      group: 'Materiales propios',
      hatch: form.hatch,
      defaultThicknessMm: Math.round(thickness * 100) / 100,
      lambdaWmK,
      thermalR,
      vaporMu,
      vaporMuWet,
      vaporSdM,
      densityLabel: form.densityLabel.trim() || undefined,
      hygroExempt,
      source: form.source.trim() || undefined,
      sourceUrl: safeUrl,
      note: form.note.trim() || undefined,
      isCustom: true,
      savedAt: new Date().toISOString(),
    };

    onSaveCustom(entry);
    setIsModalOpen(false);
    setFormError(null);
    setImportFeedback({
      kind: 'ok',
      text: form.id
        ? `Material «${entry.defaultName}» actualizado y disponible en Capas libres.`
        : `Material «${entry.defaultName}» guardado en Materiales propios y disponible en Capas libres.`,
    });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = parseImportedMaterialsJson(parsed);
      if (imported.length === 0) {
        setImportFeedback({
          kind: 'err',
          text: 'El archivo JSON no contiene materiales válidos.',
        });
        return;
      }
      onImportCustom(imported);
      setGroupFilter('Materiales propios');
      setImportFeedback({
        kind: 'ok',
        text: `Se importaron ${imported.length} ${imported.length === 1 ? 'material propio' : 'materiales propios'} desde «${file.name}».`,
      });
    } catch {
      setImportFeedback({
        kind: 'err',
        text: 'No se pudo leer el archivo JSON. Verifica que el formato sea válido.',
      });
    }
  };

  const formatThermalCell = (m: DitecMaterialEntry): string => {
    if (m.hygroExempt) return 'Exento §1.3';
    if (m.variableAirR) return 'R variable (NCh 853)';
    if (m.lambdaWmK !== null && m.lambdaWmK !== undefined) {
      return `λ = ${m.lambdaWmK.toFixed(m.lambdaWmK < 0.1 ? 4 : m.lambdaWmK < 1 ? 3 : 2).replace('.', ',')} W/mK`;
    }
    if (m.thermalR !== null && m.thermalR !== undefined) {
      return `R = ${m.thermalR.toFixed(2).replace('.', ',')} m²K/W`;
    }
    return '—';
  };

  const formatVaporCell = (m: DitecMaterialEntry): string => {
    if (m.hygroExempt) return 'Exento';
    if (m.vaporSdM !== null && m.vaporSdM !== undefined) {
      return `Sd = ${formatSdM(m.vaporSdM)} m`;
    }
    if (m.vaporMu !== null && m.vaporMu !== undefined) {
      const base = `μ = ${formatVaporMu(m.vaporMu)}`;
      if (
        typeof m.vaporMu === 'number' &&
        typeof m.vaporMuWet === 'number' &&
        m.vaporMuWet !== m.vaporMu
      ) {
        return `${base} (húm. ${formatVaporMu(m.vaporMuWet)})`;
      }
      return base;
    }
    return '—';
  };

  return (
    <div className="space-y-5">
      {/* Header & actions */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900">
            Biblioteca de materiales y fuentes
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {FREE_MATERIALS_LIBRARY.length} materiales base cargados desde fuentes normativas
            {customMaterials.length > 0
              ? ` + ${customMaterials.length} ${customMaterials.length === 1 ? 'material propio' : 'materiales propios'}`
              : ''}
            . Los materiales propios se guardan en este navegador y quedan disponibles al instante
            en Capas libres y en el importador DXF.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar JSON
          </button>
          <button
            type="button"
            disabled={customMaterials.length === 0}
            onClick={() => triggerCustomMaterialsDownload(customMaterials)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar propios
          </button>
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo material
          </button>
        </div>
      </div>

      {/* Feedback notice */}
      {importFeedback && (
        <div
          className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded border text-xs ${
            importFeedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <span>{importFeedback.text}</span>
          <button
            type="button"
            onClick={() => setImportFeedback(null)}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Official source documents */}
      <div className="grid md:grid-cols-3 gap-3">
        <a
          href={MATERIAL_SOURCE_PDFS.ditec}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-md p-3.5 hover:border-blue-400 transition-colors flex flex-col justify-between gap-2"
        >
          <div>
            <div className="flex items-center justify-between">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span className="font-mono text-[10px] font-semibold text-emerald-700">
                Nov. 2025
              </span>
            </div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-900 mt-1.5">
              Planilla de materiales DITEC
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
              Valores de conductividad térmica λ (NCh 853.2021) y factor de resistencia al vapor μ
              de materiales habituales en Chile.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
            Abrir PDF fuente <ArrowUpRight className="w-3 h-3" />
          </span>
        </a>

        <a
          href={MATERIAL_SOURCE_PDFS.res1802}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-md p-3.5 hover:border-blue-400 transition-colors flex flex-col justify-between gap-2"
        >
          <div>
            <div className="flex items-center justify-between">
              <FileText className="w-4 h-4 text-blue-700" />
              <span className="font-mono text-[10px] font-semibold text-blue-700">
                MINVU · ISO 10456
              </span>
            </div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-900 mt-1.5">
              Res. Ex. 1802 · ISO 10456 / NCh 853
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
              Condiciones de cálculo de condensación, cámaras de aire (NCh 853 / 1973), Tabla 3 (λ,
              μ) y Tabla 5 (Sd).
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
            Abrir PDF fuente <ArrowUpRight className="w-3 h-3" />
          </span>
        </a>

        <a
          href={MATERIAL_SOURCE_PDFS.cieloOmega}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-md p-3.5 hover:border-blue-400 transition-colors flex flex-col justify-between gap-2"
        >
          <div>
            <div className="flex items-center justify-between">
              <Layers className="w-4 h-4 text-slate-700" />
              <span className="font-mono text-[10px] font-semibold text-slate-600">
                CAD / Ficha
              </span>
            </div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-900 mt-1.5">
              Perfiles cielo omega 35R y 40R
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
              Geometría y espesores de acero galvanizado utilizados para el perfil 35R (35 mm) y
              40R (18 mm).
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
            Abrir PDF fuente <ArrowUpRight className="w-3 h-3" />
          </span>
        </a>
      </div>

      {/* Search & group filter */}
      <div className="bg-white border border-slate-200 rounded-md p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, grupo, densidad o fuente..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <span className="font-mono text-[11px] text-slate-500 shrink-0">
            {filteredMaterials.length} de {allMaterials.length} materiales
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setGroupFilter('TODAS')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
              groupFilter === 'TODAS'
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Todos ({allMaterials.length})
          </button>
          {filterGroups.map((grp) => {
            const count = groupCounts.get(grp) ?? 0;
            const active = groupFilter === grp;
            const isOwn = grp === 'Materiales propios';
            return (
              <button
                key={grp}
                type="button"
                onClick={() => setGroupFilter(grp)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                  active
                    ? isOwn
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'bg-blue-700 border-blue-700 text-white'
                    : isOwn
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {grp} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Materials table */}
      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        {filteredMaterials.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700">
              {groupFilter === 'Materiales propios' && customMaterials.length === 0
                ? 'Aún no has creado materiales propios.'
                : 'No se encontraron materiales con ese filtro.'}
            </p>
            {groupFilter === 'Materiales propios' && customMaterials.length === 0 && (
              <button
                type="button"
                onClick={openNewModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar mi primer material
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[780px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-3 py-2">Material</th>
                  <th className="text-left font-semibold px-3 py-2">Grupo</th>
                  <th className="text-right font-semibold px-3 py-2">e def.</th>
                  <th className="text-left font-semibold px-3 py-2">Propiedad térmica</th>
                  <th className="text-left font-semibold px-3 py-2">Vapor (μ / Sd)</th>
                  <th className="text-left font-semibold px-3 py-2">Densidad</th>
                  <th className="text-left font-semibold px-3 py-2">Fuente</th>
                  <th className="text-right font-semibold px-3 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredMaterials.map((mat) => {
                  const src = getMaterialSourceInfo(mat);
                  const hatchOpt = FREE_LAYER_HATCH_MAP[mat.hatch];
                  const isOwn = Boolean(mat.isCustom || mat.group === 'Materiales propios');
                  const confirmingDelete = pendingDeleteId === mat.id;
                  return (
                    <tr
                      key={mat.id}
                      className={isOwn ? 'bg-emerald-50/30 hover:bg-emerald-50/60' : 'hover:bg-slate-50/70'}
                    >
                      <td className="px-3 py-2 align-top">
                        <div className="font-semibold text-slate-900">{mat.defaultName}</div>
                        <div className="text-[10.5px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="inline-block w-2 h-2 rounded-sm border border-slate-300"
                              style={{ backgroundColor: hatchOpt?.stroke ?? '#64748b' }}
                            />
                            {hatchOpt?.label ?? mat.hatch}
                          </span>
                          {mat.note && <span className="text-slate-400">· {mat.note}</span>}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top whitespace-nowrap">
                        <span
                          className={`text-[10.5px] font-medium ${
                            isOwn ? 'text-emerald-800 font-semibold' : 'text-slate-600'
                          }`}
                        >
                          {mat.group}
                        </span>
                      </td>
                      <td className="px-3 py-2 align-top text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {mat.defaultThicknessMm} mm
                        {mat.fixedThicknessMm !== undefined && (
                          <span className="block text-[9.5px] text-slate-400">fijo</span>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top font-mono text-[11px] text-slate-800 whitespace-nowrap">
                        {formatThermalCell(mat)}
                      </td>
                      <td className="px-3 py-2 align-top font-mono text-[11px] text-slate-700 whitespace-nowrap">
                        {formatVaporCell(mat)}
                      </td>
                      <td className="px-3 py-2 align-top font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {mat.densityLabel || '—'}
                      </td>
                      <td className="px-3 py-2 align-top max-w-[230px]">
                        {src.url ? (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-start gap-1 text-[11px] font-medium text-blue-700 hover:underline leading-snug"
                          >
                            <span>{src.label}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0 mt-0.5" />
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-600 leading-snug">{src.label}</span>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top text-right whitespace-nowrap">
                        {isOwn ? (
                          confirmingDelete ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteCustom(mat.id);
                                  setPendingDeleteId(null);
                                }}
                                className="px-2 py-1 text-[10.5px] font-semibold text-white bg-red-600 rounded hover:bg-red-700 cursor-pointer"
                              >
                                Eliminar
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2 py-1 text-[10.5px] font-medium text-slate-600 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(mat)}
                                title="Editar material"
                                className="p-1 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openCopyModal(mat)}
                                title="Duplicar material"
                                className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(mat.id)}
                                title="Eliminar material"
                                className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )
                        ) : (
                          <button
                            type="button"
                            onClick={() => openCopyModal(mat)}
                            title="Copiar como material propio para editarlo"
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium text-slate-600 bg-white border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            Copiar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Custom Material Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-3 sm:p-4">
          <form
            onSubmit={handleSubmitForm}
            className="bg-white border border-slate-200 rounded-lg shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 sticky top-0 bg-white z-10">
              <div>
                <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900">
                  {form.id ? 'Editar material propio' : 'Nuevo material propio'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Se guarda localmente y aparece bajo «Materiales propios» en Capas libres.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-xs">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded px-3 py-2 text-[11px]">
                  {formError}
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Nombre del material *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Ej. Lana mineral marca X 50 kg/m³"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Espesor def. (mm) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={form.defaultThicknessMm}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, defaultThicknessMm: e.target.value }))
                    }
                    className="w-full font-mono px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Representación gráfica (hatch)
                  </label>
                  <select
                    value={form.hatch}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, hatch: e.target.value as FreeLayerHatch }))
                    }
                    className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    {FREE_LAYER_HATCH_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Densidad (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.densityLabel}
                    onChange={(e) => setForm((f) => ({ ...f, densityLabel: e.target.value }))}
                    placeholder="Ej. 50 kg/m³"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Thermal */}
              <div className="border border-slate-200 rounded-md p-3 space-y-2.5 bg-slate-50/50">
                <div className="font-semibold text-slate-800 text-[11px]">Propiedad térmica</div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'lambda', label: 'Conductividad λ (W/m·K)' },
                      { id: 'r', label: 'Resistencia fija R (m²·K/W)' },
                      { id: 'exempt', label: 'Exento §1.3' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, thermalMode: opt.id }))}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                        form.thermalMode === opt.id
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {form.thermalMode === 'lambda' && (
                  <div className="max-w-[200px]">
                    <label className="block text-[10.5px] text-slate-600 mb-0.5">
                      λ (W/m·K) *
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={form.lambdaWmK}
                      onChange={(e) => setForm((f) => ({ ...f, lambdaWmK: e.target.value }))}
                      placeholder="0.038"
                      className="w-full font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                )}
                {form.thermalMode === 'r' && (
                  <div className="max-w-[200px]">
                    <label className="block text-[10.5px] text-slate-600 mb-0.5">
                      R fija (m²·K/W) * (0 para films)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={form.thermalR}
                      onChange={(e) => setForm((f) => ({ ...f, thermalR: e.target.value }))}
                      placeholder="0"
                      className="w-full font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                )}
                {form.thermalMode === 'exempt' && (
                  <p className="text-[11px] text-slate-600">
                    La capa se dibuja en el corte pero no participa en el cálculo térmico ni de
                    condensación según Res. Ex. 1802 §1.3.
                  </p>
                )}
              </div>

              {/* Vapor */}
              {form.thermalMode !== 'exempt' && (
                <div className="border border-slate-200 rounded-md p-3 space-y-2.5 bg-slate-50/50">
                  <div className="font-semibold text-slate-800 text-[11px]">
                    Resistencia a la difusión de vapor
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'mu', label: 'Factor μ (-)' },
                        { id: 'sd', label: 'Espesor equivalente Sd (m)' },
                        { id: 'none', label: 'Sin dato' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, vaporMode: opt.id }))}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                          form.vaporMode === opt.id
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {form.vaporMode === 'mu' && (
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.vaporMuInf}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, vaporMuInf: e.target.checked }))
                          }
                          className="rounded border-slate-300"
                        />
                        Barrera impermeable al vapor (μ = ∞)
                      </label>
                      {!form.vaporMuInf && (
                        <div className="grid grid-cols-2 gap-3 max-w-sm">
                          <div>
                            <label className="block text-[10.5px] text-slate-600 mb-0.5">
                              μ seco *
                            </label>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={form.vaporMu}
                              onChange={(e) =>
                                setForm((f) => ({ ...f, vaporMu: e.target.value }))
                              }
                              className="w-full font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                            />
                          </div>
                          <div>
                            <label className="block text-[10.5px] text-slate-600 mb-0.5">
                              μ húmedo (opcional)
                            </label>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={form.vaporMuWet}
                              onChange={(e) =>
                                setForm((f) => ({ ...f, vaporMuWet: e.target.value }))
                              }
                              placeholder="Igual a μ"
                              className="w-full font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {form.vaporMode === 'sd' && (
                    <div className="max-w-[200px]">
                      <label className="block text-[10.5px] text-slate-600 mb-0.5">
                        Sd (m) *
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={form.vaporSdM}
                        onChange={(e) => setForm((f) => ({ ...f, vaporSdM: e.target.value }))}
                        placeholder="0.2"
                        className="w-full font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Source & note */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Fuente / ficha técnica (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.source}
                    onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                    placeholder="Ej. Ficha técnica Volcán 2026"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Enlace de la fuente (opcional)
                  </label>
                  <input
                    type="url"
                    value={form.sourceUrl}
                    onChange={(e) => setForm((f) => ({ ...f, sourceUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Observación / nota (opcional)
                </label>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder="Ej. Ensayo laboratorio o aplicación recomendada"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-200 bg-slate-50 sticky bottom-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
              >
                {form.id ? 'Guardar cambios' : 'Guardar material'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
