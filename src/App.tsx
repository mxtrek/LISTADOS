import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Building2,
  ChevronDown,
  ClipboardCheck,
  Database,
  FolderOpen,
  Layers,
  Lightbulb,
  Mail,
  Menu,
  Package,
  Printer,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  AcousticSolution,
  AssemblySpec,
  BuildingElementPosition,
  ExternalReportData,
  FireSolution,
  SavedAssembly,
  ThermReportData,
} from './types/assembly';
import {
  LOGO_PATH,
  PRESET_ASSEMBLIES,
  buildFreeLayersFromSpec,
  cloneFreeLayer,
  computeTotalThicknessMm,
} from './data/catalogOptions';
import { FIRE_SOLUTIONS } from './data/fireSolutions';
import { ACOUSTIC_SOLUTIONS } from './data/acousticSolutions';
import { matchAcousticSolutions, matchFireSolutions } from './utils/matcher';
import { AssemblyForm } from './components/AssemblyForm';
import { SectionDiagram } from './components/SectionDiagram';
import { ResultsPanel } from './components/ResultsPanel';
import { HygrothermalPanel } from './components/HygrothermalPanel';
import { CatalogExplorer } from './components/CatalogExplorer';
import { SavedAssemblies } from './components/SavedAssemblies';
import { NormativeGuide } from './components/NormativeGuide';
import { MaterialsLibrary } from './components/MaterialsLibrary';
import {
  FireRequirementsSection,
  type FireSelectionPayload,
} from './components/FireResistanceModal';
import { SaveDetailModal } from './components/SaveDetailModal';
import {
  PrintTitleModal,
  buildDefaultWallTitle,
  type PrintConfirmPayload,
} from './components/PrintTitleModal';
import { PrintCatalogSummary } from './components/PrintCatalogSummary';
import { ShareDetailModal } from './components/ShareDetailModal';
import { ExternalReportModal } from './components/ExternalReportModal';
import { AssignProjectModal } from './components/AssignProjectModal';
import { SolutionProposer } from './components/SolutionProposer';
import { decodeSpecFromHash } from './utils/shareLink';
import {
  extractAcousticSolutionCrop,
  extractFireSolutionCrop,
} from './utils/officialPdfCropper';
import { resolveFreeModeOptions } from './data/hygrothermal';
import {
  syncCustomMaterials,
  type DitecMaterialEntry,
} from './data/ditecMaterials';
import {
  loadCustomMaterials,
  saveCustomMaterials,
} from './utils/customMaterials';
import { createDefaultExternalReport } from './utils/externalPdfParser';
import {
  BUILDING_POSITION_MAP,
  loadProjectMetaMap,
  normalizeProjectKey,
  resolveProjectMeta,
  saveProjectMetaMap,
  type ProjectMeta,
} from './utils/projectPositions';

type AppView = 'configurador' | 'listados' | 'guardados' | 'normativas' | 'materiales' | 'requisitos';

const STORAGE_KEY = 'escantillon_saved_v1';

function cloneExternalReport(
  report: ExternalReportData | null | undefined
): ExternalReportData | null {
  if (!report) return null;
  return {
    ...report,
    therm: { ...report.therm },
    ditec: { ...report.ditec },
  };
}

function compactSavedForStorage(items: SavedAssembly[]): SavedAssembly[] {
  return items.map((entry) => {
    if (!entry.externalReport) return entry;
    const therm = { ...entry.externalReport.therm };
    const ditec = { ...entry.externalReport.ditec };
    // Avoid duplicating full raw uncropped image or unused full-page PDF render when storage is tight
    if (therm.autoCropEnabled && therm.imageDataUrl) {
      delete therm.imageRawDataUrl;
    }
    if (!ditec.includeAttachment && ditec.snippetImageDataUrl) {
      delete ditec.previewImageDataUrl;
    }
    return {
      ...entry,
      externalReport: { ...entry.externalReport, therm, ditec },
    };
  });
}

function loadInitialSaved(): SavedAssembly[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getAssemblyConfigSignature(spec: AssemblySpec): string {
  const mode = spec.mode === 'libres' ? 'libres' : 'listados';
  if (mode === 'libres') {
    return JSON.stringify({
      mode,
      category: spec.category,
      freeLayers: (spec.freeLayers ?? []).map((l) => ({
        name: l.name,
        thicknessMm: l.thicknessMm,
        hatch: l.hatch,
        materialId: l.materialId ?? null,
        lambdaWmK: l.lambdaWmK ?? null,
        thermalR: l.thermalR ?? null,
        vaporMu: l.vaporMu ?? null,
        vaporMuWet: l.vaporMuWet ?? null,
        vaporSdM: l.vaporSdM ?? null,
        hygroExempt: Boolean(l.hygroExempt),
        allowCavity: Boolean(l.allowCavity),
        spacingCm: l.spacingCm ?? null,
        children: (l.children ?? []).map((c) => ({
          name: c.name,
          thicknessMm: c.thicknessMm,
          hatch: c.hatch,
          materialId: c.materialId ?? null,
          lambdaWmK: c.lambdaWmK ?? null,
          thermalR: c.thermalR ?? null,
          vaporMu: c.vaporMu ?? null,
          vaporMuWet: c.vaporMuWet ?? null,
          vaporSdM: c.vaporSdM ?? null,
          hygroExempt: Boolean(c.hygroExempt),
        })),
      })),
      climate: spec.climate ?? null,
      heatFlow: spec.freeModeOptions?.heatFlow ?? null,
      adjacentBoundary: spec.freeModeOptions?.adjacentBoundary ?? null,
    });
  }
  return JSON.stringify({
    mode,
    category: spec.category,
    coreType: spec.coreType,
    coreDepthMm: spec.coreDepthMm,
    studConfig: spec.studConfig,
    spacingCm: spec.spacingCm,
    faceABoards: spec.faceABoards.map((b) => ({ type: b.type, thicknessMm: b.thicknessMm })),
    faceBBoards: spec.faceBBoards.map((b) => ({ type: b.type, thicknessMm: b.thicknessMm })),
    insulationType: spec.insulationType,
    insulationThicknessMm: spec.insulationThicknessMm,
    insulationDensityKgM3: spec.insulationDensityKgM3,
    doubleInsulation: Boolean(spec.doubleInsulation),
    eifsThicknessMm: spec.eifsThicknessMm ?? 0,
  });
}

function hasAnyExternalData(report: ExternalReportData | null): boolean {
  if (!report) return false;
  return Boolean(
    report.therm.enabled ||
      report.ditec.enabled ||
      report.therm.imageDataUrl ||
      report.therm.uFactorImageDataUrl ||
      report.ditec.snippetImageDataUrl ||
      report.ditec.previewImageDataUrl ||
      report.projectName?.trim()
  );
}

async function waitForImageDecode(dataUrl: string | null): Promise<void> {
  if (!dataUrl || typeof Image === 'undefined') return;
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = dataUrl;
  });
}

export default function App() {
  const initialSharedSpec = useMemo(() => decodeSpecFromHash(window.location.hash), []);
  const [view, setView] = useState<AppView>('configurador');
  const [spec, setSpec] = useState<AssemblySpec>(() => {
    if (initialSharedSpec) return initialSharedSpec;
    return {
      ...PRESET_ASSEMBLIES[0].spec,
      faceABoards: PRESET_ASSEMBLIES[0].spec.faceABoards.map((b) => ({ ...b })),
      faceBBoards: PRESET_ASSEMBLIES[0].spec.faceBBoards.map((b) => ({ ...b })),
    };
  });
  const [savedItems, setSavedItems] = useState<SavedAssembly[]>(loadInitialSaved);
  const [projectMetaMap, setProjectMetaMap] = useState<Record<string, ProjectMeta>>(
    loadProjectMetaMap
  );
  const [customMaterials, setCustomMaterials] = useState<DitecMaterialEntry[]>(() => {
    const initial = loadCustomMaterials();
    syncCustomMaterials(initial);
    return initial;
  });
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [shareSpec, setShareSpec] = useState<AssemblySpec | null>(null);
  const [sharedBannerName, setSharedBannerName] = useState<string | null>(
    initialSharedSpec ? initialSharedSpec.name : null
  );
  const [isPrintPreview, setIsPrintPreview] = useState(false);
  const [printBlockedNotice, setPrintBlockedNotice] = useState(false);
  const [printTitle, setPrintTitle] = useState('');
  const [externalReport, setExternalReport] = useState<ExternalReportData | null>(null);
  const [isExternalModalOpen, setIsExternalModalOpen] = useState(false);
  const [isAssignProjectModalOpen, setIsAssignProjectModalOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [externalClearedNotice, setExternalClearedNotice] = useState(false);
  const [showStartOverlay, setShowStartOverlay] = useState<boolean>(() => !initialSharedSpec);
  const [workspaceMode, setWorkspaceMode] = useState<'disenar' | 'proponer' | 'libres'>('disenar');
  const [proposerReqs, setProposerReqs] = useState<{ minFire: number; minRw: number }>({
    minFire: 0,
    minRw: 0,
  });
  const [pendingFireSelection, setPendingFireSelection] = useState<FireSelectionPayload | null>(null);
  const [pendingAcousticMinRw, setPendingAcousticMinRw] = useState<number | null>(null);
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);
  const [selectedPrintFire, setSelectedPrintFire] = useState<FireSolution | null>(null);
  const [selectedPrintAcoustic, setSelectedPrintAcoustic] = useState<AcousticSolution | null>(null);
  const [printFireCropUrl, setPrintFireCropUrl] = useState<string | null>(null);
  const [printAcousticCropUrl, setPrintAcousticCropUrl] = useState<string | null>(null);
  const [isPreparingPrintCrops, setIsPreparingPrintCrops] = useState(false);
  const [isLibraryMenuOpen, setIsLibraryMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const libraryMenuRef = useRef<HTMLDivElement>(null);
  const configSignature = useMemo(() => getAssemblyConfigSignature(spec), [spec]);
  const prevConfigSignatureRef = useRef<string>(configSignature);
  const skipNextExternalInvalidationRef = useRef(false);
  const leftPaneRef = useRef<HTMLElement>(null);
  const rightPaneRef = useRef<HTMLElement>(null);
  const defaultDocTitleRef = useRef<string>(document.title || 'Soluciones Constructivas');
  const printFallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLibraryMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        libraryMenuRef.current &&
        !libraryMenuRef.current.contains(event.target as Node)
      ) {
        setIsLibraryMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsLibraryMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLibraryMenuOpen]);

  useEffect(() => {
    const onHashChange = () => {
      const decoded = decodeSpecFromHash(window.location.hash);
      if (!decoded) return;
      setSpec(decoded);
      setExternalReport(null);
      setExternalClearedNotice(false);
      setPrintTitle('');
      setSharedBannerName(decoded.name);
      setShowStartOverlay(false);
      setWorkspaceMode(decoded.mode === 'libres' ? 'libres' : 'disenar');
      setView('configurador');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (prevConfigSignatureRef.current === configSignature) return;
    prevConfigSignatureRef.current = configSignature;

    setSelectedPrintFire(null);
    setSelectedPrintAcoustic(null);
    setPrintFireCropUrl(null);
    setPrintAcousticCropUrl(null);

    if (skipNextExternalInvalidationRef.current) {
      skipNextExternalInvalidationRef.current = false;
      return;
    }

    if (externalReport) {
      const hadThermOrDitec = Boolean(
        externalReport.therm.enabled ||
          externalReport.ditec.enabled ||
          externalReport.therm.imageDataUrl ||
          externalReport.therm.uFactorImageDataUrl ||
          externalReport.ditec.snippetImageDataUrl ||
          externalReport.ditec.previewImageDataUrl
      );
      if (externalReport.title && printTitle === externalReport.title) {
        setPrintTitle('');
      }
      if (externalReport.projectName?.trim()) {
        const cleanShell = createDefaultExternalReport('');
        cleanShell.projectName = externalReport.projectName.trim();
        cleanShell.elementPosition = externalReport.elementPosition;
        cleanShell.projectFloors = externalReport.projectFloors;
        cleanShell.projectCity = externalReport.projectCity;
        cleanShell.projectUse = externalReport.projectUse;
        setExternalReport(cleanShell);
      } else {
        setExternalReport(null);
      }
      if (hadThermOrDitec) {
        setExternalClearedNotice(true);
      }
    }
  }, [configSignature, externalReport, printTitle]);

  const clearPrintFallbackTimer = () => {
    if (printFallbackTimerRef.current !== null) {
      window.clearTimeout(printFallbackTimerRef.current);
      printFallbackTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPrintFallbackTimer();
    };
  }, []);

  useEffect(() => {
    if (!isPrintPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPrintPreview(false);
        setPrintBlockedNotice(false);
        document.title = defaultDocTitleRef.current;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPrintPreview]);

  const handleOpenPrintModal = () => {
    setPrintTitle(buildDefaultWallTitle(spec));
    setIsPrintModalOpen(true);
  };

  const triggerPrintWithTitle = (cleanTitle: string, openFallbackIfBlocked: boolean) => {
    clearPrintFallbackTimer();
    let didBeforePrint = false;

    const onBeforePrint = () => {
      didBeforePrint = true;
      clearPrintFallbackTimer();
    };

    const onAfterPrint = () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      clearPrintFallbackTimer();
      document.title = defaultDocTitleRef.current;
    };

    document.title = cleanTitle;
    window.addEventListener('beforeprint', onBeforePrint, { once: true });
    window.addEventListener('afterprint', onAfterPrint, { once: true });

    try {
      window.print();
    } catch {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (openFallbackIfBlocked) {
        setPrintBlockedNotice(true);
        setIsPrintPreview(true);
      }
      return;
    }

    if (openFallbackIfBlocked) {
      printFallbackTimerRef.current = window.setTimeout(() => {
        printFallbackTimerRef.current = null;
        if (!didBeforePrint) {
          window.removeEventListener('beforeprint', onBeforePrint);
          setPrintBlockedNotice(true);
          setIsPrintPreview(true);
        }
      }, 400);
    }
  };

  const prepareAndTriggerPrint = async (
    cleanTitle: string,
    fireSol: FireSolution | null,
    acousticSol: AcousticSolution | null
  ) => {
    if (spec.mode === 'libres' || (!fireSol && !acousticSol)) {
      flushSync(() => {
        setSelectedPrintFire(null);
        setSelectedPrintAcoustic(null);
        setPrintFireCropUrl(null);
        setPrintAcousticCropUrl(null);
        setPrintTitle(cleanTitle);
        setIsPrintModalOpen(false);
        setPrintBlockedNotice(false);
      });
      triggerPrintWithTitle(cleanTitle, true);
      return;
    }

    setIsPreparingPrintCrops(true);
    try {
      const [fireCrop, acousticCrop] = await Promise.all([
        fireSol ? extractFireSolutionCrop(fireSol).catch(() => null) : Promise.resolve(null),
        acousticSol ? extractAcousticSolutionCrop(acousticSol).catch(() => null) : Promise.resolve(null),
      ]);
      await Promise.all([waitForImageDecode(fireCrop), waitForImageDecode(acousticCrop)]);

      flushSync(() => {
        setSelectedPrintFire(fireSol);
        setSelectedPrintAcoustic(acousticSol);
        setPrintFireCropUrl(fireCrop);
        setPrintAcousticCropUrl(acousticCrop);
        setPrintTitle(cleanTitle);
        setIsPrintModalOpen(false);
        setPrintBlockedNotice(false);
      });

      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      triggerPrintWithTitle(cleanTitle, true);
    } finally {
      setIsPreparingPrintCrops(false);
    }
  };

  const handleConfirmPrint = (payload: PrintConfirmPayload) => {
    const cleanTitle = payload.title.trim() || buildDefaultWallTitle(spec);
    void prepareAndTriggerPrint(cleanTitle, payload.fireSolution, payload.acousticSolution);
  };

  const handleRetryPrint = () => {
    const cleanTitle = printTitle.trim() || buildDefaultWallTitle(spec);
    triggerPrintWithTitle(cleanTitle, false);
  };

  const handleExitPrintPreview = () => {
    clearPrintFallbackTimer();
    setIsPrintPreview(false);
    setPrintBlockedNotice(false);
    document.title = defaultDocTitleRef.current;
  };

  const syncProjectMetaFromReport = (report: ExternalReportData | null) => {
    const pName = report?.projectName?.trim();
    const key = normalizeProjectKey(pName);
    if (!pName || !key) return;
    if (!report?.projectFloors && !report?.projectCity?.trim() && !report?.projectUse?.trim()) {
      return;
    }
    setProjectMetaMap((prev) => {
      const existing = prev[key];
      return {
        ...prev,
        [key]: {
          name: existing?.name || pName,
          floors:
            report.projectFloors && report.projectFloors > 0
              ? report.projectFloors
              : existing?.floors,
          city: report.projectCity?.trim() || existing?.city || '',
          use: report.projectUse?.trim() || existing?.use || '',
        },
      };
    });
  };

  const handleApplyExternalReport = (next: ExternalReportData | null) => {
    setExternalReport(next);
    syncProjectMetaFromReport(next);
    setExternalClearedNotice(false);
    if (next?.title) {
      setPrintTitle(next.title);
    }
    setIsExternalModalOpen(false);
  };

  const handleApplyAndPrintExternalReport = (next: ExternalReportData) => {
    const cleanTitle = next.title.trim() || buildDefaultWallTitle(spec);
    syncProjectMetaFromReport(next);
    flushSync(() => {
      setExternalReport({ ...next, title: cleanTitle });
      setExternalClearedNotice(false);
      setPrintTitle(cleanTitle);
      setIsExternalModalOpen(false);
      setPrintBlockedNotice(false);
    });
    triggerPrintWithTitle(cleanTitle, true);
  };

  const handleSaveFromExternalModal = (next: ExternalReportData | null) => {
    const cloned = cloneExternalReport(next);
    syncProjectMetaFromReport(cloned);
    flushSync(() => {
      setExternalReport(cloned);
      setExternalClearedNotice(false);
      if (cloned?.title) {
        setPrintTitle(cloned.title);
      }
      setIsExternalModalOpen(false);
      setIsSaveModalOpen(true);
    });
  };

  const handleThermOverlayChange = (patch: Partial<ThermReportData>) => {
    setExternalReport((prev) =>
      prev ? { ...prev, therm: { ...prev.therm, ...patch } } : prev
    );
  };

  const applyProjectAssignment = (payload: {
    projectName: string;
    elementPosition: BuildingElementPosition;
    projectMeta: ProjectMeta;
  }): ExternalReportData => {
    const cleanName = payload.projectName.trim();
    const key = normalizeProjectKey(cleanName);
    if (key) {
      setProjectMetaMap((prev) => ({
        ...prev,
        [key]: {
          name: cleanName,
          floors: payload.projectMeta.floors ?? 1,
          city: payload.projectMeta.city?.trim() || '',
          use: payload.projectMeta.use?.trim() || '',
        },
      }));
      setSavedItems((prev) =>
        prev.map((item) => {
          if (normalizeProjectKey(item.externalReport?.projectName) !== key) return item;
          if (!item.externalReport) return item;
          return {
            ...item,
            externalReport: {
              ...item.externalReport,
              projectFloors: payload.projectMeta.floors,
              projectCity: payload.projectMeta.city?.trim() || undefined,
              projectUse: payload.projectMeta.use?.trim() || undefined,
            },
          };
        })
      );
    }

    const base =
      cloneExternalReport(externalReport) ??
      createDefaultExternalReport(printTitle.trim() || buildDefaultWallTitle(spec));

    return {
      ...base,
      projectName: cleanName,
      elementPosition: payload.elementPosition,
      projectFloors: payload.projectMeta.floors,
      projectCity: payload.projectMeta.city?.trim() || undefined,
      projectUse: payload.projectMeta.use?.trim() || undefined,
    };
  };

  const handleApplyAssignProject = (payload: {
    projectName: string;
    elementPosition: BuildingElementPosition;
    projectMeta: ProjectMeta;
  }) => {
    const nextReport = applyProjectAssignment(payload);
    setExternalReport(nextReport);
    setExternalClearedNotice(false);
    setIsAssignProjectModalOpen(false);
  };

  const handleApplyAndSaveAssignProject = (payload: {
    projectName: string;
    elementPosition: BuildingElementPosition;
    projectMeta: ProjectMeta;
  }) => {
    const nextReport = applyProjectAssignment(payload);
    flushSync(() => {
      setExternalReport(nextReport);
      setExternalClearedNotice(false);
      setIsAssignProjectModalOpen(false);
      setIsSaveModalOpen(true);
    });
  };

  const handleUnassignProject = () => {
    setExternalReport((prev) => {
      if (!prev) return null;
      const next: ExternalReportData = {
        ...prev,
        projectName: undefined,
        elementPosition: undefined,
        projectFloors: undefined,
        projectCity: undefined,
        projectUse: undefined,
      };
      return hasAnyExternalData(next) ? next : null;
    });
    setIsAssignProjectModalOpen(false);
  };

  const hasActiveExternalReport = Boolean(
    externalReport && (externalReport.therm.enabled || externalReport.ditec.enabled)
  );
  const hasDitecAnnexPage = Boolean(
    externalReport?.ditec.enabled &&
      externalReport.ditec.includeAttachment &&
      externalReport.ditec.previewImageDataUrl
  );

  const scrollPanesToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    leftPaneRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    rightPaneRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
      setStorageWarning(false);
    } catch {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(compactSavedForStorage(savedItems))
        );
        setStorageWarning(false);
      } catch {
        setStorageWarning(true);
      }
    }
  }, [savedItems]);

  const fireResults = useMemo(
    () => matchFireSolutions(spec, FIRE_SOLUTIONS),
    [spec]
  );

  const acousticResults = useMemo(
    () => matchAcousticSolutions(spec, ACOUSTIC_SOLUTIONS),
    [spec]
  );

  const exactFireMatches = useMemo(
    () => fireResults.filter((r) => r.level === 'exacta'),
    [fireResults]
  );

  const exactAcousticMatches = useMemo(
    () => acousticResults.filter((r) => r.level === 'exacta'),
    [acousticResults]
  );

  const { isBetweenUnits, isDivisorioUnits } = useMemo(() => {
    if (spec.category === 'perimetral' || spec.category === 'techumbre') {
      return { isBetweenUnits: false, isDivisorioUnits: false };
    }
    const freeOpts = resolveFreeModeOptions(spec);
    if (spec.mode === 'libres' && freeOpts.hygrothermalCalc) {
      return { isBetweenUnits: false, isDivisorioUnits: false };
    }

    const isAcousticDivisorio = (sol: AcousticSolution | null | undefined): boolean => {
      if (!sol) return false;
      return (
        sol.scope === 'divisorio' ||
        sol.code.startsWith('D.EP.') ||
        /\b(tabique|muro)?\s*divisorio\b/i.test(sol.title)
      );
    };

    const activeAcousticProposal =
      workspaceMode === 'proponer' && selectedProposalId?.startsWith('ac-')
        ? ACOUSTIC_SOLUTIONS.find((s) => s.id === selectedProposalId.slice(3)) ?? null
        : null;

    const divisorioByCategory = spec.category === 'divisorio';
    const divisorioByProposal = isAcousticDivisorio(activeAcousticProposal);
    const divisorioByExactAcoustic =
      spec.mode !== 'libres' &&
      exactAcousticMatches.some((r) => isAcousticDivisorio(r.solution));

    const isDiv =
      divisorioByCategory || divisorioByProposal || divisorioByExactAcoustic;

    let dualReq = false;
    if (spec.mode === 'libres') {
      dualReq = freeOpts.verifyFire && freeOpts.verifyAcoustic;
    } else if (workspaceMode === 'proponer') {
      dualReq = proposerReqs.minFire > 0 && proposerReqs.minRw > 0;
    } else {
      const supportsDualReqCategory =
        spec.category !== 'interior' && spec.category !== 'cielo';
      dualReq =
        supportsDualReqCategory &&
        exactFireMatches.length > 0 &&
        exactAcousticMatches.length > 0 &&
        exactAcousticMatches.some((r) => !r.solution.code.startsWith('I.'));
    }

    return {
      isBetweenUnits: isDiv || dualReq,
      isDivisorioUnits: isDiv,
    };
  }, [
    spec,
    workspaceMode,
    proposerReqs,
    selectedProposalId,
    exactFireMatches,
    exactAcousticMatches,
  ]);

  const handleConfirmSave = (payload: {
    name: string;
    thermalU: number;
    thermalRt: number;
    sdTotalM: number | 'inf' | null;
    projectName?: string;
    elementPosition?: BuildingElementPosition;
  }) => {
    const topFire = fireResults[0];
    const topAcoustic = acousticResults[0];
    const newId = `det-${Date.now()}`;
    const updatedSpec: AssemblySpec = {
      ...spec,
      id: newId,
      name: payload.name,
      faceABoards: spec.faceABoards.map((b) => ({ ...b })),
      faceBBoards: spec.faceBBoards.map((b) => ({ ...b })),
      freeLayers: spec.freeLayers?.map((l) => cloneFreeLayer(l)),
    };

    const cleanProjectName = payload.projectName?.trim() || '';
    const projectKey = normalizeProjectKey(cleanProjectName);
    const existingMeta = projectKey ? projectMetaMap[projectKey] : undefined;

    let mergedExternal = cloneExternalReport(externalReport);
    if (cleanProjectName) {
      if (!mergedExternal) {
        mergedExternal = createDefaultExternalReport(payload.name);
      }
      mergedExternal.title = payload.name;
      mergedExternal.projectName = cleanProjectName;
      mergedExternal.elementPosition = payload.elementPosition;
      if (existingMeta) {
        if (existingMeta.floors) mergedExternal.projectFloors = existingMeta.floors;
        if (existingMeta.city) mergedExternal.projectCity = existingMeta.city;
        if (existingMeta.use) mergedExternal.projectUse = existingMeta.use;
      }
      if (projectKey && !existingMeta) {
        setProjectMetaMap((prev) => {
          if (prev[projectKey]) return prev;
          return {
            ...prev,
            [projectKey]: {
              name: cleanProjectName,
              floors: mergedExternal?.projectFloors ?? 1,
              city: mergedExternal?.projectCity ?? '',
              use: mergedExternal?.projectUse ?? '',
            },
          };
        });
      }
    } else if (mergedExternal) {
      mergedExternal.projectName = undefined;
      mergedExternal.elementPosition = undefined;
      mergedExternal.projectFloors = undefined;
      mergedExternal.projectCity = undefined;
      mergedExternal.projectUse = undefined;
      if (hasActiveExternalReport) {
        mergedExternal.title = payload.name;
      } else if (!hasAnyExternalData(mergedExternal)) {
        mergedExternal = null;
      }
    }

    const isFree = spec.mode === 'libres';
    const entry: SavedAssembly = {
      spec: updatedSpec,
      savedAt: new Date().toISOString(),
      ...(isFree
        ? {}
        : {
            topFireCode: topFire?.solution.code,
            topFireRating: topFire?.solution.fireRating,
            topFireScore: topFire?.score,
            topAcousticCode: topAcoustic?.solution.code,
            topAcousticMetric: topAcoustic
              ? `${topAcoustic.solution.metricLabel} ${topAcoustic.solution.rw} dB`
              : undefined,
            topAcousticScore: topAcoustic?.score,
          }),
      thermalU: payload.thermalU,
      thermalRt: payload.thermalRt,
      sdTotalM: payload.sdTotalM,
      printTitle: printTitle.trim() || mergedExternal?.title?.trim() || payload.name,
      externalReport: cloneExternalReport(mergedExternal),
    };

    setSpec((prev) => ({ ...prev, name: payload.name }));
    setPrintTitle(payload.name);
    setExternalReport(cloneExternalReport(mergedExternal));
    setSavedItems((prev) => [entry, ...prev]);
    setIsSaveModalOpen(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const handleStartDesigner = () => {
    setSpec((prev) => ({ ...prev, mode: 'listados' }));
    setWorkspaceMode('disenar');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleStartProposer = () => {
    setWorkspaceMode('proponer');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleStartFreeLayers = () => {
    setSpec((prev) => {
      const nextLayers =
        prev.freeLayers && prev.freeLayers.length > 0
          ? prev.freeLayers
          : buildFreeLayersFromSpec(prev);
      return {
        ...prev,
        mode: 'libres',
        freeLayers: nextLayers,
        freeModeOptions: resolveFreeModeOptions(prev),
      };
    });
    setWorkspaceMode('libres');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleStartSaved = () => {
    setShowStartOverlay(false);
    setView('guardados');
    scrollPanesToTop();
  };

  const handleStartRequirements = () => {
    setShowStartOverlay(false);
    setView('requisitos');
    scrollPanesToTop();
  };

  const handleApplyFireFromRequirements = (payload: FireSelectionPayload) => {
    setPendingFireSelection(payload);
    setWorkspaceMode('proponer');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleApplyAcousticFromRequirements = (minRw: number) => {
    setPendingAcousticMinRw(minRw);
    setWorkspaceMode('proponer');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const specFromFire = (sol: FireSolution): AssemblySpec => ({
    id: `fire-${sol.id}`,
    code: sol.code,
    name: sol.title,
    category: sol.category,
    coreType: sol.coreType,
    coreDepthMm: sol.coreDepthMm,
    studConfig: sol.studConfig,
    spacingCm: sol.spacingCm ?? 0,
    faceABoards: sol.faceA.map((b) => ({ ...b })),
    faceBBoards: sol.faceB.map((b) => ({ ...b })),
    insulationType: sol.insulationType,
    insulationThicknessMm: sol.insulationThicknessMm,
    insulationDensityKgM3: sol.insulationDensityKgM3,
    doubleInsulation: sol.doubleInsulation,
    eifsThicknessMm: sol.eifsThicknessMm,
  });

  const specFromAcoustic = (sol: AcousticSolution): AssemblySpec => ({
    id: `ac-${sol.id}`,
    code: sol.code,
    name: sol.title,
    category: sol.category,
    coreType: sol.coreType,
    coreDepthMm: sol.coreDepthMm,
    studConfig: sol.studConfig,
    spacingCm: sol.spacingCm ?? 0,
    faceABoards: sol.faceA.map((b) => ({ ...b })),
    faceBBoards: sol.faceB.map((b) => ({ ...b })),
    insulationType: sol.insulationType,
    insulationThicknessMm: sol.insulationThicknessMm,
    insulationDensityKgM3: sol.insulationDensityKgM3,
    doubleInsulation: sol.doubleInsulation,
    eifsThicknessMm: sol.eifsThicknessMm,
  });

  const handlePreviewFireProposal = (sol: FireSolution) => {
    setSpec(specFromFire(sol));
    setSelectedProposalId(`fire-${sol.id}`);
    setShowStartOverlay(false);
  };

  const handlePreviewAcousticProposal = (sol: AcousticSolution) => {
    setSpec(specFromAcoustic(sol));
    setSelectedProposalId(`ac-${sol.id}`);
    setShowStartOverlay(false);
  };

  const handleLoadFireSolution = (sol: FireSolution) => {
    setSpec(specFromFire(sol));
    setSelectedProposalId(`fire-${sol.id}`);
    setWorkspaceMode('disenar');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleLoadAcousticSolution = (sol: AcousticSolution) => {
    setSpec(specFromAcoustic(sol));
    setSelectedProposalId(`ac-${sol.id}`);
    setWorkspaceMode('disenar');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleLoadSaved = (entry: SavedAssembly) => {
    const savedSpec = entry.spec;
    const nextSpec: AssemblySpec = {
      ...savedSpec,
      faceABoards: savedSpec.faceABoards.map((b) => ({ ...b })),
      faceBBoards: savedSpec.faceBBoards.map((b) => ({ ...b })),
      freeLayers: savedSpec.freeLayers?.map((l) => cloneFreeLayer(l)),
    };
    skipNextExternalInvalidationRef.current =
      getAssemblyConfigSignature(nextSpec) !== configSignature;
    setSpec(nextSpec);
    setExternalReport(cloneExternalReport(entry.externalReport));
    setExternalClearedNotice(false);
    setPrintTitle(entry.printTitle || entry.externalReport?.title || '');
    setWorkspaceMode(savedSpec.mode === 'libres' ? 'libres' : 'disenar');
    setShowStartOverlay(false);
    setView('configurador');
    scrollPanesToTop();
  };

  const handleDuplicateSaved = (entry: SavedAssembly) => {
    const savedSpec = entry.spec;
    const copyId = `det-${Date.now()}`;
    const duplicated: SavedAssembly = {
      ...entry,
      spec: {
        ...savedSpec,
        id: copyId,
        code: `${savedSpec.code}-B`,
        name: `${savedSpec.name} (copia)`,
        faceABoards: savedSpec.faceABoards.map((b) => ({ ...b })),
        faceBBoards: savedSpec.faceBBoards.map((b) => ({ ...b })),
        freeLayers: savedSpec.freeLayers?.map((l) => cloneFreeLayer(l, true)),
      },
      printTitle: entry.printTitle ? `${entry.printTitle} (copia)` : undefined,
      externalReport: cloneExternalReport(entry.externalReport),
      savedAt: new Date().toISOString(),
    };
    setSavedItems((prev) => [duplicated, ...prev]);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.spec.id !== id));
  };

  const handleImportSaved = (imported: SavedAssembly[]) => {
    setSavedItems((prev) => [...imported, ...prev]);
    for (const item of imported) {
      syncProjectMetaFromReport(item.externalReport ?? null);
    }
  };

  useEffect(() => {
    saveProjectMetaMap(projectMetaMap);
  }, [projectMetaMap]);

  const handleUpdateProjectMeta = (projectKey: string, meta: ProjectMeta) => {
    setProjectMetaMap((prev) => ({
      ...prev,
      [projectKey]: meta,
    }));
    setSavedItems((prev) =>
      prev.map((item) => {
        if (normalizeProjectKey(item.externalReport?.projectName) !== projectKey) return item;
        if (!item.externalReport) return item;
        return {
          ...item,
          externalReport: {
            ...item.externalReport,
            projectFloors: meta.floors,
            projectCity: meta.city || undefined,
            projectUse: meta.use || undefined,
          },
        };
      })
    );
  };

  const handleUpdateEntryPosition = (entryId: string, position: BuildingElementPosition) => {
    setSavedItems((prev) =>
      prev.map((item) => {
        if (item.spec.id !== entryId) return item;
        const baseReport: ExternalReportData = item.externalReport ?? {
          title: item.printTitle || item.spec.name,
          therm: {
            enabled: false,
            overlayMode: 'split_v',
            splitPct: 50,
            opacityPct: 72,
            scale: 1,
            scaleX: 1,
            scaleY: 1,
            offsetX: 0,
            offsetY: 0,
          },
          ditec: {
            enabled: false,
            includeAttachment: false,
            surfaceStatus: 'auto',
            interstitialStatus: 'auto',
          },
        };
        return {
          ...item,
          externalReport: {
            ...baseReport,
            elementPosition: position,
          },
        };
      })
    );
  };

  const existingProjectsList = useMemo<ProjectMeta[]>(() => {
    const map = new Map<string, { displayName: string; entries: SavedAssembly[] }>();
    for (const item of savedItems) {
      const pName = item.externalReport?.projectName?.trim();
      const key = normalizeProjectKey(pName);
      if (!key || !pName) continue;
      const g = map.get(key);
      if (g) g.entries.push(item);
      else map.set(key, { displayName: pName, entries: [item] });
    }
    return Array.from(map.values())
      .map((g) => resolveProjectMeta(g.displayName, g.entries, projectMetaMap))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [savedItems, projectMetaMap]);

  useEffect(() => {
    syncCustomMaterials(customMaterials);
    saveCustomMaterials(customMaterials);
  }, [customMaterials]);

  const handleSaveCustomMaterial = (material: DitecMaterialEntry) => {
    setCustomMaterials((prev) => {
      const exists = prev.some((m) => m.id === material.id);
      const next = exists
        ? prev.map((m) => (m.id === material.id ? material : m))
        : [material, ...prev];
      syncCustomMaterials(next);
      return next;
    });
  };

  const handleDeleteCustomMaterial = (id: string) => {
    setCustomMaterials((prev) => {
      const next = prev.filter((m) => m.id !== id);
      syncCustomMaterials(next);
      return next;
    });
  };

  const handleImportCustomMaterials = (imported: DitecMaterialEntry[]) => {
    setCustomMaterials((prev) => {
      const next = [...imported, ...prev];
      syncCustomMaterials(next);
      return next;
    });
  };

  const libraryItems: {
    id: AppView;
    label: string;
    description: string;
    icon: typeof Database;
    badge?: string;
  }[] = [
    {
      id: 'listados',
      label: 'Listados oficiales',
      description: 'Fuego y acústica MINVU',
      icon: Database,
    },
    {
      id: 'materiales',
      label: 'Materiales',
      description: 'Propiedades térmicas DITEC y propios',
      icon: Package,
      badge: customMaterials.length > 0 ? String(customMaterials.length) : undefined,
    },
    {
      id: 'normativas',
      label: 'Normativas',
      description: 'Guía OGUC y documentos PDF',
      icon: BookOpen,
    },
  ];

  const activeLibraryItem = libraryItems.find((item) => item.id === view) ?? null;

  const navigateToView = (target: AppView) => {
    setShowStartOverlay(false);
    setIsLibraryMenuOpen(false);
    setIsMobileMenuOpen(false);
    setView(target);
  };

  return (
    <div
      className={`min-h-screen bg-[#f5f6f8] text-slate-900 flex flex-col print:h-auto print:overflow-visible ${
        view === 'configurador' && !isPrintPreview ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      {/* 3-zone top bar */}
      <header
        className={`sticky top-0 z-30 bg-white border-b border-slate-200 shrink-0 no-print ${
          isPrintPreview ? 'hidden' : ''
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-3 lg:gap-6">
          {/* Left: Brand */}
          <button
            type="button"
            onClick={() => {
              setIsPrintPreview(false);
              setPrintBlockedNotice(false);
              setIsLibraryMenuOpen(false);
              setIsMobileMenuOpen(false);
              setView('configurador');
              setShowStartOverlay(true);
              scrollPanesToTop();
            }}
            title="Volver a la portada"
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <img
              src={LOGO_PATH}
              alt="MAS — Max Ampuero Simpson"
              className="w-8 h-8 object-contain shrink-0"
            />
            <div className="font-display text-lg font-bold tracking-wide text-slate-900 whitespace-nowrap uppercase">
              Soluciones Constructivas
            </div>
          </button>

          {/* Center: Compact 5-item Navigation (no horizontal scrollbar) */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Secciones principales">
            <button
              type="button"
              onClick={() => navigateToView('requisitos')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'requisitos'
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
              Requisitos
            </button>

            <button
              type="button"
              onClick={() => {
                setShowStartOverlay(false);
                setIsLibraryMenuOpen(false);
                setIsMobileMenuOpen(false);
                setView('configurador');
                setWorkspaceMode(spec.mode === 'libres' ? 'libres' : 'disenar');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'configurador' && workspaceMode !== 'proponer'
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              Configurador
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLibraryMenuOpen(false);
                setIsMobileMenuOpen(false);
                handleStartProposer();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'configurador' && workspaceMode === 'proponer'
                  ? 'bg-blue-50 text-blue-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
              Propuestas
            </button>

            <button
              type="button"
              onClick={() => navigateToView('guardados')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'guardados'
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span>Guardados</span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                ({savedItems.length})
              </span>
            </button>

            {/* Grouped Reference Dropdown: Listados, Materiales, Normativas */}
            <div ref={libraryMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsLibraryMenuOpen((open) => !open)}
                aria-expanded={isLibraryMenuOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeLibraryItem || isLibraryMenuOpen
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {activeLibraryItem
                    ? activeLibraryItem.id === 'listados'
                      ? 'Listados'
                      : activeLibraryItem.label
                    : 'Biblioteca'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    isLibraryMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isLibraryMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-40"
                >
                  <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Consultas y referencia
                  </div>
                  {libraryItems.map((item) => {
                    const Icon = item.icon;
                    const active = view === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => navigateToView(item.id)}
                        className={`w-full px-3 py-2 flex items-start gap-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-100 text-slate-900'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            active ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="font-mono text-[10.5px] text-slate-500 tabular-nums">
                                ({item.badge})
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                            {item.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right: Share & Save actions + Mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShareSpec(spec)}
              title="Generar enlace editable para compartir este detalle"
              className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Compartir</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSaveModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                justSaved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              {justSaved ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  Guardado
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {hasActiveExternalReport ? 'Guardar reporte' : 'Guardar detalle'}
                  </span>
                  <span className="sm:hidden">Guardar</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label={isMobileMenuOpen ? 'Cerrar menú de secciones' : 'Abrir menú de secciones'}
              aria-expanded={isMobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center p-1.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Narrow Screen Section Grid (no horizontal scrollbar) */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => navigateToView('requisitos')}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded border text-left cursor-pointer ${
                  view === 'requisitos'
                    ? 'bg-slate-100 border-slate-300 text-slate-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
                Requisitos
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowStartOverlay(false);
                  setIsMobileMenuOpen(false);
                  setView('configurador');
                  setWorkspaceMode(spec.mode === 'libres' ? 'libres' : 'disenar');
                }}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded border text-left cursor-pointer ${
                  view === 'configurador' && workspaceMode !== 'proponer'
                    ? 'bg-slate-100 border-slate-300 text-slate-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Configurador
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleStartProposer();
                }}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded border text-left cursor-pointer ${
                  view === 'configurador' && workspaceMode === 'proponer'
                    ? 'bg-blue-50 border-blue-200 text-blue-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                Propuestas
              </button>
              <button
                type="button"
                onClick={() => navigateToView('guardados')}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded border text-left cursor-pointer ${
                  view === 'guardados'
                    ? 'bg-slate-100 border-slate-300 text-slate-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 shrink-0" />
                Guardados ({savedItems.length})
              </button>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Biblioteca y consulta
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {libraryItems.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateToView(item.id)}
                      className={`flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-medium rounded border cursor-pointer ${
                        active
                          ? 'bg-slate-100 border-slate-300 text-slate-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {item.id === 'listados' ? 'Listados' : item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {storageWarning && (
          <div className="bg-amber-50 border-t border-amber-200 px-4 lg:px-6 py-1.5 text-[11px] text-amber-900 flex items-center justify-between gap-2">
            <span>
              El almacenamiento del navegador está lleno por las imágenes adjuntas. Exporta tus reportes a JSON desde «Guardados» para no perder cambios.
            </span>
            <button
              type="button"
              onClick={() => setStorageWarning(false)}
              className="text-amber-700 hover:text-amber-950 p-0.5 cursor-pointer"
              aria-label="Cerrar aviso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* Main content */}
      <main
        className={`flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-4 lg:px-6 print:overflow-visible print:py-0 ${
          view === 'configurador' && !isPrintPreview ? 'py-5 lg:py-0 lg:overflow-hidden' : 'py-5'
        }`}
      >
        {view === 'configurador' && (
          <div
            className={
              isPrintPreview
                ? 'block max-w-[820px] mx-auto space-y-3 print:max-w-none print:space-y-0'
                : 'grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-5 lg:h-full print:block print:h-auto'
            }
          >
            <aside
              ref={leftPaneRef}
              className={`lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:py-5 lg:pr-1.5 pane-scroll space-y-3 no-print transition-opacity ${
                isPrintPreview ? 'hidden' : ''
              } ${showStartOverlay ? 'hidden lg:block lg:order-1 opacity-60 pointer-events-none select-none' : ''}`}
            >
              {sharedBannerName && (
                <div className="flex items-start justify-between gap-2 bg-blue-50 border border-blue-200 text-blue-900 rounded-md px-3 py-2 text-[11px] leading-snug">
                  <div className="min-w-0">
                    <span className="font-semibold">Detalle compartido cargado:</span>{' '}
                    <span className="break-words">{sharedBannerName}</span>. Puedes editarlo y guardar tu propia copia.
                  </div>
                  <button
                    type="button"
                    onClick={() => setSharedBannerName(null)}
                    aria-label="Cerrar aviso"
                    className="p-0.5 text-blue-500 hover:text-blue-800 rounded shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {workspaceMode === 'proponer' ? (
                <SolutionProposer
                  fireSolutions={FIRE_SOLUTIONS}
                  acousticSolutions={ACOUSTIC_SOLUTIONS}
                  selectedSolutionId={selectedProposalId}
                  onPreviewFire={handlePreviewFireProposal}
                  onPreviewAcoustic={handlePreviewAcousticProposal}
                  onOpenInConfigurator={(sol, kind) =>
                    kind === 'fire'
                      ? handleLoadFireSolution(sol as FireSolution)
                      : handleLoadAcousticSolution(sol as AcousticSolution)
                  }
                  onRequirementsChange={setProposerReqs}
                  onBackToDesigner={handleStartDesigner}
                  externalFireSelection={pendingFireSelection}
                  externalAcousticMinRw={pendingAcousticMinRw}
                />
              ) : (
                <AssemblyForm spec={spec} onChange={setSpec} customMaterials={customMaterials} />
              )}

              <footer className="bg-white border border-slate-200 rounded-md p-3.5 flex items-start gap-3">
                <img
                  src={LOGO_PATH}
                  alt="Logo MAS"
                  className="w-11 h-11 object-contain shrink-0 mt-0.5"
                />
                <div className="min-w-0 leading-snug">
                  <div className="font-display text-base font-bold tracking-wide text-slate-900">
                    MAX AMPUERO SIMPSON
                  </div>
                  <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                    ARQUITECTO
                  </div>
                  <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                    ASESOR SUSTENTABLE
                  </div>
                  <div className="text-[10px] font-mono font-medium text-slate-500 mt-1">
                    CES | CVS | CEV | MINERGIE | ENV SP
                  </div>
                  <a
                    href="mailto:mampuero@runbox.com"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-700 hover:underline mt-2 break-all"
                  >
                    <Mail className="w-3 h-3 shrink-0" />
                    mampuero@runbox.com
                  </a>
                </div>
              </footer>
            </aside>
            {isPrintPreview && (
              <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-300 rounded-md px-4 py-2.5 text-xs text-amber-950">
                <div className="min-w-0 leading-snug">
                  {printBlockedNotice ? (
                    <>
                      <span className="font-semibold">
                        El navegador bloqueó el cuadro automático de impresión desde esta vista.
                      </span>{' '}
                      Presiona <kbd className="px-1.5 py-0.5 font-mono text-[10px] bg-white border border-amber-300 rounded">Ctrl + P</kbd> para imprimir esta lámina, o abre la app en una pestaña independiente.
                    </>
                  ) : (
                    <span>Vista previa de la ficha técnica vertical.</span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRetryPrint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Imprimir ahora
                  </button>
                  <button
                    type="button"
                    onClick={handleExitPrintPreview}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Volver al editor
                  </button>
                </div>
              </div>
            )}
            <section
              ref={rightPaneRef}
              className={
                isPrintPreview
                  ? 'bg-white border border-slate-300 shadow-lg rounded-md p-6 flex flex-col gap-3 min-h-[1060px] print:min-h-0 print:border-0 print:shadow-none print:rounded-none print:p-0 print:gap-0 print:block print-sheet-wrapper'
                  : `relative space-y-4 min-w-0 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:py-5 lg:pr-1.5 pane-scroll print:overflow-visible print:h-auto print:py-0 print:space-y-0 print-sheet-wrapper ${
                      showStartOverlay ? 'order-1 lg:order-2 lg:overflow-hidden' : ''
                    }`
              }
            >
              {/* Initial start overlay shown over a blurred detail preview on desktop, and directly at top on mobile */}
              {showStartOverlay && !isPrintPreview && (
                <div className="no-print relative lg:absolute lg:inset-0 z-20 flex items-start justify-center p-0 sm:p-2 lg:p-4 bg-transparent lg:bg-white/45 lg:backdrop-blur-[2px] rounded-md lg:overflow-y-auto pane-scroll">
                  <div className="w-full max-w-xl my-auto bg-white lg:bg-white/95 border border-slate-200 shadow-sm lg:shadow-xl rounded-xl p-4 sm:p-5 space-y-3.5">
                    <div className="text-center space-y-1">
                      <div className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                        Soluciones Constructivas
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wide text-slate-900 leading-tight">
                        ¿Cómo quieres comenzar?
                      </h2>
                      <p className="text-xs text-slate-600 max-w-md mx-auto leading-snug">
                        Elige una modalidad para configurar tu detalle, buscar en listados oficiales, analizar capas libres, revisar requisitos o abrir un guardado.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                      <button
                        type="button"
                        onClick={handleStartDesigner}
                        className="group flex items-start gap-2.5 p-2.5 sm:p-3 rounded-lg border border-slate-200 bg-white hover:border-blue-600 hover:bg-blue-50/40 transition-all cursor-pointer shadow-xs hover:shadow-sm text-left"
                      >
                        <div className="w-8 h-8 rounded-md bg-slate-900 text-white group-hover:bg-blue-700 flex items-center justify-center transition-colors shrink-0 mt-0.5">
                          <SlidersHorizontal className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[13px] font-bold text-slate-900 leading-tight">
                            Diseñar una solución
                          </div>
                          <div className="text-[11px] text-slate-600 leading-snug">
                            Configura muros, cielos, losas, entrepisos o techumbres con listados oficiales.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={handleStartProposer}
                        className="group flex items-start gap-2.5 p-2.5 sm:p-3 rounded-lg border border-blue-200 bg-blue-50/40 hover:border-blue-700 hover:bg-blue-50 transition-all cursor-pointer shadow-xs hover:shadow-sm text-left"
                      >
                        <div className="w-8 h-8 rounded-md bg-blue-700 text-white group-hover:bg-blue-800 flex items-center justify-center transition-colors shrink-0 mt-0.5">
                          <Lightbulb className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[13px] font-bold text-slate-900 leading-tight">
                            Buscar soluciones
                          </div>
                          <div className="text-[11px] text-slate-600 leading-snug">
                            Elige núcleo, resistencia al fuego, acústica y configuración para ver alternativas al instante.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={handleStartFreeLayers}
                        className="group flex items-start gap-2.5 p-2.5 sm:p-3 rounded-lg border border-slate-200 bg-white hover:border-emerald-600 hover:bg-emerald-50/40 transition-all cursor-pointer shadow-xs hover:shadow-sm text-left"
                      >
                        <div className="w-8 h-8 rounded-md bg-emerald-700 text-white group-hover:bg-emerald-800 flex items-center justify-center transition-colors shrink-0 mt-0.5">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[13px] font-bold text-slate-900 leading-tight">
                            Capas libres
                          </div>
                          <div className="text-[11px] text-slate-600 leading-snug">
                            Arma capas personalizadas con cálculo térmico e higrotérmico Glaser.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={handleStartSaved}
                        className="group flex items-start gap-2.5 p-2.5 sm:p-3 rounded-lg border border-slate-200 bg-white hover:border-amber-600 hover:bg-amber-50/40 transition-all cursor-pointer shadow-xs hover:shadow-sm text-left"
                      >
                        <div className="w-8 h-8 rounded-md bg-amber-600 text-white group-hover:bg-amber-700 flex items-center justify-center transition-colors shrink-0 mt-0.5">
                          <FolderOpen className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[13px] font-bold text-slate-900 leading-tight">
                            Cargar un detalle guardado
                          </div>
                          <div className="text-[11px] text-slate-600 leading-snug">
                            {savedItems.length > 0
                              ? `Abre uno de tus ${savedItems.length} ${savedItems.length === 1 ? 'detalle guardado' : 'detalles guardados'} o importa un JSON.`
                              : 'Abre tus detalles guardados localmente o importa un archivo JSON.'}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={handleStartRequirements}
                        className="group sm:col-span-2 flex items-start sm:items-center gap-2.5 p-2.5 sm:p-3 rounded-lg border border-orange-200 bg-orange-50/45 hover:border-orange-600 hover:bg-orange-50 transition-all cursor-pointer shadow-xs hover:shadow-sm text-left"
                      >
                        <div className="w-8 h-8 rounded-md bg-orange-600 text-white group-hover:bg-orange-700 flex items-center justify-center transition-colors shrink-0">
                          <ClipboardCheck className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[13px] font-bold text-slate-900 leading-tight">
                            Revisar requisitos
                          </div>
                          <div className="text-[11px] text-slate-600 leading-snug">
                            Consulta exigencias de fuego, acústica y acondicionamiento térmico OGUC (y PPDA Aysén) según destino, ciudad, pisos y superficie.
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div
                className={
                  showStartOverlay && !isPrintPreview
                    ? 'hidden lg:block space-y-4 blur-[6px] opacity-65 pointer-events-none select-none scale-[1.01] transition-all print:block print:blur-0 print:opacity-100 print:scale-100'
                    : isPrintPreview
                    ? 'flex flex-col gap-3 flex-1 print:block print:gap-0'
                    : 'space-y-4 print:space-y-0'
                }
              >
              {/* Print-only executive header (logo top + wall title) */}
              <div
                className={`${
                  isPrintPreview ? 'flex' : 'hidden print:flex'
                } items-center justify-between gap-4 pb-2.5 border-b-2 border-slate-900 print-avoid-break`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={LOGO_PATH}
                    alt="MAS — Max Ampuero Simpson"
                    className="w-12 h-12 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Ficha técnica · Solución constructiva
                      {externalReport?.projectName ? ` · ${externalReport.projectName}` : ''}
                    </div>
                    <h1 className="font-display text-xl font-bold uppercase tracking-wide text-slate-900 leading-tight">
                      {printTitle || externalReport?.title || buildDefaultWallTitle(spec)}
                    </h1>
                    {externalReport?.authorNote && (
                      <div className="text-[9px] text-slate-600 mt-0.5 leading-snug">
                        {externalReport.authorNote}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono text-[9px] text-slate-600 leading-snug">
                  <div className="font-semibold text-slate-900">
                    Espesor total: {computeTotalThicknessMm(spec)} mm
                  </div>
                  <div>
                    Modo: {spec.mode === 'libres' ? 'Capas libres' : 'Materiales listados'}
                  </div>
                  <div>
                    {new Date().toLocaleDateString('es-CL', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>

              {/* Compact active external report banner (screen only) */}
              {hasActiveExternalReport && externalReport && (
                <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-blue-50/70 border border-blue-200 rounded-md px-3.5 py-2 text-[11px] text-blue-950">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <span className="font-semibold">Respaldos externos activos:</span>
                    {externalReport.therm.enabled && (
                      <span className="font-mono text-[10.5px] bg-white border border-blue-200 rounded px-1.5 py-0.5 text-blue-800">
                        THERM
                        {externalReport.therm.uValue
                          ? ` U=${externalReport.therm.uValue.toFixed(2)}`
                          : ''}
                        {externalReport.therm.imageDataUrl ? ' + Térmica' : ''}
                        {externalReport.therm.uFactorImageDataUrl ? ' + U-factor' : ''}
                      </span>
                    )}
                    {externalReport.ditec.enabled && (
                      <span className="font-mono text-[10.5px] bg-white border border-emerald-200 rounded px-1.5 py-0.5 text-emerald-800">
                        DITEC
                        {externalReport.ditec.fileName
                          ? ` · ${externalReport.ditec.fileName}`
                          : ''}
                        {externalReport.ditec.snippetImageDataUrl ? ' + recorte' : ''}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsExternalModalOpen(true)}
                      className="text-[11px] font-semibold text-blue-800 hover:underline cursor-pointer"
                    >
                      Editar externos
                    </button>
                    <button
                      type="button"
                      onClick={() => setExternalReport(null)}
                      aria-label="Quitar respaldos externos"
                      className="p-0.5 text-blue-500 hover:text-blue-800 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {externalReport?.projectName?.trim() && (
                <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-emerald-50/75 border border-emerald-200 rounded-md px-3.5 py-2 text-[11px] text-emerald-950">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <Building2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="font-semibold">Proyecto asignado:</span>
                    <span className="font-semibold text-slate-900 truncate">
                      {externalReport.projectName.trim()}
                    </span>
                    {externalReport.elementPosition &&
                      BUILDING_POSITION_MAP[externalReport.elementPosition] && (
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                            BUILDING_POSITION_MAP[externalReport.elementPosition].bgClass
                          } ${BUILDING_POSITION_MAP[externalReport.elementPosition].textClass} ${
                            BUILDING_POSITION_MAP[externalReport.elementPosition].borderClass
                          }`}
                        >
                          {BUILDING_POSITION_MAP[externalReport.elementPosition].shortLabel}
                        </span>
                      )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAssignProjectModalOpen(true)}
                      className="text-[11px] font-semibold text-emerald-800 hover:underline cursor-pointer"
                    >
                      Editar proyecto
                    </button>
                    <button
                      type="button"
                      onClick={handleUnassignProject}
                      aria-label="Quitar proyecto asignado"
                      className="p-0.5 text-emerald-600 hover:text-emerald-900 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {!hasActiveExternalReport && externalClearedNotice && (
                <div className="no-print flex items-center justify-between gap-2 bg-amber-50/80 border border-amber-200 rounded-md px-3.5 py-2 text-[11px] text-amber-900">
                  <span>
                    Se eliminaron los respaldos externos (THERM / DITEC) porque cambió la configuración del elemento y perdieron validez.
                  </span>
                  <button
                    type="button"
                    onClick={() => setExternalClearedNotice(false)}
                    aria-label="Cerrar aviso"
                    className="p-0.5 text-amber-600 hover:text-amber-900 rounded shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <SectionDiagram
                spec={spec}
                isBetweenUnits={isBetweenUnits}
                isDivisorioUnits={isDivisorioUnits}
                onRequestPrint={handleOpenPrintModal}
                onRequestExternalReport={() => setIsExternalModalOpen(true)}
                hasExternalReport={hasActiveExternalReport}
                onRequestAssignProject={() => setIsAssignProjectModalOpen(true)}
                assignedProjectName={externalReport?.projectName?.trim() || null}
                thermOverlay={externalReport?.therm ?? null}
                onThermOverlayChange={handleThermOverlayChange}
                onFreeLayersChange={(nextLayers) =>
                  setSpec((prev) => ({ ...prev, mode: 'libres', freeLayers: nextLayers }))
                }
              />
              {(() => {
                if (spec.mode === 'libres') {
                  const opts = resolveFreeModeOptions(spec);
                  const showCatalog =
                    opts.verifyFire || opts.verifyAcoustic || opts.verifyThermal;
                  return (
                    <>
                      {opts.hygrothermalCalc && (
                        <HygrothermalPanel
                          spec={spec}
                          externalReport={externalReport}
                          onClimateChange={(climate) =>
                            setSpec((prev) => ({ ...prev, climate }))
                          }
                          onApplySpec={(nextSpec) => setSpec(nextSpec)}
                        />
                      )}
                      {!opts.hygrothermalCalc &&
                        externalReport?.therm.enabled &&
                        externalReport.therm.uFactorImageDataUrl && (
                          <div className="border border-blue-200 rounded-md bg-white overflow-hidden print-avoid-break">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-blue-50/60 border-b border-blue-200 text-[10.5px] print:px-2 print:py-0.5 print:text-[8.5px]">
                              <span className="font-semibold text-blue-900">
                                Respaldo ventana U-factor · THERM
                              </span>
                              <span className="font-mono text-slate-600">
                                {externalReport.therm.uValue
                                  ? `U = ${externalReport.therm.uValue.toFixed(3)} W/m²K`
                                  : externalReport.therm.reportReference ||
                                    externalReport.therm.uFactorImageFileName ||
                                    'Captura de respaldo'}
                              </span>
                            </div>
                            <div className="p-2 flex items-center justify-center bg-slate-50/50 print:p-1.5">
                              <img
                                src={externalReport.therm.uFactorImageDataUrl}
                                alt="Respaldo ventana U-factor de THERM"
                                className="max-w-full max-h-56 object-contain rounded border border-slate-200 bg-white print:max-h-[48mm]"
                              />
                            </div>
                          </div>
                        )}
                      {showCatalog && (
                        <>
                          <PrintCatalogSummary
                            spec={spec}
                            fireResults={fireResults}
                            acousticResults={acousticResults}
                            showFire={opts.verifyFire}
                            showAcoustic={opts.verifyAcoustic}
                            showThermal={opts.verifyThermal}
                            alwaysVisible={isPrintPreview}
                          />
                          <div className={isPrintPreview ? 'hidden' : 'print:hidden'}>
                            <ResultsPanel
                              spec={spec}
                              fireResults={fireResults}
                              acousticResults={acousticResults}
                              onLoadFire={handleLoadFireSolution}
                              onLoadAcoustic={handleLoadAcousticSolution}
                              showFire={opts.verifyFire}
                              showAcoustic={opts.verifyAcoustic}
                              showThermal={opts.verifyThermal}
                            />
                          </div>
                        </>
                      )}
                    </>
                  );
                }
                return (
                  <>
                    {externalReport?.therm.enabled &&
                      externalReport.therm.uFactorImageDataUrl && (
                        <div className="border border-blue-200 rounded-md bg-white overflow-hidden print-avoid-break">
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-blue-50/60 border-b border-blue-200 text-[10.5px] print:px-2 print:py-0.5 print:text-[8.5px]">
                            <span className="font-semibold text-blue-900">
                              Respaldo ventana U-factor · THERM
                            </span>
                            <span className="font-mono text-slate-600">
                              {externalReport.therm.uValue
                                ? `U = ${externalReport.therm.uValue.toFixed(3)} W/m²K`
                                : externalReport.therm.reportReference ||
                                  externalReport.therm.uFactorImageFileName ||
                                  'Captura de respaldo'}
                            </span>
                          </div>
                          <div className="p-2 flex items-center justify-center bg-slate-50/50 print:p-1.5">
                            <img
                              src={externalReport.therm.uFactorImageDataUrl}
                              alt="Respaldo ventana U-factor de THERM"
                              className="max-w-full max-h-56 object-contain rounded border border-slate-200 bg-white print:max-h-[48mm]"
                            />
                          </div>
                        </div>
                      )}
                    <PrintCatalogSummary
                      spec={spec}
                      fireResults={fireResults}
                      acousticResults={acousticResults}
                      selectedFireSolution={selectedPrintFire}
                      selectedAcousticSolution={selectedPrintAcoustic}
                      fireCropDataUrl={printFireCropUrl}
                      acousticCropDataUrl={printAcousticCropUrl}
                      alwaysVisible={isPrintPreview}
                    />
                    <div className={isPrintPreview ? 'hidden' : 'print:hidden'}>
                      <ResultsPanel
                        spec={spec}
                        fireResults={fireResults}
                        acousticResults={acousticResults}
                        onLoadFire={handleLoadFireSolution}
                        onLoadAcoustic={handleLoadAcousticSolution}
                      />
                    </div>
                  </>
                );
              })()}

              {/* Print-only footer (normative citations removed; real page counter rendered via @page) */}
              <div
                className={`${
                  isPrintPreview ? 'flex mt-auto' : 'hidden print:flex'
                } items-end justify-between gap-4 pt-2.5 border-t-2 border-slate-900 print-sheet-footer`}
              >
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
                  {isPrintPreview && (
                    <div className="font-mono text-[8px] text-slate-500 mt-0.5 print:hidden">
                      1/{hasDitecAnnexPage ? 2 : 1}
                    </div>
                  )}
                </div>
              </div>

              {/* Optional Page 2: External DITEC PDF annex sheet (print & preview only) */}
              {hasDitecAnnexPage && externalReport && (
                <div
                  className={`${
                    isPrintPreview
                      ? 'flex flex-col gap-3 mt-6 pt-6 border-t-2 border-dashed border-slate-300'
                      : 'hidden print:flex'
                  } print-annex-page`}
                >
                  <div className="flex items-center justify-between gap-4 pb-2 border-b-2 border-slate-900">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={LOGO_PATH}
                        alt="MAS — Max Ampuero Simpson"
                        className="w-10 h-10 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Anexo de respaldo · Planilla DITEC de condensaciones
                        </div>
                        <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900 leading-tight truncate">
                          {printTitle || externalReport.title || buildDefaultWallTitle(spec)}
                        </h2>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono text-[8.5px] text-slate-600 leading-snug">
                      <div className="font-semibold text-slate-900">
                        Anexo externo
                      </div>
                      <div>{externalReport.ditec.fileName || 'Planilla DITEC'}</div>
                      {(externalReport.ditec.pageCount ?? 1) > 1 && (
                        <div>Pág. PDF: {externalReport.ditec.selectedPage ?? 1}</div>
                      )}
                    </div>
                  </div>

                  {(externalReport.ditec.reference ||
                    externalReport.ditec.surfaceDetail ||
                    externalReport.ditec.interstitialDetail) && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-slate-700 font-mono bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5">
                      {externalReport.ditec.reference && (
                        <span>
                          <strong className="text-slate-900">Ref.:</strong>{' '}
                          {externalReport.ditec.reference}
                        </span>
                      )}
                      {externalReport.ditec.surfaceDetail && (
                        <span>
                          <strong className="text-slate-900">Superficial:</strong>{' '}
                          {externalReport.ditec.surfaceDetail}
                        </span>
                      )}
                      {externalReport.ditec.interstitialDetail && (
                        <span>
                          <strong className="text-slate-900">Intersticial:</strong>{' '}
                          {externalReport.ditec.interstitialDetail}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex-1 flex items-center justify-center border border-slate-200 rounded bg-white p-2 min-h-0">
                    <img
                      src={externalReport.ditec.previewImageDataUrl}
                      alt="Planilla DITEC de condensaciones"
                      className="max-w-full max-h-[215mm] object-contain mx-auto"
                    />
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-2 border-t-2 border-slate-900 print-sheet-footer">
                    <div className="leading-snug">
                      <div className="font-display text-xs font-bold tracking-wide text-slate-900">
                        MAX AMPUERO SIMPSON · ARQUITECTO · ASESOR SUSTENTABLE
                      </div>
                      <div className="font-mono text-[8px] text-slate-500">
                        CES | CVS | CEV | MINERGIE | ENV SP
                      </div>
                    </div>
                    <div className="text-right font-mono text-[8px] text-slate-500">
                      <div>Anexo externo adjunto</div>
                      {isPrintPreview && <div className="print:hidden">2/2</div>}
                    </div>
                  </div>
                </div>
              )}
              </div>
            </section>
          </div>
        )}

        {view === 'listados' && (
          <CatalogExplorer
            fireSolutions={FIRE_SOLUTIONS}
            acousticSolutions={ACOUSTIC_SOLUTIONS}
            onLoadFire={handleLoadFireSolution}
            onLoadAcoustic={handleLoadAcousticSolution}
          />
        )}

        {view === 'guardados' && (
          <SavedAssemblies
            items={savedItems}
            projectMetaMap={projectMetaMap}
            onUpdateProjectMeta={handleUpdateProjectMeta}
            onUpdateEntryPosition={handleUpdateEntryPosition}
            onLoad={handleLoadSaved}
            onShare={(saved) => setShareSpec(saved)}
            onDuplicate={handleDuplicateSaved}
            onDelete={handleDeleteSaved}
            onImport={handleImportSaved}
            onGoBuilder={() => setView('configurador')}
          />
        )}

        {view === 'normativas' && <NormativeGuide />}

        {view === 'materiales' && (
          <MaterialsLibrary
            customMaterials={customMaterials}
            onSaveCustom={handleSaveCustomMaterial}
            onDeleteCustom={handleDeleteCustomMaterial}
            onImportCustom={handleImportCustomMaterials}
          />
        )}

        {view === 'requisitos' && (
          <FireRequirementsSection
            onApplyFireRating={handleApplyFireFromRequirements}
            onApplyAcousticRating={handleApplyAcousticFromRequirements}
            onGoToProposer={handleStartProposer}
            onGoToDesigner={handleStartDesigner}
          />
        )}
      </main>

      {isSaveModalOpen && (
        <SaveDetailModal
          spec={spec}
          topFire={fireResults[0]}
          topAcoustic={acousticResults[0]}
          externalReport={externalReport}
          printTitle={printTitle}
          existingProjects={existingProjectsList}
          onCancel={() => setIsSaveModalOpen(false)}
          onConfirm={handleConfirmSave}
        />
      )}

      {isPrintModalOpen && (
        <PrintTitleModal
          spec={spec}
          initialTitle={printTitle}
          exactFireMatches={exactFireMatches}
          exactAcousticMatches={exactAcousticMatches}
          initialFireId={
            selectedPrintFire?.id ??
            (selectedProposalId?.startsWith('fire-')
              ? selectedProposalId.slice(5)
              : null)
          }
          initialAcousticId={
            selectedPrintAcoustic?.id ??
            (selectedProposalId?.startsWith('ac-')
              ? selectedProposalId.slice(3)
              : null)
          }
          isPreparingPrint={isPreparingPrintCrops}
          onCancel={() => {
            if (!isPreparingPrintCrops) setIsPrintModalOpen(false);
          }}
          onConfirm={handleConfirmPrint}
        />
      )}

      {shareSpec && (
        <ShareDetailModal
          spec={shareSpec}
          onClose={() => setShareSpec(null)}
        />
      )}

      {isExternalModalOpen && (
        <ExternalReportModal
          spec={spec}
          initialData={externalReport}
          existingProjects={existingProjectsList}
          onCancel={() => setIsExternalModalOpen(false)}
          onApply={handleApplyExternalReport}
          onApplyAndPrint={handleApplyAndPrintExternalReport}
          onSaveFullReport={handleSaveFromExternalModal}
        />
      )}

      {isAssignProjectModalOpen && (
        <AssignProjectModal
          spec={spec}
          initialProjectName={externalReport?.projectName ?? ''}
          initialPosition={externalReport?.elementPosition}
          existingProjects={existingProjectsList}
          onCancel={() => setIsAssignProjectModalOpen(false)}
          onUnassign={handleUnassignProject}
          onApply={handleApplyAssignProject}
          onApplyAndSave={handleApplyAndSaveAssignProject}
        />
      )}
    </div>
  );
}
