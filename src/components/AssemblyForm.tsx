import { Copy, Layers, RotateCcw } from 'lucide-react';
import type {
  AssemblySpec,
  BoardLayer,
  BoardType,
  CoreType,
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
} from '../data/catalogOptions';

interface AssemblyFormProps {
  spec: AssemblySpec;
  onChange: (next: AssemblySpec) => void;
}

const MAX_BOARDS_PER_FACE = 3;
const SPACING_OPTIONS = [20, 30, 40, 60];

export function AssemblyForm({ spec, onChange }: AssemblyFormProps) {
  const coreOpt = CORE_MAP[spec.coreType];
  const insOpt = INSULATION_MAP[spec.insulationType];
  const isFramed = spec.coreType === 'acero' || spec.coreType === 'madera';

  const update = <K extends keyof AssemblySpec>(key: K, value: AssemblySpec[K]) => {
    onChange({ ...spec, [key]: value });
  };

  const handleCoreTypeChange = (nextCore: CoreType) => {
    const meta = CORE_MAP[nextCore];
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
      doubleInsulation: meta.supportsConfig ? spec.doubleInsulation : false,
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

  const renderFaceSection = (side: 'A' | 'B', title: string, subtitle: string) => {
    const boards = side === 'A' ? spec.faceABoards : spec.faceBBoards;
    return (
      <div className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
              {title}
            </h3>
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          </div>
          {side === 'B' && (
            <button
              type="button"
              onClick={() => update('faceBBoards', spec.faceABoards.map((b) => ({ ...b })))}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              Igualar a A
            </button>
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
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-700" />
          <h2 className="font-display text-base font-bold uppercase tracking-wide text-slate-900">
            Parámetros del detalle
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...PRESET_ASSEMBLIES[0].spec, id: spec.id })}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Restablecer
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Quick presets */}
        <div>
          <span className="block font-display text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Ejemplos rápidos
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_ASSEMBLIES.map((preset) => (
              <button
                key={preset.spec.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...preset.spec,
                    faceABoards: preset.spec.faceABoards.map((b) => ({ ...b })),
                    faceBBoards: preset.spec.faceBBoards.map((b) => ({ ...b })),
                  })
                }
                className="px-2 py-1 text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:border-blue-400 hover:text-blue-700 hover:bg-blue-50/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Identification */}
        <div className="space-y-2.5 pt-3 border-t border-slate-200">
          <div className="grid grid-cols-[90px_1fr] gap-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Código</label>
              <input
                type="text"
                value={spec.code}
                onChange={(e) => update('code', e.target.value)}
                placeholder="M-01"
                className="w-full font-mono text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Nombre</label>
              <input
                type="text"
                value={spec.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="Ej: Tabique divisorio acústico"
                className="w-full text-xs text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Categoría</label>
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
        {renderFaceSection('A', 'Cara A — Interior / Expuesta', 'Placas desde el interior hacia la estructura')}
        {renderFaceSection('B', 'Cara B — Exterior / No expuesta', 'Placas hacia el exterior o recinto contiguo')}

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
    </div>
  );
}
