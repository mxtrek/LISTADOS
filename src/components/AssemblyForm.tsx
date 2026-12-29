import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Copy,
  FileUp,
  GripVertical,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { parseDxfR12, type DxfParseResult } from '../utils/dxfR12Parser';
import { DxfImportModal } from './DxfImportModal';
import type {
  AdjacentBoundary,
  AssemblyMode,
  AssemblySpec,
  BoardLayer,
  BoardType,
  CoreType,
  FreeLayer,
  HeatFlowDirection,
  InsulationType,
  StudConfig,
  WallCategory,
} from '../types/assembly';
import {
  BOARD_MAP,
  BOARD_OPTIONS,
  CORE_MAP,
  CORE_OPTIONS,
  INSULATION_MAP,
  INSULATION_OPTIONS,
  PRESET_ASSEMBLIES,
  STUD_CONFIG_OPTIONS,
  WALL_CATEGORY_OPTIONS,
  buildFreeLayersFromSpec,
  checkCavityDrop,
  cloneFreeLayer,
  getCavityUsedMm,
  getEffectiveSpacingCm,
  isCavityHatch,
  isFramingHatch,
  isHorizontalCategory,
  isInsulationHatch,
  removeFreeLayerByRef,
  type CavityDropCheck,
  type FreeLayerRef,
} from '../data/catalogOptions';
import {
  FREE_MATERIAL_MAP,
  applyMaterialToLayer,
  formatSdM,
  getAirCavityResistance,
  getCombinedMaterials,
  getDefaultMaterialForHatch,
  getLayerSdM,
  getMaterialGroups,
  resolveLayerMaterial,
  type DitecMaterialEntry,
} from '../data/ditecMaterials';
import {
  HEAT_FLOW_OPTIONS,
  inferHeatFlowFromCategory,
  resolveFreeModeOptions,
  resolveSurfaceResistances,
} from '../data/hygrothermal';

interface AssemblyFormProps {
  spec: AssemblySpec;
  onChange: (next: AssemblySpec) => void;
  customMaterials?: DitecMaterialEntry[];
}

const MAX_BOARDS_PER_FACE = 3;
const SPACING_OPTIONS = [20, 30, 40, 60];

export function AssemblyForm({ spec, onChange, customMaterials }: AssemblyFormProps) {
  const availableMaterials = getCombinedMaterials(customMaterials);
  const availableMaterialGroups = getMaterialGroups(customMaterials);
  const [dragItem, setDragItem] = useState<FreeLayerRef | null>(null);
  const [hoverSlot, setHoverSlot] = useState<{ layerId: string; position: 'before' | 'after' } | null>(null);
  const [hoverCavity, setHoverCavity] = useState<({ cavityId: string } & CavityDropCheck) | null>(null);
  const dxfInputRef = useRef<HTMLInputElement>(null);
  const [dxfParsed, setDxfParsed] = useState<DxfParseResult | null>(null);
  const [dxfLoadId, setDxfLoadId] = useState(0);
  const [dxfReadError, setDxfReadError] = useState<string | null>(null);

  const mode: AssemblyMode = spec.mode === 'libres' ? 'libres' : 'listados';
  const freeModeOptions = resolveFreeModeOptions(spec);
  const surfaceRes = resolveSurfaceResistances(spec);
  const isHorizontal = isHorizontalCategory(spec.category);
  const freeLayers = spec.freeLayers ?? [];
  const coreOpt = CORE_MAP[spec.coreType];
  const insOpt = INSULATION_MAP[spec.insulationType];
  const isFramed = spec.coreType === 'acero' || spec.coreType === 'madera';

  const update = <K extends keyof AssemblySpec>(key: K, value: AssemblySpec[K]) => {
    onChange({ ...spec, [key]: value });
  };

  const handleDxfFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setDxfReadError(null);
    try {
      const content = await file.text();
      const parsed = parseDxfR12(content, file.name);
      setDxfLoadId((id) => id + 1);
      setDxfParsed(parsed);
    } catch {
      setDxfReadError('No se pudo leer el archivo DXF seleccionado.');
    }
  };

  const handleConfirmDxfImport = (payload: {
    freeLayers: FreeLayer[];
    category: WallCategory;
    heatFlow: HeatFlowDirection;
    adjacentBoundary: AdjacentBoundary;
  }) => {
    onChange({
      ...spec,
      mode: 'libres',
      category: payload.category,
      freeLayers: payload.freeLayers,
      freeModeOptions: {
        ...freeModeOptions,
        heatFlow: payload.heatFlow,
        adjacentBoundary: payload.adjacentBoundary,
      },
    });
    setDxfParsed(null);
    setDxfReadError(null);
  };

  const handleModeChange = (nextMode: AssemblyMode) => {
    if (nextMode === mode) return;
    if (nextMode === 'libres') {
      const nextLayers =
        spec.freeLayers && spec.freeLayers.length > 0
          ? spec.freeLayers
          : buildFreeLayersFromSpec(spec);
      onChange({
        ...spec,
        mode: 'libres',
        freeLayers: nextLayers,
        freeModeOptions: resolveFreeModeOptions(spec),
      });
      return;
    }
    onChange({ ...spec, mode: 'listados' });
  };

  type FreeModeBooleanKey =
    | 'verifyFire'
    | 'verifyAcoustic'
    | 'verifyThermal'
    | 'hygrothermalCalc';

  const toggleFreeModeOption = (key: FreeModeBooleanKey) => {
    onChange({
      ...spec,
      mode: 'libres',
      freeModeOptions: {
        ...freeModeOptions,
        [key]: !freeModeOptions[key],
      },
    });
  };

  const handleFreeOrientationChange = (orientation: 'vertical' | 'horizontal') => {
    if (orientation === 'vertical') {
      const nextCat: WallCategory = isHorizontalCategory(spec.category)
        ? 'perimetral'
        : spec.category;
      onChange({
        ...spec,
        mode: 'libres',
        category: nextCat,
        freeModeOptions: {
          ...freeModeOptions,
          heatFlow: 'horizontal',
        },
      });
      return;
    }

    const nextCat: WallCategory = isHorizontalCategory(spec.category)
      ? spec.category
      : 'techumbre';
    const nextFlow: HeatFlowDirection =
      surfaceRes.heatFlow === 'descendente' ? 'descendente' : inferHeatFlowFromCategory(nextCat);
    onChange({
      ...spec,
      mode: 'libres',
      category: nextCat,
      freeModeOptions: {
        ...freeModeOptions,
        heatFlow: nextFlow,
      },
    });
  };

  const handleFreeHorizontalSubtypeChange = (nextCat: WallCategory) => {
    onChange({
      ...spec,
      mode: 'libres',
      category: nextCat,
      freeModeOptions: {
        ...freeModeOptions,
        heatFlow: inferHeatFlowFromCategory(nextCat),
      },
    });
  };

  const handleFreeHeatFlowChange = (heatFlow: HeatFlowDirection) => {
    let nextCat: WallCategory = spec.category;
    if (heatFlow === 'horizontal' && isHorizontalCategory(spec.category)) {
      nextCat = 'perimetral';
    } else if (heatFlow === 'ascendente' && !isHorizontalCategory(spec.category)) {
      nextCat = 'techumbre';
    } else if (heatFlow === 'descendente' && !isHorizontalCategory(spec.category)) {
      nextCat = 'losa';
    }
    onChange({
      ...spec,
      mode: 'libres',
      category: nextCat,
      freeModeOptions: {
        ...freeModeOptions,
        heatFlow,
      },
    });
  };

  const handleFreeBoundaryChange = (adjacentBoundary: AdjacentBoundary) => {
    onChange({
      ...spec,
      mode: 'libres',
      freeModeOptions: {
        ...freeModeOptions,
        adjacentBoundary,
      },
    });
  };

  const updateFreeLayers = (next: FreeLayer[]) => {
    onChange({ ...spec, mode: 'libres', freeLayers: next });
  };

  const removeLayerFromTree = (layers: FreeLayer[], info: FreeLayerRef) =>
    removeFreeLayerByRef(layers, info);

  const getCavityDropCheck = (cavity: FreeLayer, info: FreeLayerRef | null): CavityDropCheck =>
    checkCavityDrop(freeLayers, cavity, info);

  const clearDragState = () => {
    setDragItem(null);
    setHoverSlot(null);
    setHoverCavity(null);
  };

  const handleAddFreeLayer = () => {
    const mat = FREE_MATERIAL_MAP['ditec-60-yc-st'] ?? getDefaultMaterialForHatch('gypsum');
    const newLayer: FreeLayer = {
      id: `fl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      materialId: mat.id,
      name: mat.defaultName,
      thicknessMm: mat.defaultThicknessMm,
      hatch: mat.hatch,
      lambdaWmK: mat.lambdaWmK,
      thermalR: mat.thermalR ?? null,
      vaporMu: mat.vaporMu ?? null,
      vaporMuWet: mat.vaporMuWet ?? null,
      vaporSdM: mat.vaporSdM ?? null,
    };
    updateFreeLayers([...freeLayers, newLayer]);
  };

  const handleSelectFreeLayerMaterial = (id: string, materialId: string) => {
    const mat = FREE_MATERIAL_MAP[materialId];
    if (!mat) return;
    const next: FreeLayer[] = [];
    for (const layer of freeLayers) {
      if (layer.id !== id) {
        next.push(layer);
        continue;
      }
      const becomingNonCavity = !isCavityHatch(mat.hatch);
      const keepThick =
        (isCavityHatch(layer.hatch) && isCavityHatch(mat.hatch)) ||
        (layer.hatch === 'concrete' && mat.hatch === 'concrete') ||
        (layer.hatch === 'brick' && mat.hatch === 'brick');
      const updatedLayer = applyMaterialToLayer(layer, mat, keepThick);
      next.push(updatedLayer);
      // Release any nested insulation safely back into the stack instead of discarding it
      if (becomingNonCavity && layer.children && layer.children.length > 0) {
        next.push(...layer.children);
      }
    }
    updateFreeLayers(next);
  };

  const handleUpdateFreeLayer = (id: string, patch: Partial<FreeLayer>) => {
    const next = freeLayers.map((layer) => {
      if (layer.id !== id) return layer;
      const mat = resolveLayerMaterial(layer);
      const lockedThickness = mat?.fixedThicknessMm;
      const merged = { ...layer, ...patch };
      if (lockedThickness !== undefined) {
        merged.thicknessMm = lockedThickness;
      }
      return merged;
    });
    updateFreeLayers(next);
  };

  const handleToggleAllowCavity = (cavityId: string, enabled: boolean) => {
    const next: FreeLayer[] = [];
    for (const layer of freeLayers) {
      if (layer.id !== cavityId) {
        next.push(layer);
        continue;
      }
      if (!enabled && layer.children && layer.children.length > 0) {
        next.push({ ...layer, allowCavity: false, children: [] });
        next.push(...layer.children);
      } else {
        next.push({ ...layer, allowCavity: enabled });
      }
    }
    updateFreeLayers(next);
  };

  const handleInsertNextIntoCavity = (cavityIdx: number) => {
    const cavity = freeLayers[cavityIdx];
    const nextLayer = freeLayers[cavityIdx + 1];
    if (!cavity || !nextLayer || !isInsulationHatch(nextLayer.hatch)) return;
    const used = getCavityUsedMm(cavity);
    if (nextLayer.thicknessMm > cavity.thicknessMm - used) return;
    const updated = freeLayers
      .filter((l) => l.id !== nextLayer.id)
      .map((l) =>
        l.id === cavity.id
          ? { ...l, allowCavity: true, children: [...(l.children ?? []), nextLayer] }
          : l
      );
    updateFreeLayers(updated);
  };

  const handleSelectCavityChildMaterial = (cavityId: string, childId: string, materialId: string) => {
    const mat = FREE_MATERIAL_MAP[materialId];
    if (!mat) return;
    const next = freeLayers.map((layer) => {
      if (layer.id !== cavityId) return layer;
      const children = (layer.children ?? []).map((child) =>
        child.id === childId ? applyMaterialToLayer(child, mat, true) : child
      );
      return { ...layer, children };
    });
    updateFreeLayers(next);
  };

  const handleUpdateCavityChild = (cavityId: string, childId: string, patch: Partial<FreeLayer>) => {
    const next = freeLayers.map((layer) => {
      if (layer.id !== cavityId) return layer;
      const children = (layer.children ?? []).map((child) =>
        child.id === childId ? { ...child, ...patch } : child
      );
      return { ...layer, children };
    });
    updateFreeLayers(next);
  };

  const handleMoveChildOut = (cavityId: string, childId: string) => {
    const next: FreeLayer[] = [];
    for (const layer of freeLayers) {
      if (layer.id !== cavityId) {
        next.push(layer);
        continue;
      }
      const target = (layer.children ?? []).find((c) => c.id === childId);
      const remaining = (layer.children ?? []).filter((c) => c.id !== childId);
      next.push({ ...layer, children: remaining });
      if (target) next.push(target);
    }
    updateFreeLayers(next);
  };

  const handleRemoveCavityChild = (cavityId: string, childId: string) => {
    updateFreeLayers(
      freeLayers.map((l) =>
        l.id === cavityId
          ? { ...l, children: (l.children ?? []).filter((c) => c.id !== childId) }
          : l
      )
    );
  };

  const handleDropOnMainLayer = (e: DragEvent, targetLayerId: string, position: 'before' | 'after') => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragItem || dragItem.id === targetLayerId) {
      clearDragState();
      return;
    }
    const { next: withoutDragged, removed } = removeLayerFromTree(freeLayers, dragItem);
    if (!removed) {
      clearDragState();
      return;
    }
    const targetIdx = withoutDragged.findIndex((l) => l.id === targetLayerId);
    if (targetIdx === -1) {
      clearDragState();
      return;
    }
    const insertIdx = position === 'before' ? targetIdx : targetIdx + 1;
    const finalLayers = [...withoutDragged];
    finalLayers.splice(insertIdx, 0, removed);
    updateFreeLayers(finalLayers);
    clearDragState();
  };

  const handleDropOnCavity = (e: DragEvent, cavity: FreeLayer) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragItem || dragItem.id === cavity.id) {
      clearDragState();
      return;
    }
    const check = getCavityDropCheck(cavity, dragItem);
    if (check.status !== 'valid') {
      clearDragState();
      return;
    }
    if (dragItem.parentCavityId === cavity.id) {
      clearDragState();
      return;
    }
    const { next: withoutDragged, removed } = removeLayerFromTree(freeLayers, dragItem);
    if (!removed) {
      clearDragState();
      return;
    }
    const finalLayers = withoutDragged.map((l) =>
      l.id === cavity.id
        ? { ...l, allowCavity: true, children: [...(l.children ?? []), removed] }
        : l
    );
    updateFreeLayers(finalLayers);
    clearDragState();
  };

  const handleMoveFreeLayer = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= freeLayers.length) return;
    const next = [...freeLayers];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    updateFreeLayers(next);
  };

  const handleDuplicateFreeLayer = (idx: number) => {
    const source = freeLayers[idx];
    if (!source) return;
    const copy = cloneFreeLayer(source, true);
    const next = [...freeLayers];
    next.splice(idx + 1, 0, copy);
    updateFreeLayers(next);
  };

  const handleRemoveFreeLayer = (id: string) => {
    updateFreeLayers(freeLayers.filter((l) => l.id !== id));
  };

  const handleCoreTypeChange = (nextCore: CoreType) => {
    const meta = CORE_MAP[nextCore];
    const clearInteriorInsulation = nextCore === 'hormigon' || nextCore === 'albanileria';
    onChange({
      ...spec,
      coreType: nextCore,
      coreDepthMm: meta.defaultDepthMm,
      studConfig: meta.supportsConfig
        ? spec.studConfig === 'macizo'
          ? 'simple'
          : spec.studConfig
        : 'macizo',
      spacingCm: meta.supportsSpacing ? (spec.spacingCm > 0 ? spec.spacingCm : 60) : 0,
      doubleInsulation:
        clearInteriorInsulation || !meta.supportsConfig ? false : spec.doubleInsulation,
      ...(clearInteriorInsulation
        ? {
            insulationType: 'ninguna' as InsulationType,
            insulationThicknessMm: 0,
            insulationDensityKgM3: null,
          }
        : {}),
    });
  };

  const setBoardCount = (side: 'A' | 'B', count: number) => {
    const key = side === 'A' ? 'faceABoards' : 'faceBBoards';
    const current = [...spec[key]];
    if (count < current.length) {
      update(key, current.slice(0, count));
      return;
    }
    const defaultType: BoardType =
      side === 'B' && spec.category === 'perimetral' ? 'fc_permanit' : 'yc_st';
    while (current.length < count) {
      const ref = current[current.length - 1];
      const type = ref ? ref.type : defaultType;
      const thicknessMm = ref ? ref.thicknessMm : BOARD_MAP[type].defaultThicknessMm;
      current.push({ type, thicknessMm });
    }
    update(key, current);
  };

  const updateBoardLayer = (side: 'A' | 'B', idx: number, patch: Partial<BoardLayer>) => {
    const key = side === 'A' ? 'faceABoards' : 'faceBBoards';
    const next = spec[key].map((layer, i) => {
      if (i !== idx) return layer;
      const nextType = patch.type ?? layer.type;
      const typeMeta = BOARD_MAP[nextType];
      const nextThick =
        patch.thicknessMm !== undefined
          ? patch.thicknessMm
          : patch.type && !typeMeta.thicknessesMm.includes(layer.thicknessMm)
          ? typeMeta.defaultThicknessMm
          : layer.thicknessMm;
      return { ...layer, type: nextType, thicknessMm: nextThick };
    });
    update(key, next);
  };

  const handleInsulationTypeChange = (nextType: InsulationType) => {
    const meta = INSULATION_MAP[nextType];
    onChange({
      ...spec,
      insulationType: nextType,
      insulationThicknessMm: nextType === 'ninguna' ? 0 : meta.defaultThicknessMm,
      insulationDensityKgM3: meta.defaultDensityKgM3,
      doubleInsulation: nextType === 'ninguna' ? false : spec.doubleInsulation,
    });
  };

  const swapFaces = () => {
    onChange({
      ...spec,
      faceABoards: spec.faceBBoards.map((b) => ({ ...b })),
      faceBBoards: spec.faceABoards.map((b) => ({ ...b })),
    });
  };

  const renderFaceSection = (side: 'A' | 'B', title: string, subtitle: string) => {
    const boards = side === 'A' ? spec.faceABoards : spec.faceBBoards;
    return (
      <div className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
              {title}
            </h3>
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          </div>
          {side === 'B' && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => update('faceBBoards', spec.faceABoards.map((b) => ({ ...b })))}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                Igualar a A
              </button>
              <button
                type="button"
                onClick={swapFaces}
                title="Intercambiar placas entre Cara A y Cara B"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeftRight className="w-3 h-3" />
                Intercambiar
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600">N° de placas</span>
          <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5">
            {Array.from({ length: MAX_BOARDS_PER_FACE + 1 }, (_, n) => {
              const active = boards.length === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setBoardCount(side, n)}
                  className={`px-3 py-1 text-xs font-mono font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>

        {boards.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-1">
            Sin placas de revestimiento en esta cara.
          </p>
        ) : (
          <div className="space-y-2">
            {boards.map((layer, idx) => {
              const boardMeta = BOARD_MAP[layer.type];
              return (
                <div
                  key={`${side}-layer-${idx}`}
                  className="grid grid-cols-[auto_1fr_84px] items-center gap-2 bg-slate-50 border border-slate-200 rounded px-2.5 py-2"
                >
                  <span className="font-mono text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                    P{idx + 1}
                  </span>
                  <select
                    aria-label={`Tipo de placa ${idx + 1} cara ${side}`}
                    value={layer.type}
                    onChange={(e) =>
                      updateBoardLayer(side, idx, { type: e.target.value as BoardType })
                    }
                    className="w-full min-w-0 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    {BOARD_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Espesor placa ${idx + 1} cara ${side}`}
                    value={layer.thicknessMm}
                    onChange={(e) =>
                      updateBoardLayer(side, idx, { thicknessMm: Number(e.target.value) })
                    }
                    className="w-full text-xs font-mono font-medium text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    {boardMeta.thicknessesMm.map((t) => (
                      <option key={t} value={t}>
                        {t} mm
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2 shrink-0">
          <Layers className="w-4 h-4 text-blue-700" />
          <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900 whitespace-nowrap">
            Parámetros del detalle
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded border border-slate-200 bg-white p-0.5 shrink-0" role="tablist" aria-label="Modo de configuración">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'listados'}
              onClick={() => handleModeChange('listados')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                mode === 'listados'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Materiales listados
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'libres'}
              onClick={() => handleModeChange('libres')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                mode === 'libres'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Capas libres
            </button>
          </div>

          {mode === 'libres' && (
            <div className="flex flex-wrap items-center gap-1" aria-label="Opciones de verificación en capas libres">
              <button
                type="button"
                aria-pressed={freeModeOptions.verifyFire}
                onClick={() => toggleFreeModeOption('verifyFire')}
                className={`px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  freeModeOptions.verifyFire
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Verificar listado fuego
              </button>
              <button
                type="button"
                aria-pressed={freeModeOptions.verifyAcoustic}
                onClick={() => toggleFreeModeOption('verifyAcoustic')}
                className={`px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  freeModeOptions.verifyAcoustic
                    ? 'bg-blue-700 text-white border-blue-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Verificar listado acústico
              </button>
              <button
                type="button"
                aria-pressed={freeModeOptions.verifyThermal}
                onClick={() => toggleFreeModeOption('verifyThermal')}
                className={`px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  freeModeOptions.verifyThermal
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Verificar listado térmico
              </button>
              <button
                type="button"
                aria-pressed={freeModeOptions.hygrothermalCalc}
                onClick={() => toggleFreeModeOption('hygrothermalCalc')}
                className={`px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  freeModeOptions.hygrothermalCalc
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Higrotermia por cálculo
              </button>
            </div>
          )}
        </div>
      </div>

      {mode === 'libres' ? (
        <div className="p-4 space-y-3">
          {/* Orientation & Heat Flow selector (auto Rsi / Rse per NCh 853) */}
          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                Orientación y flujo de calor
              </span>
              <span className="font-mono text-[10.5px] font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded px-1.5 py-0.5 tabular-nums">
                Rsi {surfaceRes.rsi.toFixed(2).replace('.', ',')} · Rse{' '}
                {surfaceRes.rse.toFixed(2).replace('.', ',')}
              </span>
            </div>

            {/* Vertical / Horizontal paramento */}
            <div className="space-y-1">
              <div className="text-[10.5px] font-medium text-slate-600">
                Paramento
              </div>
              <div className="grid grid-cols-2 gap-1 bg-white p-0.5 rounded border border-slate-200">
                <button
                  type="button"
                  aria-pressed={!isHorizontal}
                  onClick={() => handleFreeOrientationChange('vertical')}
                  className={`px-2 py-1.5 text-[11px] font-semibold rounded-sm transition-colors cursor-pointer ${
                    !isHorizontal
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Vertical (Muro)
                </button>
                <button
                  type="button"
                  aria-pressed={isHorizontal}
                  onClick={() => handleFreeOrientationChange('horizontal')}
                  className={`px-2 py-1.5 text-[11px] font-semibold rounded-sm transition-colors cursor-pointer ${
                    isHorizontal
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Horizontal (Tech. / Piso)
                </button>
              </div>
            </div>

            {/* Horizontal element subtype when horizontal is active */}
            {isHorizontal && (
              <div className="space-y-1">
                <div className="text-[10.5px] font-medium text-slate-600">
                  Tipo de elemento horizontal
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      { value: 'techumbre', label: 'Techumbre' },
                      { value: 'cielo', label: 'Cielo' },
                      { value: 'losa', label: 'Losa' },
                      { value: 'entrepiso', label: 'Entrepiso' },
                    ] as { value: WallCategory; label: string }[]
                  ).map((item) => {
                    const active = spec.category === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleFreeHorizontalSubtypeChange(item.value)}
                        className={`px-1.5 py-1 text-[10.5px] font-medium rounded border transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-700 text-white border-blue-800'
                            : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Heat flow direction (NCh 853) */}
            <div className="space-y-1">
              <div className="text-[10.5px] font-medium text-slate-600">
                Flujo de calor (ajusta Rsi / Rse · NCh 853)
              </div>
              <div className="grid grid-cols-3 gap-1">
                {HEAT_FLOW_OPTIONS.map((opt) => {
                  const active = surfaceRes.heatFlow === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleFreeHeatFlowChange(opt.value)}
                      className={`px-1.5 py-1.5 rounded border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-700 text-white border-emerald-800'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-[10.5px] font-semibold leading-tight">
                        {opt.shortLabel}
                      </div>
                      <div
                        className={`font-mono text-[9px] mt-0.5 tabular-nums ${
                          active ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        Rsi {opt.rsi.toFixed(2).replace('.', ',')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adjacent boundary (Rse) */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[10.5px] font-medium text-slate-600">
                Cara opuesta (Rse)
              </span>
              <div className="inline-flex rounded border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  aria-pressed={surfaceRes.adjacentBoundary === 'exterior'}
                  onClick={() => handleFreeBoundaryChange('exterior')}
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-sm transition-colors cursor-pointer ${
                    surfaceRes.adjacentBoundary === 'exterior'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Exterior (0,04)
                </button>
                <button
                  type="button"
                  aria-pressed={surfaceRes.adjacentBoundary === 'interior'}
                  onClick={() => handleFreeBoundaryChange('interior')}
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-sm transition-colors cursor-pointer ${
                    surfaceRes.adjacentBoundary === 'interior'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Interior ({surfaceRes.rsi.toFixed(2).replace('.', ',')})
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
                Capas ({freeLayers.length})
              </h3>
              <p className="text-[11px] text-slate-500">
                {isHorizontal
                  ? surfaceRes.adjacentBoundary === 'interior'
                    ? surfaceRes.heatFlow === 'ascendente'
                      ? 'De Cara A (Interior, abajo) a Cara B (Interior, arriba). Sin límite de capas.'
                      : 'De Cara A (Interior, arriba) a Cara B (Interior, abajo). Sin límite de capas.'
                    : surfaceRes.heatFlow === 'ascendente'
                    ? 'De Cara A (Interior · Rsi, abajo) a Cara B (Exterior · Rse, arriba). Sin límite de capas.'
                    : 'De Cara A (Interior · Rsi, arriba) a Cara B (Exterior · Rse, abajo). Sin límite de capas.'
                  : surfaceRes.adjacentBoundary === 'interior'
                  ? 'De Cara A (Interior · Rsi) a Cara B (Interior · Rsi). Sin límite de capas.'
                  : 'De Cara A (Interior · Rsi) a Cara B (Exterior · Rse). Sin límite de capas.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <input
                ref={dxfInputRef}
                type="file"
                accept=".dxf,.DXF"
                onChange={handleDxfFileChange}
                className="hidden"
                aria-label="Seleccionar archivo DXF R12"
              />
              <button
                type="button"
                onClick={() => dxfInputRef.current?.click()}
                title="Importar detalle desde un archivo DXF versión 12 (polígonos cerrados por layer)"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileUp className="w-3 h-3" />
                Importar DXF
              </button>
              <button
                type="button"
                onClick={() => updateFreeLayers([...freeLayers].reverse())}
                disabled={freeLayers.length < 2}
                title="Invertir orden de las capas (A ↔ B)"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeftRight className="w-3 h-3" />
                Invertir
              </button>
              <button
                type="button"
                onClick={() => updateFreeLayers(buildFreeLayersFromSpec(spec))}
                title="Reemplazar con las capas actuales de Materiales listados"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Desde listados
              </button>
            </div>
          </div>

          {dxfReadError && (
            <div className="px-2.5 py-2 text-[11px] text-red-700 bg-red-50 border border-red-200 rounded">
              {dxfReadError}
            </div>
          )}

          {freeLayers.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4 text-center border border-dashed border-slate-200 rounded">
              Sin capas. Pulsa «Agregar capa» para comenzar.
            </p>
          ) : (
            <div className="space-y-2">
              {freeLayers.map((layer, idx) => {
                const mat = resolveLayerMaterial(layer);
                const isCavity = isCavityHatch(layer.hatch);
                const isAirLayer = layer.hatch === 'air';
                const isHygroExempt = Boolean(
                  layer.hygroExempt || mat?.hygroExempt || layer.hatch === 'quadro_40x25'
                );
                const usesDirectR = !isHygroExempt && !isAirLayer && mat?.thermalR !== undefined && mat?.thermalR !== null && layer.lambdaWmK === null;
                const usesDirectSd = !isHygroExempt && mat?.vaporSdM !== undefined && mat?.vaporSdM !== null;
                const layerSd = isHygroExempt ? null : getLayerSdM(layer);
                const airR = isAirLayer
                  ? getAirCavityResistance(layer.thicknessMm, surfaceRes.heatFlow)
                  : null;
                const cavityChildren = layer.children ?? [];
                const usedMm = getCavityUsedMm(layer);
                const remainingMm = Math.round((layer.thicknessMm - usedMm) * 10) / 10;
                const isOverfilled = usedMm > layer.thicknessMm;
                const nextLayer = freeLayers[idx + 1];
                const nextIsInsulation = Boolean(nextLayer && isInsulationHatch(nextLayer.hatch));
                const nextFitsInCavity = Boolean(
                  nextIsInsulation && nextLayer && nextLayer.thicknessMm <= remainingMm
                );
                const isDraggingThis = dragItem?.id === layer.id;
                const slotBefore =
                  hoverSlot?.layerId === layer.id && hoverSlot.position === 'before';
                const slotAfter =
                  hoverSlot?.layerId === layer.id && hoverSlot.position === 'after';
                const cavityHover =
                  hoverCavity?.cavityId === layer.id ? hoverCavity : null;

                return (
                  <div
                    key={layer.id}
                    draggable
                    onDragStart={(e) => {
                      setDragItem({ id: layer.id, parentCavityId: null });
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', layer.id);
                    }}
                    onDragEnd={clearDragState}
                    onDragOver={(e) => {
                      if (!dragItem || dragItem.id === layer.id) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      setHoverSlot({ layerId: layer.id, position: pos });
                      setHoverCavity(null);
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        if (hoverSlot?.layerId === layer.id) setHoverSlot(null);
                      }
                    }}
                    onDrop={(e) => {
                      if (!dragItem || dragItem.id === layer.id) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      handleDropOnMainLayer(e, layer.id, pos);
                    }}
                    className={`relative bg-slate-50 border rounded p-2.5 space-y-2 transition-colors ${
                      isDraggingThis
                        ? 'opacity-50 border-blue-400'
                        : 'border-slate-200'
                    }`}
                  >
                    {slotBefore && (
                      <div className="pointer-events-none absolute -top-1.5 left-1 right-1 h-0.5 rounded bg-blue-600" />
                    )}
                    {slotAfter && (
                      <div className="pointer-events-none absolute -bottom-1.5 left-1 right-1 h-0.5 rounded bg-blue-600" />
                    )}

                    <div className="flex items-center gap-1">
                      <span
                        title="Arrastrar para reordenar o mover a cavidad"
                        className="text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing shrink-0"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-500 w-6 shrink-0">
                        C{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={layer.name}
                        onChange={(e) => handleUpdateFreeLayer(layer.id, { name: e.target.value })}
                        placeholder={mat?.defaultName ?? 'Material'}
                        aria-label={`Nombre de capa ${idx + 1}`}
                        className="flex-1 min-w-0 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      />
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveFreeLayer(idx, -1)}
                          disabled={idx === 0}
                          title="Subir (acercar a Cara A)"
                          className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveFreeLayer(idx, 1)}
                          disabled={idx === freeLayers.length - 1}
                          title="Bajar (acercar a Cara B)"
                          className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateFreeLayer(idx)}
                          title="Duplicar capa"
                          className="p-1 text-slate-500 hover:text-blue-700 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFreeLayer(layer.id)}
                          title="Eliminar capa"
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-0.5">
                        Material
                      </label>
                      <select
                        aria-label={`Material de capa ${idx + 1}`}
                        value={layer.materialId && FREE_MATERIAL_MAP[layer.materialId] ? layer.materialId : (mat?.id ?? 'ditec-60-yc-st')}
                        onChange={(e) => handleSelectFreeLayerMaterial(layer.id, e.target.value)}
                        className="w-full min-w-0 text-[11px] font-medium text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      >
                        {availableMaterialGroups.map((group) => (
                          <optgroup key={group} label={group}>
                            {availableMaterials
                              .filter((m) => m.group === group)
                              .map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.label}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 items-end">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-500 mb-0.5">
                          Espesor (mm)
                        </label>
                        {mat?.fixedThicknessMm !== undefined ? (
                          <div
                            title={`Espesor fijo de fábrica: ${mat.fixedThicknessMm} mm`}
                            aria-label={`Espesor fijo de capa ${idx + 1}: ${mat.fixedThicknessMm} mm`}
                            className="w-full font-mono text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded px-1.5 py-1 flex items-center justify-between"
                          >
                            <span>{mat.fixedThicknessMm}</span>
                            <span className="text-[9px] uppercase tracking-wide text-slate-400">
                              fijo
                            </span>
                          </div>
                        ) : (
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            step="any"
                            aria-label={`Espesor de capa ${idx + 1}`}
                            value={layer.thicknessMm}
                            onChange={(e) =>
                              handleUpdateFreeLayer(layer.id, {
                                thicknessMm: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full font-mono text-[11px] font-medium text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                          />
                        )}
                      </div>

                      <div>
                        <label
                          className="block text-[10px] font-medium text-slate-500 mb-0.5"
                          title={
                            isHygroExempt
                              ? 'Exento de cálculo higrotérmico según 1.3 de la Res. Ex. N° 1.802 (V. y U.) de 2025'
                              : isAirLayer
                              ? 'Resistencia térmica de cámara de aire según espesor (NCh853)'
                              : usesDirectR
                              ? 'Resistencia térmica R (m²·K/W)'
                              : 'Conductividad térmica λ (W/m·K)'
                          }
                        >
                          {isHygroExempt ? 'λ / R' : isAirLayer || usesDirectR ? 'R (m²K/W)' : 'λ (W/mK)'}
                        </label>
                        {isHygroExempt ? (
                          <div
                            title="Revestimiento exterior con cámaras de aire · Exento según 1.3 Res. Ex. 1802 (2025)"
                            className="w-full font-mono text-[11px] text-slate-500 bg-slate-100 border border-slate-200 rounded px-1.5 py-1"
                          >
                            Exento
                          </div>
                        ) : isAirLayer ? (
                          <input
                            type="text"
                            readOnly
                            value={airR !== null ? airR.toFixed(2) : '—'}
                            aria-label={`R de capa ${idx + 1}`}
                            className="w-full font-mono text-[11px] text-slate-600 bg-slate-100 border border-slate-200 rounded px-1.5 py-1"
                          />
                        ) : usesDirectR ? (
                          <input
                            type="number"
                            min={0}
                            max={20}
                            step="0.01"
                            aria-label={`R de capa ${idx + 1}`}
                            value={layer.thermalR ?? 0}
                            onChange={(e) =>
                              handleUpdateFreeLayer(layer.id, {
                                thermalR: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full font-mono text-[11px] text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                          />
                        ) : (
                          <input
                            type="number"
                            min={0}
                            max={500}
                            step="0.001"
                            placeholder="—"
                            aria-label={`Lambda de capa ${idx + 1}`}
                            value={layer.lambdaWmK ?? ''}
                            onChange={(e) =>
                              handleUpdateFreeLayer(layer.id, {
                                lambdaWmK:
                                  e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full font-mono text-[11px] text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                          />
                        )}
                      </div>

                      <div>
                        <label
                          className="block text-[10px] font-medium text-slate-500 mb-0.5"
                          title={
                            isHygroExempt
                              ? 'Exento de cálculo higrotérmico según 1.3 de la Res. Ex. N° 1.802 (V. y U.) de 2025'
                              : usesDirectSd
                              ? 'Espesor de aire equivalente Sd (m)'
                              : 'Factor de resistencia al vapor de agua μ [-]'
                          }
                        >
                          {isHygroExempt ? 'μ / Sd' : usesDirectSd ? 'Sd (m)' : 'μ [-]'}
                        </label>
                        {isHygroExempt ? (
                          <div
                            title="Revestimiento exterior con cámaras de aire · Exento según 1.3 Res. Ex. 1802 (2025)"
                            className="w-full font-mono text-[11px] text-slate-500 bg-slate-100 border border-slate-200 rounded px-1.5 py-1"
                          >
                            Exento
                          </div>
                        ) : usesDirectSd ? (
                          <input
                            type="number"
                            min={0}
                            max={5000}
                            step="0.01"
                            aria-label={`Sd de capa ${idx + 1}`}
                            value={layer.vaporSdM ?? ''}
                            onChange={(e) =>
                              handleUpdateFreeLayer(layer.id, {
                                vaporSdM:
                                  e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full font-mono text-[11px] text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                          />
                        ) : layer.vaporMu === 'inf' ? (
                          <div
                            title="Barrera de vapor infinita (ISO 10456)"
                            className="w-full font-mono text-[11px] text-slate-700 bg-slate-100 border border-slate-200 rounded px-1.5 py-1"
                          >
                            ∞
                          </div>
                        ) : (
                          <input
                            type="number"
                            min={0}
                            max={1000000}
                            step="any"
                            placeholder="—"
                            aria-label={`Mu de capa ${idx + 1}`}
                            value={typeof layer.vaporMu === 'number' ? layer.vaporMu : ''}
                            onChange={(e) =>
                              handleUpdateFreeLayer(layer.id, {
                                vaporMu:
                                  e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full font-mono text-[11px] text-slate-900 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                          />
                        )}
                      </div>
                    </div>

                    {/* Compact hygrothermal summary note */}
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] text-slate-500">
                      <span className="truncate">
                        {mat?.group}
                        {mat?.note ? ` · ${mat.note}` : ''}
                      </span>
                      {layerSd !== null && (
                        <span className="font-mono tabular-nums whitespace-nowrap text-slate-600">
                          Sd = {formatSdM(layerSd)} m
                        </span>
                      )}
                    </div>

                    {/* Preset thickness quick-picks (concrete intentionally stays free; fixed profiles omit selector) */}
                    {mat?.fixedThicknessMm === undefined &&
                      mat?.typicalThicknessesMm &&
                      mat.typicalThicknessesMm.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {mat.typicalThicknessesMm.map((mm) => (
                          <button
                            key={mm}
                            type="button"
                            onClick={() => handleUpdateFreeLayer(layer.id, { thicknessMm: mm })}
                            className={`px-2 py-0.5 text-[10px] font-mono rounded border cursor-pointer whitespace-nowrap shrink-0 ${
                              layer.thicknessMm === mm
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {mm}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Cavity option & insulation drop zone */}
                    {isCavity && (
                      <div className="pt-1.5 border-t border-slate-200/80 space-y-2">
                        {isFramingHatch(layer.hatch) && (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-slate-600">
                              Modulación eje (cm)
                            </span>
                            <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5">
                              {SPACING_OPTIONS.map((cm) => {
                                const activeSpacing = getEffectiveSpacingCm(layer);
                                return (
                                  <button
                                    key={cm}
                                    type="button"
                                    onClick={() =>
                                      handleUpdateFreeLayer(layer.id, { spacingCm: cm })
                                    }
                                    className={`px-2.5 py-0.5 text-[10px] font-mono font-medium rounded-sm cursor-pointer ${
                                      activeSpacing === cm
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                  >
                                    {cm}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(layer.allowCavity)}
                              onChange={(e) => handleToggleAllowCavity(layer.id, e.target.checked)}
                              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                            />
                            <span>Permitir aislante dentro de esta cavidad</span>
                          </label>

                          {nextIsInsulation && nextLayer && (
                            <button
                              type="button"
                              onClick={() => handleInsertNextIntoCavity(idx)}
                              disabled={!nextFitsInCavity}
                              title={
                                nextFitsInCavity
                                  ? `Meter «${nextLayer.name}» (${nextLayer.thicknessMm} mm) dentro de esta cavidad`
                                  : `No cabe (${nextLayer.thicknessMm} mm > ${Math.max(0, remainingMm)} mm libres)`
                              }
                              className="px-2 py-0.5 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 disabled:opacity-45 disabled:text-slate-500 disabled:bg-slate-100 disabled:border-slate-200 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                            >
                              {nextFitsInCavity
                                ? `Meter siguiente (${nextLayer.thicknessMm} mm)`
                                : `Siguiente no cabe (${nextLayer.thicknessMm} mm)`}
                            </button>
                          )}
                        </div>

                        {(layer.allowCavity || cavityChildren.length > 0 || dragItem) && (
                          <div
                            onDragOver={(e) => {
                              if (!dragItem || dragItem.id === layer.id) return;
                              e.preventDefault();
                              e.stopPropagation();
                              const check = getCavityDropCheck(layer, dragItem);
                              e.dataTransfer.dropEffect = check.status === 'valid' ? 'move' : 'none';
                              setHoverSlot(null);
                              setHoverCavity({ cavityId: layer.id, ...check });
                            }}
                            onDragLeave={(e) => {
                              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                                if (hoverCavity?.cavityId === layer.id) setHoverCavity(null);
                              }
                            }}
                            onDrop={(e) => handleDropOnCavity(e, layer)}
                            className={`rounded border border-dashed p-2 space-y-1.5 transition-colors ${
                              cavityHover?.status === 'valid'
                                ? 'bg-emerald-50 border-emerald-500'
                                : cavityHover?.status === 'invalid-type' ||
                                  cavityHover?.status === 'invalid-fit'
                                ? 'bg-red-50 border-red-400'
                                : 'bg-white/80 border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-[10px]">
                              <span
                                className={
                                  cavityHover?.status === 'valid'
                                    ? 'font-semibold text-emerald-700'
                                    : cavityHover?.status === 'invalid-type' ||
                                      cavityHover?.status === 'invalid-fit'
                                    ? 'font-semibold text-red-700'
                                    : 'font-medium text-slate-500'
                                }
                              >
                                {cavityHover
                                  ? cavityHover.message
                                  : 'Interior cavidad — arrastra aislantes aquí'}
                              </span>
                              <span
                                className={`font-mono tabular-nums whitespace-nowrap ${
                                  isOverfilled ? 'text-red-600 font-semibold' : 'text-slate-500'
                                }`}
                              >
                                {usedMm}/{layer.thicknessMm} mm
                              </span>
                            </div>

                            {cavityChildren.length > 0 && (
                              <div className="space-y-1.5">
                                {cavityChildren.map((child) => {
                                  const childMat = resolveLayerMaterial(child);
                                  return (
                                    <div
                                      key={child.id}
                                      draggable
                                      onDragStart={(e) => {
                                        e.stopPropagation();
                                        setDragItem({ id: child.id, parentCavityId: layer.id });
                                        e.dataTransfer.effectAllowed = 'move';
                                        e.dataTransfer.setData('text/plain', child.id);
                                      }}
                                      onDragEnd={clearDragState}
                                      className={`bg-amber-50/60 border rounded px-2 py-1.5 space-y-1 ${
                                        dragItem?.id === child.id
                                          ? 'opacity-50 border-amber-400'
                                          : 'border-amber-200'
                                      }`}
                                    >
                                      <div className="flex items-center gap-1">
                                        <GripVertical className="w-3 h-3 text-amber-500 cursor-grab shrink-0" />
                                        <input
                                          type="text"
                                          value={child.name}
                                          onChange={(e) =>
                                            handleUpdateCavityChild(layer.id, child.id, {
                                              name: e.target.value,
                                            })
                                          }
                                          className="flex-1 min-w-0 text-[11px] font-medium text-slate-900 bg-white border border-amber-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-amber-500"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleMoveChildOut(layer.id, child.id)}
                                          title="Sacar de la cavidad"
                                          className="px-1.5 py-0.5 text-[10px] font-medium text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                                        >
                                          Sacar
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveCavityChild(layer.id, child.id)}
                                          title="Eliminar aislante"
                                          className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                      <select
                                        value={
                                          child.materialId && FREE_MATERIAL_MAP[child.materialId]
                                            ? child.materialId
                                            : (childMat?.id ?? 'ditec-26-lana-vidrio-11')
                                        }
                                        onChange={(e) =>
                                          handleSelectCavityChildMaterial(
                                            layer.id,
                                            child.id,
                                            e.target.value
                                          )
                                        }
                                        className="w-full min-w-0 text-[10px] font-medium text-slate-800 bg-white border border-amber-200 rounded px-1 py-0.5"
                                      >
                                        {availableMaterials
                                          .filter((m) => isInsulationHatch(m.hatch))
                                          .map((m) => (
                                            <option key={m.id} value={m.id}>
                                              {m.label}
                                            </option>
                                          ))}
                                      </select>
                                      <div className="grid grid-cols-3 gap-1 items-center">
                                        <label className="text-[9px] text-slate-500">
                                          e (mm)
                                          <input
                                            type="number"
                                            min={1}
                                            max={Math.max(1, layer.thicknessMm)}
                                            step="any"
                                            value={child.thicknessMm}
                                            onChange={(e) =>
                                              handleUpdateCavityChild(layer.id, child.id, {
                                                thicknessMm: Math.max(0, Number(e.target.value) || 0),
                                              })
                                            }
                                            className="w-full font-mono text-[10px] text-slate-900 bg-white border border-amber-200 rounded px-1 py-0.5"
                                          />
                                        </label>
                                        <label className="text-[9px] text-slate-500">
                                          λ (W/mK)
                                          <input
                                            type="number"
                                            min={0}
                                            max={10}
                                            step="0.001"
                                            placeholder="λ"
                                            value={child.lambdaWmK ?? ''}
                                            onChange={(e) =>
                                              handleUpdateCavityChild(layer.id, child.id, {
                                                lambdaWmK:
                                                  e.target.value === ''
                                                    ? null
                                                    : Math.max(0, Number(e.target.value)),
                                              })
                                            }
                                            className="w-full font-mono text-[10px] text-slate-900 bg-white border border-amber-200 rounded px-1 py-0.5"
                                          />
                                        </label>
                                        <label className="text-[9px] text-slate-500">
                                          μ [-]
                                          <input
                                            type="number"
                                            min={0}
                                            max={1000000}
                                            step="any"
                                            placeholder="μ"
                                            value={typeof child.vaporMu === 'number' ? child.vaporMu : ''}
                                            onChange={(e) =>
                                              handleUpdateCavityChild(layer.id, child.id, {
                                                vaporMu:
                                                  e.target.value === ''
                                                    ? null
                                                    : Math.max(0, Number(e.target.value)),
                                              })
                                            }
                                            className="w-full font-mono text-[10px] text-slate-900 bg-white border border-amber-200 rounded px-1 py-0.5"
                                          />
                                        </label>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {isOverfilled && (
                              <p className="text-[10px] font-medium text-red-600">
                                El espesor de aislantes ({usedMm} mm) supera la cavidad ({layer.thicknessMm} mm).
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={handleAddFreeLayer}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 border-dashed rounded hover:bg-blue-100 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Agregar capa
          </button>
        </div>
      ) : (
      <div className="p-4 space-y-4">
        {/* Category */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="block text-[11px] font-medium text-slate-600">Categoría</label>
            <button
              type="button"
              onClick={() => onChange({ ...PRESET_ASSEMBLIES[0].spec, id: spec.id, mode: 'listados' })}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Restablecer
            </button>
          </div>
          <select
            value={spec.category}
            onChange={(e) => update('category', e.target.value as WallCategory)}
            className="w-full text-xs text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          >
            {WALL_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Core / Structure */}
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
              Núcleo / Estructura
            </h3>
            <p className="text-[11px] text-slate-500">{coreOpt.densityLabel}</p>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tipo de núcleo
            </label>
            <select
              value={spec.coreType}
              onChange={(e) => handleCoreTypeChange(e.target.value as CoreType)}
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {CORE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-medium text-slate-600">
                Espesor / escuadría del núcleo (mm)
              </label>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {spec.coreDepthMm} mm
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={400}
                value={spec.coreDepthMm}
                onChange={(e) => update('coreDepthMm', Math.max(0, Number(e.target.value) || 0))}
                className="w-24 font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <div className="flex flex-wrap gap-1 flex-1">
                {coreOpt.typicalDepthsMm.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => update('coreDepthMm', d)}
                    className={`px-2 py-1 text-[11px] font-mono rounded border cursor-pointer whitespace-nowrap shrink-0 ${
                      spec.coreDepthMm === d
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {coreOpt.supportsConfig && (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Configuración
                </label>
                <select
                  value={spec.studConfig}
                  onChange={(e) => update('studConfig', e.target.value as StudConfig)}
                  className="w-full text-xs text-slate-900 bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {STUD_CONFIG_OPTIONS.filter((o) => o.value !== 'macizo').map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {coreOpt.supportsSpacing && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Modulación eje (cm)
                  </label>
                  <div className="inline-flex w-full rounded border border-slate-200 bg-slate-50 p-0.5">
                    {SPACING_OPTIONS.map((cm) => (
                      <button
                        key={cm}
                        type="button"
                        onClick={() => update('spacingCm', cm)}
                        className={`flex-1 py-1 text-[11px] font-mono font-medium rounded-sm cursor-pointer ${
                          spec.spacingCm === cm
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cm}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Face A & B */}
        {renderFaceSection(
          'A',
          isHorizontalCategory(spec.category)
            ? 'Cara A — Superior / Exterior'
            : 'Cara A — Interior / Expuesta',
          isHorizontalCategory(spec.category)
            ? 'Revestimiento o tablero superior sobre la estructura'
            : 'Placas desde el interior hacia la estructura'
        )}
        {renderFaceSection(
          'B',
          isHorizontalCategory(spec.category)
            ? 'Cara B — Inferior / Cielo'
            : 'Cara B — Exterior / No expuesta',
          isHorizontalCategory(spec.category)
            ? 'Placas o cielo bajo la estructura (expuesta al fuego)'
            : 'Placas hacia el exterior o recinto contiguo'
        )}

        {/* Insulation */}
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
              Aislación térmica / acústica
            </h3>
            <p className="text-[11px] text-slate-500">Material en cavidad y EIFS opcional</p>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tipo de aislación interior
            </label>
            <select
              value={spec.insulationType}
              onChange={(e) => handleInsulationTypeChange(e.target.value as InsulationType)}
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {INSULATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {spec.insulationType !== 'ninguna' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-slate-600">
                    Espesor aislación (mm)
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {spec.insulationThicknessMm} mm
                    {spec.doubleInsulation ? ' ×2 capas' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={240}
                    value={spec.insulationThicknessMm}
                    onChange={(e) =>
                      update('insulationThicknessMm', Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-20 font-mono text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  <div className="flex flex-wrap gap-1 flex-1">
                    {insOpt.typicalThicknessesMm.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => update('insulationThicknessMm', t)}
                        className={`px-2 py-1 text-[11px] font-mono rounded border cursor-pointer whitespace-nowrap shrink-0 ${
                          spec.insulationThicknessMm === t
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 items-end">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Densidad (kg/m³)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    placeholder="Opcional"
                    value={spec.insulationDensityKgM3 ?? ''}
                    onChange={(e) =>
                      update(
                        'insulationDensityKgM3',
                        e.target.value === '' ? null : Math.max(0, Number(e.target.value))
                      )
                    }
                    className="w-full font-mono text-xs text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
                {isFramed && (
                  <label className="flex items-center gap-2 py-1.5 px-2.5 border border-slate-200 rounded bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(spec.doubleInsulation)}
                      onChange={(e) => update('doubleInsulation', e.target.checked)}
                      className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span className="text-xs font-medium text-slate-700">Doble capa</span>
                  </label>
                )}
              </div>
            </>
          )}

          {/* Optional EIFS exterior */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-medium text-slate-600">
                Aislación exterior EIFS (EPS mm, opcional)
              </label>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {spec.eifsThicknessMm ? `${spec.eifsThicknessMm} mm` : 'No aplica'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={200}
                value={spec.eifsThicknessMm ?? 0}
                onChange={(e) =>
                  update('eifsThicknessMm', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-20 font-mono text-xs text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <div className="flex gap-1">
                {[0, 30, 40, 60, 80, 110].map((mm) => (
                  <button
                    key={mm}
                    type="button"
                    onClick={() => update('eifsThicknessMm', mm)}
                    className={`px-2 py-1 text-[11px] font-mono rounded border cursor-pointer whitespace-nowrap shrink-0 ${
                      (spec.eifsThicknessMm ?? 0) === mm
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {mm === 0 ? '0' : mm}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {dxfParsed && (
        <DxfImportModal
          key={dxfLoadId}
          parsed={dxfParsed}
          onClose={() => setDxfParsed(null)}
          onPickAnotherFile={() => dxfInputRef.current?.click()}
          onConfirmImport={handleConfirmDxfImport}
        />
      )}
    </div>
  );
}
