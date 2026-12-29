import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  FileSpreadsheet,
  FileText,
  Flame,
  FlipHorizontal2,
  Image as ImageIcon,
  Loader2,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AssemblySpec,
  BuildingElementPosition,
  DitecCondensationStatus,
  ExternalReportData,
} from '../types/assembly';
import {
  createDefaultExternalReport,
  parseDitecPdfFile,
  parseThermReportFile,
  readFileAsDataUrl,
  renderPdfPageToDataUrl,
  type ThermParseCandidate,
} from '../utils/externalPdfParser';
import { autoCropThermalImage } from '../utils/thermalImageCrop';
import { buildDefaultWallTitle } from './PrintTitleModal';
import { computeHygrothermalAnalysis, resolveClimate } from '../data/hygrothermal';
import {
  BUILDING_POSITION_MAP,
  BUILDING_POSITION_OPTIONS,
  inferPositionFromSpec,
  type ProjectMeta,
} from '../utils/projectPositions';

interface ExternalReportModalProps {
  spec: AssemblySpec;
  initialData: ExternalReportData | null;
  existingProjects?: ProjectMeta[];
  onCancel: () => void;
  onApply: (data: ExternalReportData | null) => void;
  onApplyAndPrint: (data: ExternalReportData) => void;
  onSaveFullReport?: (data: ExternalReportData | null) => void;
}

const COND_OPTIONS: { value: DitecCondensationStatus; label: string }[] = [
  { value: 'auto', label: 'Usar cálculo interno' },
  { value: 'no_condensa', label: 'No condensa' },
  { value: 'riesgo_moho', label: 'Riesgo de moho' },
  { value: 'condensa', label: 'Condensa' },
  { value: 'exento', label: 'Exento §1.3' },
];

export function ExternalReportModal({
  spec,
  initialData,
  existingProjects = [],
  onCancel,
  onApply,
  onApplyAndPrint,
  onSaveFullReport,
}: ExternalReportModalProps) {
  const defaultTitle = useMemo(() => buildDefaultWallTitle(spec), [spec]);
  const [draft, setDraft] = useState<ExternalReportData>(() => {
    if (initialData) {
      return {
        ...initialData,
        title: initialData.title || defaultTitle,
        therm: { ...initialData.therm },
        ditec: { ...initialData.ditec },
      };
    }
    return createDefaultExternalReport(defaultTitle);
  });

  const [thermLoading, setThermLoading] = useState(false);
  const [thermError, setThermError] = useState<string | null>(null);
  const [thermCandidates, setThermCandidates] = useState<ThermParseCandidate[]>([]);
  const [thermReportPreview, setThermReportPreview] = useState<string | null>(null);
  const [thermReadInfo, setThermReadInfo] = useState<{
    textLength: number;
    pageCount?: number;
    isImageOnly?: boolean;
    summaryText: string;
  } | null>(null);
  const [showThermRawText, setShowThermRawText] = useState(false);
  const [thermPage, setThermPage] = useState(1);
  const thermFileRef = useRef<File | null>(null);
  const [activePasteTarget, setActivePasteTarget] = useState<'thermal' | 'ufactor'>('thermal');
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const thermalPasteBoxRef = useRef<HTMLDivElement | null>(null);
  const ufactorPasteBoxRef = useRef<HTMLDivElement | null>(null);

  const [ditecLoading, setDitecLoading] = useState(false);
  const [ditecError, setDitecError] = useState<string | null>(null);
  const [ditecDetectedNote, setDitecDetectedNote] = useState<string | null>(null);
  const [ditecReadInfo, setDitecReadInfo] = useState<{
    textLength: number;
    snippet: string;
  } | null>(null);
  const [showDitecRawText, setShowDitecRawText] = useState(false);
  const [thermCropNote, setThermCropNote] = useState<string | null>(null);
  const [positionError, setPositionError] = useState<string | null>(null);
  const positionSelectRef = useRef<HTMLSelectElement | null>(null);
  const ditecFileRef = useRef<File | null>(null);
  const suggestedPosition = useMemo(() => inferPositionFromSpec(spec), [spec]);

  const internalResult = useMemo(
    () => computeHygrothermalAnalysis(spec, resolveClimate(spec)),
    [spec]
  );

  const exemptSummary = useMemo(() => {
    if (spec.mode !== 'libres') {
      return { hasExempt: false, calcMm: 0, exemptMm: 0 };
    }
    const layers = spec.freeLayers ?? [];
    let calcMm = 0;
    let exemptMm = 0;
    for (const l of layers) {
      const mm = Math.max(0, l.thicknessMm || 0);
      if (l.hygroExempt || l.hatch === 'quadro_40x25') {
        exemptMm += mm;
      } else {
        calcMm += mm;
      }
    }
    return {
      hasExempt: exemptMm > 0 && calcMm > 0,
      calcMm: Math.round(calcMm * 10) / 10,
      exemptMm: Math.round(exemptMm * 10) / 10,
    };
  }, [spec]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const updateTherm = (patch: Partial<ExternalReportData['therm']>) => {
    setDraft((prev) => ({ ...prev, therm: { ...prev.therm, ...patch } }));
  };

  const updateDitec = (patch: Partial<ExternalReportData['ditec']>) => {
    setDraft((prev) => ({ ...prev, ditec: { ...prev.ditec, ...patch } }));
  };

  const handleThermReportUpload = async (file: File | undefined) => {
    if (!file) return;
    setThermLoading(true);
    setThermError(null);
    setThermCandidates([]);
    setThermReadInfo(null);
    setShowThermRawText(false);
    setThermPage(1);
    thermFileRef.current = file;
    try {
      const parsed = await parseThermReportFile(file);
      setThermCandidates(parsed.candidates);
      setThermReportPreview(parsed.previewImageDataUrl ?? null);
      setThermReadInfo({
        textLength: parsed.rawTextLength,
        pageCount: parsed.pageCount,
        isImageOnly: parsed.isImageOnlyPdf,
        summaryText: parsed.summaryText,
      });

      if (parsed.errorMessage) {
        setThermError(parsed.errorMessage);
      } else if (parsed.isImageOnlyPdf) {
        setThermError(
          'El PDF se cargó como imagen (sin texto seleccionable). Puedes ingresar el valor U manualmente o usar la página como imagen térmica.'
        );
      } else if (parsed.candidates.length === 0) {
        setThermError(
          'PDF leído, pero no se encontró un valor U automático. Revisa el texto extraído abajo o ingrésalo manualmente.'
        );
      }

      updateTherm({
        enabled: true,
        reportFileName: parsed.fileName,
        reportReference:
          draft.therm.reportReference?.trim() ||
          `Reporte THERM · ${parsed.fileName.replace(/\.[^.]+$/, '')}`,
        uValue: parsed.detectedU ?? draft.therm.uValue ?? null,
        rtValue:
          parsed.detectedRt ??
          (parsed.detectedU && parsed.detectedU > 0
            ? Math.round((1 / parsed.detectedU) * 1000) / 1000
            : draft.therm.rtValue ?? null),
        tempMinC: parsed.detectedTempMin ?? draft.therm.tempMinC ?? null,
        tempMaxC: parsed.detectedTempMax ?? draft.therm.tempMaxC ?? null,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setThermError(
        msg
          ? `No se pudo leer automáticamente el reporte (${msg}). Igual puedes ingresar el valor U manualmente.`
          : 'No se pudo leer automáticamente el reporte. Igual puedes ingresar el valor U manualmente.'
      );
      updateTherm({
        enabled: true,
        reportFileName: file.name,
        reportReference: draft.therm.reportReference?.trim() || `Reporte THERM · ${file.name}`,
      });
    } finally {
      setThermLoading(false);
    }
  };

  const handleThermPageChange = async (pageNum: number) => {
    setThermPage(pageNum);
    const file = thermFileRef.current;
    if (!file) return;
    setThermLoading(true);
    try {
      const rendered = await renderPdfPageToDataUrl(file, pageNum, 1400);
      setThermReportPreview(rendered.dataUrl);
      setThermReadInfo((prev) =>
        prev ? { ...prev, pageCount: rendered.pageCount } : prev
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setThermError(
        msg
          ? `No se pudo renderizar la página ${pageNum} del PDF (${msg}).`
          : `No se pudo renderizar la página ${pageNum} del PDF.`
      );
    } finally {
      setThermLoading(false);
    }
  };

  const handleUseThermPdfAsImage = () => {
    if (!thermReportPreview) return;
    const baseName = draft.therm.reportFileName || 'reporte-therm.pdf';
    updateTherm({
      enabled: true,
      imageDataUrl: thermReportPreview,
      imageFileName:
        (thermReadInfo?.pageCount ?? 1) > 1
          ? `${baseName} (pág. ${thermPage})`
          : baseName,
    });
  };

  const runThermalAutoCrop = async (rawDataUrl: string, trimPx = 0) => {
    try {
      const crop = await autoCropThermalImage(rawDataUrl, { trimPx });
      updateTherm({
        enabled: true,
        imageDataUrl: crop.croppedDataUrl,
        imageRawDataUrl: rawDataUrl,
        autoCropEnabled: crop.wasCropped || trimPx > 0,
        cropTrimPx: trimPx,
      });
      setThermCropNote(
        crop.wasCropped
          ? `Recorte automático activo: solo muro en colores (-${crop.removedPct}% bordes eliminados).`
          : 'No se detectaron bordes adicionales para recortar.'
      );
      return crop.wasCropped;
    } catch {
      updateTherm({
        enabled: true,
        imageDataUrl: rawDataUrl,
        imageRawDataUrl: rawDataUrl,
        autoCropEnabled: false,
      });
      return false;
    }
  };

  const handleThermImageUpload = async (file: File | undefined, sourceLabel?: string) => {
    if (!file) return;
    setThermError(null);
    setThermCropNote(null);
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const crop = await autoCropThermalImage(rawDataUrl, { trimPx: 0 });
      updateTherm({
        enabled: true,
        imageDataUrl: crop.croppedDataUrl,
        imageRawDataUrl: rawDataUrl,
        imageFileName: sourceLabel || file.name,
        autoCropEnabled: crop.wasCropped,
        cropTrimPx: 0,
      });
      if (crop.wasCropped) {
        setThermCropNote(
          `Recorte automático activo: solo muro en colores (-${crop.removedPct}% bordes eliminados).`
        );
        setPasteNotice(
          `Imagen térmica limpia automáticamente (solo colores, -${crop.removedPct}% bordes).`
        );
      } else {
        setPasteNotice('Imagen térmica del muro cargada.');
      }
      // Advance paste focus to U-factor screenshot if it is still empty
      if (!draft.therm.uFactorImageDataUrl) {
        setActivePasteTarget('ufactor');
      }
    } catch {
      setThermError('No se pudo cargar la imagen térmica.');
    }
  };

  const handleThermUFactorImageUpload = async (file: File | undefined, sourceLabel?: string) => {
    if (!file) return;
    setThermError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      updateTherm({
        enabled: true,
        uFactorImageDataUrl: dataUrl,
        uFactorImageFileName: sourceLabel || file.name,
      });
      setPasteNotice('Pantallazo de ventana U-factor cargado como respaldo.');
    } catch {
      setThermError('No se pudo cargar el pantallazo de la ventana U-factor.');
    }
  };

  const applyPastedBlob = async (blob: Blob, target: 'thermal' | 'ufactor') => {
    const ext = blob.type.includes('jpeg')
      ? 'jpg'
      : blob.type.includes('webp')
        ? 'webp'
        : 'png';
    const timeTag = new Date().toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const label =
      target === 'thermal'
        ? `Captura térmica (${timeTag}).${ext}`
        : `Captura U-factor (${timeTag}).${ext}`;
    const file = new File([blob], label, { type: blob.type || 'image/png' });
    if (target === 'thermal') {
      await handleThermImageUpload(file, label);
    } else {
      await handleThermUFactorImageUpload(file, label);
    }
  };

  const handlePasteButtonClick = async (target: 'thermal' | 'ufactor') => {
    setActivePasteTarget(target);
    setThermError(null);
    setPasteNotice(null);
    if (target === 'thermal') {
      thermalPasteBoxRef.current?.focus();
    } else {
      ufactorPasteBoxRef.current?.focus();
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.read) {
      try {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            await applyPastedBlob(blob, target);
            return;
          }
        }
        setPasteNotice(
          'No se detectó una imagen en el portapapeles. Toma un pantallazo y presiona Ctrl+V (o Cmd+V).'
        );
        return;
      } catch {
        // Fallback instruction when iframe/browser restricts clipboard.read()
      }
    }

    setPasteNotice(
      target === 'thermal'
        ? 'Recuadro "Imagen térmica del muro" seleccionado: presiona Ctrl+V (o Cmd+V) para pegar tu pantallazo.'
        : 'Recuadro "Ventana U-factor" seleccionado: presiona Ctrl+V (o Cmd+V) para pegar tu pantallazo.'
    );
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items || items.length === 0) return;

      const imageItem = Array.from(items).find((item) => item.type.startsWith('image/'));
      if (!imageItem) return;

      const blob = imageItem.getAsFile();
      if (!blob) return;

      e.preventDefault();
      const targetNode = e.target as Node | null;
      let target: 'thermal' | 'ufactor' = activePasteTarget;
      if (targetNode && ufactorPasteBoxRef.current?.contains(targetNode)) {
        target = 'ufactor';
      } else if (targetNode && thermalPasteBoxRef.current?.contains(targetNode)) {
        target = 'thermal';
      } else if (!draft.therm.imageDataUrl) {
        target = 'thermal';
      } else if (!draft.therm.uFactorImageDataUrl) {
        target = 'ufactor';
      }
      setActivePasteTarget(target);
      void applyPastedBlob(blob, target);
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const handleDitecUpload = async (file: File | undefined) => {
    if (!file) return;
    setDitecLoading(true);
    setDitecError(null);
    setDitecDetectedNote(null);
    setDitecReadInfo(null);
    setShowDitecRawText(false);
    ditecFileRef.current = file;
    try {
      const parsed = await parseDitecPdfFile(file, 1);
      setDitecReadInfo({
        textLength: parsed.rawTextLength,
        snippet: parsed.extractedTextSnippet,
      });

      const statusLabel = (st: DitecCondensationStatus) =>
        st === 'no_condensa'
          ? 'No condensa'
          : st === 'riesgo_moho'
            ? 'Riesgo moho'
            : st === 'condensa'
              ? 'Condensa'
              : st === 'exento'
                ? 'Exento §1.3'
                : 'Sin detectar';

      if (parsed.errorMessage) {
        setDitecError(parsed.errorMessage);
      } else {
        const parts: string[] = [];
        if (parsed.surfaceStatus !== 'auto') {
          parts.push(`Superficial: ${statusLabel(parsed.surfaceStatus)}`);
        }
        if (parsed.interstitialStatus !== 'auto') {
          parts.push(`Intersticial: ${statusLabel(parsed.interstitialStatus)}`);
        }
        if (parsed.snippetImageDataUrl) {
          parts.push('recorte extraído del PDF');
        }
        if (parts.length > 0) {
          setDitecDetectedNote(`Detectado automáticamente — ${parts.join(' · ')}.`);
        } else if (parsed.rawTextLength === 0) {
          setDitecError(
            'El PDF DITEC es una imagen sin texto seleccionable. Completa el estado manualmente o sube un recorte de la tabla.'
          );
        } else {
          setDitecError(
            'PDF leído, pero no se identificó el cuadro final de condensación. Revisa el texto extraído abajo o elige el estado manualmente.'
          );
        }
      }

      updateDitec({
        enabled: true,
        fileName: parsed.fileName,
        reference: draft.ditec.reference?.trim() || parsed.referenceHint,
        pageCount: parsed.pageCount,
        selectedPage: 1,
        previewImageDataUrl: parsed.previewImageDataUrl,
        snippetImageDataUrl: parsed.snippetImageDataUrl,
        snippetCaption: parsed.snippetCaption,
        includeAttachment: false,
        surfaceStatus:
          parsed.surfaceStatus !== 'auto' ? parsed.surfaceStatus : draft.ditec.surfaceStatus,
        surfaceDetail: parsed.surfaceDetail || draft.ditec.surfaceDetail || '',
        interstitialStatus:
          parsed.interstitialStatus !== 'auto'
            ? parsed.interstitialStatus
            : draft.ditec.interstitialStatus,
        interstitialDetail: parsed.interstitialDetail || draft.ditec.interstitialDetail || '',
        sdTotalText: parsed.sdTotalText || draft.ditec.sdTotalText || '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setDitecError(
        msg
          ? `No se pudo procesar el PDF (${msg}). Puedes ingresar la referencia manualmente.`
          : 'No se pudo procesar el PDF. Puedes ingresar la referencia manualmente.'
      );
      updateDitec({
        enabled: true,
        fileName: file.name,
        reference: draft.ditec.reference?.trim() || `Planilla DITEC · ${file.name}`,
      });
    } finally {
      setDitecLoading(false);
    }
  };

  const handleDitecPageChange = async (pageNum: number) => {
    updateDitec({ selectedPage: pageNum });
    const file = ditecFileRef.current;
    if (!file) return;
    setDitecLoading(true);
    try {
      const rendered = await renderPdfPageToDataUrl(file, pageNum, 1400);
      updateDitec({
        selectedPage: pageNum,
        pageCount: rendered.pageCount,
        previewImageDataUrl: rendered.dataUrl,
      });
    } catch {
      setDitecError('No se pudo renderizar esa página del PDF.');
    } finally {
      setDitecLoading(false);
    }
  };

  const handleUChange = (raw: string) => {
    const cleaned = raw.replace(',', '.');
    if (cleaned.trim() === '') {
      updateTherm({ uValue: null, rtValue: null });
      return;
    }
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) return;
    updateTherm({
      enabled: true,
      uValue: parsed,
      rtValue: parsed > 0 ? Math.round((1 / parsed) * 1000) / 1000 : null,
    });
  };

  const uDiffPct =
    draft.therm.enabled &&
    draft.therm.uValue &&
    draft.therm.uValue > 0 &&
    internalResult.u > 0
      ? ((draft.therm.uValue - internalResult.u) / internalResult.u) * 100
      : null;

  const hasAnyExternalEnabled = draft.therm.enabled || draft.ditec.enabled;
  const hasProjectName = Boolean(draft.projectName?.trim());
  const shouldPersistDraft = hasAnyExternalEnabled || hasProjectName;

  const buildCleanDraft = (): ExternalReportData => ({
    ...draft,
    title: draft.title.trim() || defaultTitle,
    projectName: draft.projectName?.trim() || undefined,
    elementPosition: hasProjectName ? draft.elementPosition : undefined,
    projectFloors: hasProjectName ? draft.projectFloors : undefined,
    projectCity: hasProjectName ? draft.projectCity : undefined,
    projectUse: hasProjectName ? draft.projectUse : undefined,
  });

  const validateProjectPosition = (): boolean => {
    if (hasProjectName && !draft.elementPosition) {
      setPositionError(
        'Debes indicar la posición de la solución constructiva dentro del edificio cuando asignas un proyecto.'
      );
      positionSelectRef.current?.focus();
      positionSelectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    setPositionError(null);
    return true;
  };

  const handleProjectNameChange = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      projectName: value,
    }));
    if (!value.trim()) {
      setPositionError(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-3 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="external-report-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileSpreadsheet className="w-4 h-4 text-blue-700 shrink-0" />
            <div className="min-w-0">
              <h2
                id="external-report-modal-title"
                className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate"
              >
                Ficha técnica con reportes externos
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                Integra reporte e imagen térmica THERM y PDF de planilla DITEC de condensaciones
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar"
            className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 pane-scroll">
          {/* Section 0: Sheet metadata */}
          <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50/40 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Título de la lámina
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Ej: Muro perimetral fachada norte"
                  className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Proyecto / código (opcional)
                </label>
                <input
                  type="text"
                  list="existing-projects-list"
                  value={draft.projectName ?? ''}
                  onChange={(e) => handleProjectNameChange(e.target.value)}
                  placeholder="Ej: Vivienda Unifamiliar · Casa Sur"
                  className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                {existingProjects.length > 0 && (
                  <datalist id="existing-projects-list">
                    {existingProjects.map((p) => (
                      <option key={p.name} value={p.name} />
                    ))}
                  </datalist>
                )}
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Nota general / observación (opcional)
                </label>
                <input
                  type="text"
                  value={draft.authorNote ?? ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, authorNote: e.target.value }))}
                  placeholder="Ej: Cálculo simplificado >20% de error"
                  className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            {hasProjectName && (
              <div className="pt-2.5 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <label
                    htmlFor="external-element-position"
                    className="text-[11px] font-semibold text-slate-800"
                  >
                    Posición de la solución en el edificio{' '}
                    <span className="text-red-600">*</span>
                  </label>
                  {draft.elementPosition !== suggestedPosition && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraft((prev) => ({
                          ...prev,
                          elementPosition: suggestedPosition,
                        }));
                        setPositionError(null);
                      }}
                      className="text-[10.5px] font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      Sugerida: {BUILDING_POSITION_MAP[suggestedPosition].label}
                    </button>
                  )}
                </div>
                <select
                  ref={positionSelectRef}
                  id="external-element-position"
                  value={draft.elementPosition ?? ''}
                  onChange={(e) => {
                    const val = e.target.value as BuildingElementPosition | '';
                    setDraft((prev) => ({
                      ...prev,
                      elementPosition: val || undefined,
                    }));
                    if (val) setPositionError(null);
                  }}
                  className={`w-full text-xs font-medium text-slate-900 bg-white border rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 ${
                    positionError
                      ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500'
                      : 'border-blue-300 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                >
                  <option value="">— Selecciona la posición en el proyecto —</option>
                  {BUILDING_POSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {positionError ? (
                  <p className="text-[10.5px] font-medium text-red-700 mt-1">{positionError}</p>
                ) : (
                  <p className="text-[10.5px] text-slate-500 mt-1">
                    La configuración de pisos, ciudad y destino se administra desde «Asignar a proyecto» o en «Guardados».
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Section 1: THERM Report & Thermal Image */}
          <div
            className={`border rounded-md overflow-hidden transition-colors ${
              draft.therm.enabled ? 'border-blue-300 bg-white' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-blue-50/50 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-blue-700 shrink-0" />
                <span className="font-display text-sm font-bold uppercase tracking-wide text-slate-900">
                  1. Reporte térmico THERM (Reporte + Imagen térmica + Ventana U-factor)
                </span>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draft.therm.enabled}
                  onChange={(e) => updateTherm({ enabled: e.target.checked })}
                  className="accent-blue-700 rounded cursor-pointer"
                />
                Activar en ficha
              </label>
            </div>

            <div className="p-4 space-y-4">
              {/* 3-item THERM inputs row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1) Report file upload (kept as-is) */}
                <label className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-300 rounded-md p-3 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-400 transition-colors cursor-pointer text-center min-h-[132px]">
                  <input
                    type="file"
                    accept="application/pdf,text/plain,text/csv,text/html,application/xml,text/xml,.pdf,.txt,.csv,.html,.htm,.xml,.thm,.thmx"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      void handleThermReportUpload(file);
                      e.target.value = '';
                    }}
                  />
                  {thermLoading ? (
                    <Loader2 className="w-4 h-4 text-blue-700 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 text-blue-700" />
                  )}
                  <div className="text-xs font-semibold text-slate-800">
                    1. {draft.therm.reportFileName ? 'Cambiar reporte THERM' : 'Reporte THERM (opcional)'}
                  </div>
                  <div className="text-[10.5px] text-slate-500 line-clamp-2 break-all">
                    {draft.therm.reportFileName || 'Opcional · PDF, TXT, HTML o XML'}
                  </div>
                </label>

                {/* 2) Wall thermal image screenshot (paste Ctrl+V or upload) */}
                <div
                  ref={thermalPasteBoxRef}
                  tabIndex={0}
                  onClick={() => setActivePasteTarget('thermal')}
                  onFocus={() => setActivePasteTarget('thermal')}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    setActivePasteTarget('thermal');
                    const file = Array.from(e.dataTransfer.files).find((f) =>
                      f.type.startsWith('image/')
                    );
                    void handleThermImageUpload(file);
                  }}
                  className={`flex flex-col items-center justify-center gap-1.5 border border-dashed rounded-md p-3 transition-colors text-center outline-none min-h-[132px] cursor-pointer ${
                    activePasteTarget === 'thermal'
                      ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/15'
                      : draft.therm.imageDataUrl
                        ? 'border-emerald-300 bg-emerald-50/25 hover:border-blue-400'
                        : 'border-slate-300 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-400'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 text-blue-700" />
                  <div className="text-xs font-semibold text-slate-800">
                    2. Imagen térmica del muro
                  </div>
                  <div className="text-[10px] text-slate-500 leading-tight line-clamp-2 break-all">
                    {draft.therm.imageFileName || 'Pega pantallazo (Ctrl+V) o sube archivo'}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handlePasteButtonClick('thermal');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold text-blue-800 bg-white border border-blue-300 rounded hover:bg-blue-50 cursor-pointer"
                    >
                      <ClipboardPaste className="w-3 h-3" />
                      Pegar
                    </button>
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          void handleThermImageUpload(file);
                          e.target.value = '';
                        }}
                      />
                      Subir
                    </label>
                  </div>
                </div>

                {/* 3) THERM U-factor window screenshot (paste Ctrl+V or upload) */}
                <div
                  ref={ufactorPasteBoxRef}
                  tabIndex={0}
                  onClick={() => setActivePasteTarget('ufactor')}
                  onFocus={() => setActivePasteTarget('ufactor')}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    setActivePasteTarget('ufactor');
                    const file = Array.from(e.dataTransfer.files).find((f) =>
                      f.type.startsWith('image/')
                    );
                    void handleThermUFactorImageUpload(file);
                  }}
                  className={`flex flex-col items-center justify-center gap-1.5 border border-dashed rounded-md p-3 transition-colors text-center outline-none min-h-[132px] cursor-pointer ${
                    activePasteTarget === 'ufactor'
                      ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/15'
                      : draft.therm.uFactorImageDataUrl
                        ? 'border-emerald-300 bg-emerald-50/25 hover:border-blue-400'
                        : 'border-slate-300 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-400'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-blue-700" />
                  <div className="text-xs font-semibold text-slate-800">
                    3. Ventana U-factor THERM
                  </div>
                  <div className="text-[10px] text-slate-500 leading-tight line-clamp-2 break-all">
                    {draft.therm.uFactorImageFileName || 'Pega pantallazo (Ctrl+V) como respaldo'}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handlePasteButtonClick('ufactor');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold text-blue-800 bg-white border border-blue-300 rounded hover:bg-blue-50 cursor-pointer"
                    >
                      <ClipboardPaste className="w-3 h-3" />
                      Pegar
                    </button>
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          void handleThermUFactorImageUpload(file);
                          e.target.value = '';
                        }}
                      />
                      Subir
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-500 -mt-1.5 px-0.5">
                <span>
                  Puedes pegar capturas directo con <kbd className="px-1 py-0.2 bg-slate-100 border border-slate-300 rounded font-mono text-[10px]">Ctrl+V</kbd> (o <kbd className="px-1 py-0.2 bg-slate-100 border border-slate-300 rounded font-mono text-[10px]">Cmd+V</kbd>) sobre el recuadro 2 o 3.
                </span>
                {pasteNotice && (
                  <span className="font-medium text-blue-800">{pasteNotice}</span>
                )}
              </div>

              {thermError && (
                <div className="flex items-start gap-2 text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-3 py-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span>{thermError}</span>
                </div>
              )}

              {/* Detected U-factor candidates */}
              {thermCandidates.length > 0 && (
                <div className="bg-blue-50/60 border border-blue-200 rounded px-3 py-2 space-y-1.5">
                  <div className="text-[10.5px] font-semibold text-blue-900">
                    Valores U detectados en el reporte (haz clic para aplicar):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {thermCandidates.map((c) => {
                      const selected =
                        draft.therm.uValue !== null &&
                        draft.therm.uValue !== undefined &&
                        Math.abs(draft.therm.uValue - c.value) < 0.0005;
                      return (
                        <button
                          key={`${c.value}-${c.label}`}
                          type="button"
                          onClick={() =>
                            updateTherm({
                              enabled: true,
                              uValue: c.value,
                              rtValue: Math.round((1 / c.value) * 1000) / 1000,
                            })
                          }
                          title={c.context}
                          className={`px-2 py-0.5 rounded font-mono text-[11px] border cursor-pointer transition-colors ${
                            selected
                              ? 'bg-blue-700 text-white border-blue-700 font-semibold'
                              : 'bg-white text-blue-900 border-blue-300 hover:bg-blue-100'
                          }`}
                        >
                          {c.value.toFixed(3)} W/m²K · {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* U value override & comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Valor U THERM (W/m²K)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.02"
                    max="10"
                    value={draft.therm.uValue ?? ''}
                    onChange={(e) => handleUChange(e.target.value)}
                    placeholder={`Interno: ${internalResult.u.toFixed(2)}`}
                    className="w-full font-mono text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  <div className="mt-1 font-mono text-[10px] text-slate-500">
                    Interno: {internalResult.u.toFixed(2)} W/m²K
                    {uDiffPct !== null && (
                      <span
                        className={`ml-1 font-semibold ${
                          Math.abs(uDiffPct) > 20 ? 'text-amber-700' : 'text-blue-700'
                        }`}
                      >
                        ({uDiffPct >= 0 ? '+' : ''}
                        {uDiffPct.toFixed(0)}%)
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Rt equiv. (1 / U)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={
                      draft.therm.uValue && draft.therm.uValue > 0
                        ? `${(1 / draft.therm.uValue).toFixed(2)} m²K/W`
                        : '—'
                    }
                    className="w-full font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Referencia del reporte
                  </label>
                  <input
                    type="text"
                    value={draft.therm.reportReference ?? ''}
                    onChange={(e) =>
                      updateTherm({ enabled: true, reportReference: e.target.value })
                    }
                    placeholder="Ej: THERM 7.8 · Caso Muro-01"
                    className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Optional temperatures & note */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    T mín. escala (°C)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={draft.therm.tempMinC ?? ''}
                    onChange={(e) =>
                      updateTherm({
                        tempMinC: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    placeholder="Ej: 2.0"
                    className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    T máx. escala (°C)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={draft.therm.tempMaxC ?? ''}
                    onChange={(e) =>
                      updateTherm({
                        tempMaxC: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    placeholder="Ej: 19.0"
                    className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Justificación / nota (opcional)
                  </label>
                  <input
                    type="text"
                    value={draft.therm.notes ?? ''}
                    onChange={(e) => updateTherm({ notes: e.target.value })}
                    placeholder="Ej: Error simplificado > 20% (NCh 853)"
                    className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5"
                  />
                </div>
              </div>

              {/* Image thumbnail & composite settings */}
              {draft.therm.imageDataUrl && (
                <div className="border border-blue-200 rounded-md p-3 bg-blue-50/30 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-blue-900">
                      Vista previa e integración HATCH + THERM en Corte en planta
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setThermCropNote(null);
                        updateTherm({
                          imageDataUrl: undefined,
                          imageRawDataUrl: undefined,
                          imageFileName: undefined,
                          autoCropEnabled: undefined,
                          cropTrimPx: 0,
                        });
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Quitar imagen
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <img
                      src={draft.therm.imageDataUrl}
                      alt="Imagen térmica THERM"
                      className="w-36 h-24 object-contain bg-white border border-slate-200 rounded shrink-0"
                    />
                    <div className="flex-1 w-full space-y-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded border border-slate-300 overflow-hidden bg-white">
                          {(
                            [
                              { id: 'split_v', label: 'Arriba / Abajo' },
                              { id: 'split_h', label: 'Izq. / Der.' },
                              { id: 'blend', label: 'Superpuesto' },
                            ] as const
                          ).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => updateTherm({ overlayMode: m.id })}
                              className={`px-2 py-1 text-[11px] font-medium cursor-pointer ${
                                draft.therm.overlayMode === m.id
                                  ? 'bg-blue-700 text-white'
                                  : 'text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => updateTherm({ flipX: !draft.therm.flipX })}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer ${
                            draft.therm.flipX
                              ? 'bg-blue-50 border-blue-300 text-blue-800'
                              : 'bg-white border-slate-300 text-slate-600'
                          }`}
                        >
                          <FlipHorizontal2 className="w-3 h-3" />
                          Espejo H
                        </button>
                        {exemptSummary.hasExempt && (
                          <button
                            type="button"
                            onClick={() =>
                              updateTherm({
                                fitCalculatedOnly: draft.therm.fitCalculatedOnly === false,
                                scale: 1,
                                scaleX: 1,
                                scaleY: 1,
                                offsetX: 0,
                                offsetY: 0,
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer font-medium ${
                              draft.therm.fitCalculatedOnly !== false
                                ? 'bg-emerald-700 border-emerald-700 text-white'
                                : 'bg-white border-slate-300 text-slate-600'
                            }`}
                          >
                            {draft.therm.fitCalculatedOnly !== false
                              ? `Solo calculadas (${exemptSummary.calcMm} mm)`
                              : 'Incluir exentos'}
                          </button>
                        )}
                        {draft.therm.imageRawDataUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              if (draft.therm.autoCropEnabled) {
                                updateTherm({
                                  imageDataUrl: draft.therm.imageRawDataUrl,
                                  autoCropEnabled: false,
                                });
                                setThermCropNote('Mostrando captura original con bordes.');
                              } else {
                                void runThermalAutoCrop(
                                  draft.therm.imageRawDataUrl!,
                                  draft.therm.cropTrimPx ?? 0
                                );
                              }
                            }}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer font-medium ${
                              draft.therm.autoCropEnabled
                                ? 'bg-blue-700 border-blue-700 text-white'
                                : 'bg-white border-slate-300 text-slate-600'
                            }`}
                          >
                            {draft.therm.autoCropEnabled ? 'Solo colores ✓' : 'Recortar bordes'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            updateTherm({
                              fitCalculatedOnly: exemptSummary.hasExempt
                                ? true
                                : draft.therm.fitCalculatedOnly,
                              scale: 1,
                              scaleX: 1,
                              scaleY: 1,
                              offsetX: 0,
                              offsetY: 0,
                              splitPct: 50,
                              opacityPct: 72,
                              flipX: false,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Auto-calzar
                        </button>
                      </div>
                      {thermCropNote && (
                        <p className="text-[10px] text-blue-800 bg-blue-50 border border-blue-200 rounded px-2 py-1 leading-snug">
                          {thermCropNote}
                        </p>
                      )}
                      {exemptSummary.hasExempt && draft.therm.fitCalculatedOnly !== false && (
                        <p className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-2 py-1 leading-snug">
                          Se calzará automáticamente en las capas calculadas (<strong>{exemptSummary.calcMm} mm</strong>), dejando fuera <strong>{exemptSummary.exemptMm} mm</strong> de revestimiento/cámara exenta.
                        </p>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5">
                        {draft.therm.overlayMode === 'blend' ? (
                          <label className="space-y-0.5 text-slate-700">
                            <div className="flex justify-between">
                              <span>Opacidad</span>
                              <span className="font-mono text-slate-500">{draft.therm.opacityPct}%</span>
                            </div>
                            <input
                              type="range"
                              min={10}
                              max={100}
                              step={2}
                              value={draft.therm.opacityPct}
                              onChange={(e) => updateTherm({ opacityPct: Number(e.target.value) })}
                              className="w-full h-1.5 accent-blue-700 cursor-pointer"
                            />
                          </label>
                        ) : (
                          <label className="space-y-0.5 text-slate-700">
                            <div className="flex justify-between">
                              <span>Corte hatch</span>
                              <span className="font-mono text-slate-500">{draft.therm.splitPct}%</span>
                            </div>
                            <input
                              type="range"
                              min={5}
                              max={95}
                              step={1}
                              value={draft.therm.splitPct}
                              onChange={(e) => updateTherm({ splitPct: Number(e.target.value) })}
                              className="w-full h-1.5 accent-blue-700 cursor-pointer"
                            />
                          </label>
                        )}
                        <label className="space-y-0.5 text-slate-700">
                          <div className="flex justify-between">
                            <span>Escala</span>
                            <span className="font-mono text-slate-500">{draft.therm.scale.toFixed(2)}×</span>
                          </div>
                          <input
                            type="range"
                            min={0.5}
                            max={2.4}
                            step={0.02}
                            value={draft.therm.scale}
                            onChange={(e) => updateTherm({ scale: Number(e.target.value) })}
                            className="w-full h-1.5 accent-blue-700 cursor-pointer"
                          />
                        </label>
                        <label className="space-y-0.5 text-slate-700">
                          <div className="flex justify-between">
                            <span>Ancho (X)</span>
                            <span className="font-mono text-slate-500">{draft.therm.scaleX.toFixed(2)}×</span>
                          </div>
                          <input
                            type="range"
                            min={0.5}
                            max={2.0}
                            step={0.02}
                            value={draft.therm.scaleX}
                            onChange={(e) => updateTherm({ scaleX: Number(e.target.value) })}
                            className="w-full h-1.5 accent-blue-700 cursor-pointer"
                          />
                        </label>
                        {draft.therm.imageRawDataUrl && draft.therm.autoCropEnabled && (
                          <label className="space-y-0.5 text-slate-700 col-span-2 sm:col-span-3">
                            <div className="flex justify-between">
                              <span>Recorte fino adicional de bordes</span>
                              <span className="font-mono text-slate-500">
                                {draft.therm.cropTrimPx ?? 0} px
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={24}
                              step={1}
                              value={draft.therm.cropTrimPx ?? 0}
                              onChange={(e) => {
                                const nextTrim = Number(e.target.value);
                                void runThermalAutoCrop(draft.therm.imageRawDataUrl!, nextTrim);
                              }}
                              className="w-full h-1.5 accent-blue-700 cursor-pointer"
                            />
                          </label>
                        )}
                      </div>
                      <p className="text-[10.5px] text-slate-500">
                        Al aplicar, también podrás ajustar posición y escala en vivo sobre el propio corte en planta.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* U-factor window screenshot preview */}
              {draft.therm.uFactorImageDataUrl && (
                <div className="border border-blue-200 rounded-md p-3 bg-blue-50/25 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-blue-900">
                      Respaldo ventana U-factor de THERM (integrado en la ficha e impresión)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateTherm({
                          uFactorImageDataUrl: undefined,
                          uFactorImageFileName: undefined,
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Quitar captura
                    </button>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <img
                      src={draft.therm.uFactorImageDataUrl}
                      alt="Ventana U-factor de THERM"
                      className="max-w-full sm:max-w-[260px] max-h-36 object-contain bg-white border border-slate-200 rounded shrink-0"
                    />
                    <div className="text-[11px] text-slate-600 leading-snug space-y-1">
                      <div className="font-mono text-[10.5px] text-slate-700 break-all">
                        {draft.therm.uFactorImageFileName || 'Captura U-factor'}
                      </div>
                      <div>
                        Esta captura aparecerá directamente bajo el bloque térmico como respaldo visual del valor U calculado con THERM.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!draft.therm.imageDataUrl && thermReportPreview && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-50 border border-slate-200 rounded p-2.5">
                  <img
                    src={thermReportPreview}
                    alt={`Página ${thermPage} del reporte THERM`}
                    className="w-16 h-20 object-cover border border-slate-200 rounded shrink-0 bg-white"
                  />
                  <div className="flex-1 min-w-0 text-[11px] text-slate-600 leading-snug space-y-1.5">
                    <div className="font-semibold text-slate-800">
                      {thermReadInfo?.isImageOnly
                        ? 'PDF cargado como imagen (sin texto seleccionable)'
                        : thermReadInfo && thermReadInfo.textLength > 0
                          ? `Página ${thermPage} de ${thermReadInfo.pageCount ?? 1} · ${thermReadInfo.textLength} caracteres leídos`
                          : thermError
                            ? 'Vista previa del PDF generada'
                            : 'Reporte THERM leído correctamente'}
                    </div>
                    <div>
                      Puedes usar esta misma página como imagen térmica en el corte o subir una captura recortada aparte.
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {(thermReadInfo?.pageCount ?? 1) > 1 && thermFileRef.current && (
                        <select
                          value={thermPage}
                          onChange={(e) => void handleThermPageChange(Number(e.target.value))}
                          className="font-mono text-[11px] bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-800"
                        >
                          {Array.from({ length: thermReadInfo?.pageCount ?? 1 }, (_, i) => i + 1).map(
                            (p) => (
                              <option key={p} value={p}>
                                Página {p}
                              </option>
                            )
                          )}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={handleUseThermPdfAsImage}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-800 bg-white border border-blue-300 rounded hover:bg-blue-50 cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3" />
                        Usar página como imagen térmica
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {thermReadInfo?.summaryText && (
                <div className="border border-slate-200 rounded bg-slate-50/70 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowThermRawText((prev) => !prev)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <span>
                      Ver texto extraído del PDF ({thermReadInfo.textLength} caracteres)
                    </span>
                    {showThermRawText ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </button>
                  {showThermRawText && (
                    <pre className="max-h-44 overflow-auto px-3 py-2 text-[10px] leading-relaxed font-mono text-slate-700 bg-white border-t border-slate-200 whitespace-pre-wrap break-words">
                      {thermReadInfo.summaryText}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Section 2: DITEC Condensation PDF */}
          <div
            className={`border rounded-md overflow-hidden transition-colors ${
              draft.ditec.enabled ? 'border-emerald-300 bg-white' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-emerald-50/50 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="font-display text-sm font-bold uppercase tracking-wide text-slate-900">
                  2. Planilla DITEC de condensaciones (PDF)
                </span>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draft.ditec.enabled}
                  onChange={(e) => updateDitec({ enabled: e.target.checked })}
                  className="accent-emerald-700 rounded cursor-pointer"
                />
                Activar en ficha
              </label>
            </div>

            <div className="p-4 space-y-4">
              <label className="flex flex-col sm:flex-row items-center justify-between gap-3 border border-dashed border-slate-300 rounded-md p-3 bg-slate-50/70 hover:bg-emerald-50/40 hover:border-emerald-400 transition-colors cursor-pointer">
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleDitecUpload(file);
                    e.target.value = '';
                  }}
                />
                <div className="flex items-center gap-2.5 min-w-0">
                  {ditecLoading ? (
                    <Loader2 className="w-5 h-5 text-emerald-700 animate-spin shrink-0" />
                  ) : (
                    <Upload className="w-5 h-5 text-emerald-700 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {draft.ditec.fileName
                        ? `Planilla cargada: ${draft.ditec.fileName}`
                        : 'Subir PDF de planilla DITEC (condensación superficial e intersticial)'}
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      Se leerán referencias automáticamente y se preparará la página como anexo imprimible
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-[11px] font-medium text-emerald-800 bg-white border border-emerald-200 rounded shrink-0">
                  Seleccionar PDF
                </span>
              </label>

              {ditecError && (
                <div className="flex items-start gap-2 text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-3 py-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span>{ditecError}</span>
                </div>
              )}

              {ditecDetectedNote && (
                <div className="flex items-start gap-2 text-[11px] text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded px-3 py-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{ditecDetectedNote}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Superficial override */}
                <div className="border border-slate-200 rounded p-3 bg-slate-50/40 space-y-2">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-600">
                    Condensación superficial
                  </div>
                  <select
                    value={draft.ditec.surfaceStatus}
                    onChange={(e) =>
                      updateDitec({
                        enabled: true,
                        surfaceStatus: e.target.value as DitecCondensationStatus,
                      })
                    }
                    className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2 py-1.5"
                  >
                    {COND_OPTIONS.filter((o) => o.value !== 'exento').map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={draft.ditec.surfaceDetail ?? ''}
                    onChange={(e) => updateDitec({ surfaceDetail: e.target.value })}
                    placeholder="Ej: Tsi 13,4°C · HRsi 78% · fRsi 0,68"
                    className="w-full text-[11px] text-slate-800 bg-white border border-slate-300 rounded px-2 py-1"
                  />
                </div>

                {/* Interstitial override */}
                <div className="border border-slate-200 rounded p-3 bg-slate-50/40 space-y-2">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-600">
                    Condensación intersticial
                  </div>
                  <select
                    value={draft.ditec.interstitialStatus}
                    onChange={(e) =>
                      updateDitec({
                        enabled: true,
                        interstitialStatus: e.target.value as DitecCondensationStatus,
                      })
                    }
                    className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2 py-1.5"
                  >
                    {COND_OPTIONS.filter((o) => o.value !== 'riesgo_moho').map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={draft.ditec.interstitialDetail ?? ''}
                    onChange={(e) => updateDitec({ interstitialDetail: e.target.value })}
                    placeholder="Ej: Sin condensación acumulada (DITEC)"
                    className="w-full text-[11px] text-slate-800 bg-white border border-slate-300 rounded px-2 py-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Referencia planilla DITEC
                  </label>
                  <input
                    type="text"
                    value={draft.ditec.reference ?? ''}
                    onChange={(e) => updateDitec({ enabled: true, reference: e.target.value })}
                    placeholder="Ej: Planilla DITEC Res. Ex. 1802 · Rev. 2025"
                    className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Sd total informado (opcional)
                  </label>
                  <input
                    type="text"
                    value={draft.ditec.sdTotalText ?? ''}
                    onChange={(e) => updateDitec({ sdTotalText: e.target.value })}
                    placeholder="Ej: 2,40 m o ∞ (barrera vapor)"
                    className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5"
                  />
                </div>
              </div>

              {/* Cropped DITEC verdict snippet (embedded directly inside Page 1) */}
              {draft.ditec.snippetImageDataUrl && (
                <div className="border border-emerald-200 rounded-md p-3 bg-emerald-50/35 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-emerald-950">
                      Recorte automático de resultados DITEC (se integra en la ficha)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDitec({
                          snippetImageDataUrl: undefined,
                          snippetCaption: undefined,
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Quitar recorte
                    </button>
                  </div>
                  <img
                    src={draft.ditec.snippetImageDataUrl}
                    alt="Recorte resultado planilla DITEC"
                    className="max-w-full max-h-48 object-contain bg-white border border-slate-200 rounded mx-auto"
                  />
                  <div className="text-[10px] text-slate-600 text-center font-mono">
                    {draft.ditec.snippetCaption || 'Trozos capturados desde el PDF DITEC'}
                  </div>
                </div>
              )}

              {/* Optional full-page PDF preview / Page 2 annex toggle */}
              {draft.ditec.previewImageDataUrl && (
                <div className="flex flex-col sm:flex-row gap-3 items-start border border-slate-200 rounded-md p-2.5 bg-slate-50/50">
                  <img
                    src={draft.ditec.previewImageDataUrl}
                    alt="Vista previa planilla DITEC"
                    className="w-16 h-20 object-contain bg-white border border-slate-200 rounded shrink-0"
                  />
                  <div className="flex-1 space-y-1.5 text-[11px]">
                    <div className="font-medium text-slate-800">
                      PDF completo ({draft.ditec.pageCount ?? 1}{' '}
                      {(draft.ditec.pageCount ?? 1) === 1 ? 'página' : 'páginas'}) — solo opcional
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={draft.ditec.includeAttachment}
                        onChange={(e) => updateDitec({ includeAttachment: e.target.checked })}
                        className="accent-emerald-700 rounded cursor-pointer"
                      />
                      Anexar además página completa al imprimir (Página 2)
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      {draft.ditec.includeAttachment &&
                        (draft.ditec.pageCount ?? 1) > 1 &&
                        ditecFileRef.current && (
                          <select
                            value={draft.ditec.selectedPage ?? 1}
                            onChange={(e) => void handleDitecPageChange(Number(e.target.value))}
                            className="font-mono text-[11px] bg-white border border-slate-300 rounded px-2 py-0.5"
                          >
                            {Array.from({ length: draft.ditec.pageCount ?? 1 }, (_, i) => i + 1).map(
                              (p) => (
                                <option key={p} value={p}>
                                  Página {p}
                                </option>
                              )
                            )}
                          </select>
                        )}
                      <button
                        type="button"
                        onClick={() => {
                          ditecFileRef.current = null;
                          setDitecReadInfo(null);
                          setDitecDetectedNote(null);
                          updateDitec({
                            fileName: undefined,
                            previewImageDataUrl: undefined,
                            snippetImageDataUrl: undefined,
                            snippetCaption: undefined,
                            pageCount: undefined,
                            selectedPage: 1,
                            includeAttachment: false,
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Quitar PDF
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {ditecReadInfo?.snippet && (
                <div className="border border-slate-200 rounded bg-slate-50/70 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowDitecRawText((prev) => !prev)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <span>
                      Ver texto extraído del PDF DITEC ({ditecReadInfo.textLength} caracteres)
                    </span>
                    {showDitecRawText ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </button>
                  {showDitecRawText && (
                    <pre className="max-h-44 overflow-auto px-3 py-2 text-[10px] leading-relaxed font-mono text-slate-700 bg-white border-t border-slate-200 whitespace-pre-wrap break-words">
                      {ditecReadInfo.snippet}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-slate-200 bg-slate-50/80 shrink-0">
          <div>
            {initialData && (
              <button
                type="button"
                onClick={() => onApply(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Quitar externos
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                if (!validateProjectPosition()) return;
                onApply(shouldPersistDraft ? buildCleanDraft() : null);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-300 rounded hover:bg-blue-100 cursor-pointer"
            >
              Aplicar al detalle
            </button>
            {onSaveFullReport && (
              <button
                type="button"
                onClick={() => {
                  if (!validateProjectPosition()) return;
                  onSaveFullReport(shouldPersistDraft ? buildCleanDraft() : null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-300 rounded hover:bg-emerald-100 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Guardar reporte
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!validateProjectPosition()) return;
                onApplyAndPrint(buildCleanDraft());
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Aplicar e imprimir ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
