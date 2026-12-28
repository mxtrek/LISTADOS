import { useRef, useState, type ChangeEvent } from 'react';
import {
  Bookmark,
  Copy,
  Download,
  FolderOpen,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AssemblySpec, ExternalReportData, SavedAssembly } from '../types/assembly';
import {
  CORE_MAP,
  INSULATION_MAP,
  cloneFreeLayer,
  computeTotalThicknessMm,
  formatBoardsSummary,
} from '../data/catalogOptions';

interface SavedAssembliesProps {
  items: SavedAssembly[];
  onLoad: (entry: SavedAssembly) => void;
  onShare?: (spec: AssemblySpec) => void;
  onDuplicate: (entry: SavedAssembly) => void;
  onDelete: (id: string) => void;
  onImport: (imported: SavedAssembly[]) => void;
  onGoBuilder: () => void;
}

const EXPORT_FORMAT = 'soluciones-constructivas-detalle';

function slugifyFileName(raw: string): string {
  const clean = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return clean || 'detalle-constructivo';
}

function triggerJsonDownload(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function isValidSpec(candidate: unknown): candidate is AssemblySpec {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.name === 'string' &&
    typeof obj.coreType === 'string' &&
    Array.isArray(obj.faceABoards) &&
    Array.isArray(obj.faceBBoards)
  );
}

function normalizeImportedEntry(raw: unknown, idx: number): SavedAssembly | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const hasSpec = isValidSpec(obj.spec);
  const baseSpec = hasSpec ? (obj.spec as AssemblySpec) : isValidSpec(obj) ? (obj as AssemblySpec) : null;
  if (!baseSpec) return null;

  const uniqueId = `det-imp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
  const clonedSpec: AssemblySpec = {
    ...baseSpec,
    id: uniqueId,
    faceABoards: baseSpec.faceABoards.map((b) => ({ ...b })),
    faceBBoards: baseSpec.faceBBoards.map((b) => ({ ...b })),
    freeLayers: Array.isArray(baseSpec.freeLayers)
      ? baseSpec.freeLayers.map((l) => cloneFreeLayer(l, true))
      : undefined,
  };

  const savedAt =
    hasSpec && typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString();

  return {
    spec: clonedSpec,
    savedAt,
    topFireCode: hasSpec && typeof obj.topFireCode === 'string' ? obj.topFireCode : undefined,
    topFireRating: hasSpec && typeof obj.topFireRating === 'string' ? obj.topFireRating : undefined,
    topFireScore: hasSpec && typeof obj.topFireScore === 'number' ? obj.topFireScore : undefined,
    topAcousticCode:
      hasSpec && typeof obj.topAcousticCode === 'string' ? obj.topAcousticCode : undefined,
    topAcousticMetric:
      hasSpec && typeof obj.topAcousticMetric === 'string' ? obj.topAcousticMetric : undefined,
    topAcousticScore:
      hasSpec && typeof obj.topAcousticScore === 'number' ? obj.topAcousticScore : undefined,
    thermalU: hasSpec && typeof obj.thermalU === 'number' ? obj.thermalU : undefined,
    thermalRt: hasSpec && typeof obj.thermalRt === 'number' ? obj.thermalRt : undefined,
    sdTotalM:
      hasSpec && (typeof obj.sdTotalM === 'number' || obj.sdTotalM === 'inf' || obj.sdTotalM === null)
        ? obj.sdTotalM
        : undefined,
    printTitle: hasSpec && typeof obj.printTitle === 'string' ? obj.printTitle : undefined,
    externalReport:
      hasSpec && obj.externalReport && typeof obj.externalReport === 'object'
        ? (obj.externalReport as ExternalReportData)
        : undefined,
  };
}

export function SavedAssemblies({
  items,
  onLoad,
  onShare,
  onDuplicate,
  onDelete,
  onImport,
  onGoBuilder,
}: SavedAssembliesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const showFeedback = (kind: 'ok' | 'error', text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const handleExportOne = (entry: SavedAssembly) => {
    const filename = `${slugifyFileName(entry.spec.name)}.json`;
    triggerJsonDownload(filename, {
      format: EXPORT_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      entry,
    });
    showFeedback('ok', `Exportado «${entry.spec.name}».`);
  };

  const handleExportAll = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`detalles-guardados-${stamp}.json`, {
      format: EXPORT_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      items,
    });
    showFeedback('ok', `Exportados ${items.length} detalles.`);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      let candidates: unknown[] = [];

      if (Array.isArray(parsed)) {
        candidates = parsed;
      } else if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.items)) {
          candidates = obj.items;
        } else if (obj.entry) {
          candidates = [obj.entry];
        } else {
          candidates = [parsed];
        }
      }

      const normalized = candidates
        .map((c, idx) => normalizeImportedEntry(c, idx))
        .filter((x): x is SavedAssembly => x !== null);

      if (normalized.length === 0) {
        showFeedback('error', 'El archivo no contiene una solución constructiva válida.');
        return;
      }

      onImport(normalized);
      showFeedback(
        'ok',
        normalized.length === 1
          ? `Se cargó «${normalized[0].spec.name}» desde el archivo.`
          : `Se cargaron ${normalized.length} detalles desde el archivo.`
      );
    } catch {
      showFeedback('error', 'No se pudo leer el archivo JSON seleccionado.');
    }
  };

  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".json,application/json"
      onChange={handleFileChange}
      className="hidden"
    />
  );

  if (items.length === 0) {
    return (
      <div className="space-y-3">
        {hiddenFileInput}
        {feedback && (
          <div
            className={`px-3.5 py-2 text-xs font-medium rounded border ${
              feedback.kind === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.text}
          </div>
        )}
        <div className="bg-white border border-slate-200 rounded-md px-6 py-16 text-center">
          <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold uppercase tracking-wide text-slate-900">
            Aún no tienes detalles guardados
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5">
            Configura un tabique o muro en el configurador y pulsa «Guardar detalle», o carga una
            solución exportada desde un archivo local.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onGoBuilder}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
            >
              Ir al configurador
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Cargar desde archivo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {hiddenFileInput}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900">
            Detalles guardados
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {items.length} {items.length === 1 ? 'ficha almacenada' : 'fichas almacenadas'} localmente en este equipo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Cargar desde archivo
          </button>
          {items.length > 1 && (
            <button
              type="button"
              onClick={handleExportAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar todos
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`px-3.5 py-2 text-xs font-medium rounded border ${
            feedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-3">
        {items.map((entry) => {
          const { spec } = entry;
          const totalMm = computeTotalThicknessMm(spec);
          const dateLabel = new Date(entry.savedAt).toLocaleDateString('es-CL', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          });

          return (
            <div
              key={spec.id}
              className="bg-white border border-slate-200 rounded-md p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-medium text-slate-500">
                        e = {totalMm} mm
                      </span>
                      {spec.mode === 'libres' && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-[11px] font-medium text-slate-500">
                            Capas libres
                          </span>
                        </>
                      )}
                      {entry.externalReport &&
                        (entry.externalReport.therm?.enabled ||
                          entry.externalReport.ditec?.enabled) && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono text-[10px] font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded px-1.5 py-0.2">
                              {[
                                entry.externalReport.therm?.enabled ? 'THERM' : null,
                                entry.externalReport.ditec?.enabled ? 'DITEC' : null,
                              ]
                                .filter(Boolean)
                                .join(' + ')}
                            </span>
                          </>
                        )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 mt-1 leading-snug">
                      {spec.name}
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {dateLabel}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                  {spec.mode === 'libres' ? (
                    <div>
                      <span className="font-medium text-slate-700">Capas libres:</span>{' '}
                      {(spec.freeLayers ?? []).length} capas
                      {(spec.freeLayers ?? []).length > 0
                        ? ` (${(spec.freeLayers ?? [])
                            .slice(0, 4)
                            .map((l) => `${l.name} ${l.thicknessMm}mm`)
                            .join(' + ')}${(spec.freeLayers ?? []).length > 4 ? '…' : ''})`
                        : ''}
                    </div>
                  ) : (
                    <>
                      <div>
                        <span className="font-medium text-slate-700">Núcleo:</span>{' '}
                        {CORE_MAP[spec.coreType]?.shortLabel} {spec.coreDepthMm > 0 ? `${spec.coreDepthMm} mm` : ''}
                      </div>
                      <div>
                        <span className="font-medium text-slate-700">Placas:</span>{' '}
                        A: {formatBoardsSummary(spec.faceABoards)} · B: {formatBoardsSummary(spec.faceBBoards)}
                      </div>
                      <div>
                        <span className="font-medium text-slate-700">Aislación:</span>{' '}
                        {INSULATION_MAP[spec.insulationType]?.shortLabel}
                        {spec.insulationThicknessMm > 0 ? ` ${spec.insulationThicknessMm} mm` : ''}
                        {spec.eifsThicknessMm ? ` + EIFS ${spec.eifsThicknessMm} mm` : ''}
                      </div>
                    </>
                  )}
                </div>

                {(spec.mode !== 'libres' ||
                  (entry.thermalU !== undefined && entry.thermalRt !== undefined)) && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    {entry.thermalU !== undefined && entry.thermalRt !== undefined && (
                      <span className="font-mono font-semibold text-emerald-700">
                        U {entry.thermalU.toFixed(2)} · Rt {entry.thermalRt.toFixed(2)}
                      </span>
                    )}
                    {spec.mode !== 'libres' && (
                      <>
                        <span className="font-mono font-semibold text-amber-700">
                          Fuego: {entry.topFireRating ?? '—'}
                          {entry.topFireCode ? ` (${entry.topFireCode})` : ''}
                        </span>
                        <span className="font-mono font-semibold text-blue-700">
                          Acústico: {entry.topAcousticMetric ?? '—'}
                          {entry.topAcousticCode ? ` (${entry.topAcousticCode})` : ''}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onLoad(entry)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Cargar
                </button>
                {onShare && (
                  <button
                    type="button"
                    onClick={() => onShare(spec)}
                    title="Generar enlace editable para compartir"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Compartir
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleExportOne(entry)}
                  title="Exportar esta solución a un archivo JSON"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(entry)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(spec.id)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-500 bg-white border border-slate-200 rounded hover:text-red-700 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                  aria-label="Eliminar detalle guardado"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
