import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Bookmark, Building2, Check, Trash2, X } from 'lucide-react';
import type { AssemblySpec, BuildingElementPosition } from '../types/assembly';
import { RES_1802_CITIES } from '../data/res1802Cities';
import { findCityOrMacro } from '../data/hygrothermal';
import {
  BUILDING_POSITION_MAP,
  BUILDING_POSITION_OPTIONS,
  PROJECT_USE_SUGGESTIONS,
  inferPositionFromSpec,
  normalizeProjectKey,
  type ProjectMeta,
} from '../utils/projectPositions';

interface AssignProjectModalProps {
  spec: AssemblySpec;
  initialProjectName?: string;
  initialPosition?: BuildingElementPosition;
  existingProjects: ProjectMeta[];
  onCancel: () => void;
  onUnassign?: () => void;
  onApply: (payload: {
    projectName: string;
    elementPosition: BuildingElementPosition;
    projectMeta: ProjectMeta;
  }) => void;
  onApplyAndSave: (payload: {
    projectName: string;
    elementPosition: BuildingElementPosition;
    projectMeta: ProjectMeta;
  }) => void;
}

export function AssignProjectModal({
  spec,
  initialProjectName = '',
  initialPosition,
  existingProjects,
  onCancel,
  onUnassign,
  onApply,
  onApplyAndSave,
}: AssignProjectModalProps) {
  const suggestedPosition = useMemo(() => inferPositionFromSpec(spec), [spec]);
  const defaultClimateCity = useMemo(() => {
    const cid = spec.climate?.cityId;
    if (!cid) return '';
    const loc = findCityOrMacro(cid);
    return loc.kind === 'city' && loc.city ? loc.city.label : '';
  }, [spec.climate?.cityId]);

  const initialMatched = useMemo(() => {
    const key = normalizeProjectKey(initialProjectName);
    return key ? existingProjects.find((p) => normalizeProjectKey(p.name) === key) : undefined;
  }, [existingProjects, initialProjectName]);

  const [projectName, setProjectName] = useState(initialProjectName);
  const [elementPosition, setElementPosition] = useState<BuildingElementPosition | ''>(
    initialPosition ?? suggestedPosition
  );
  const [floors, setFloors] = useState<string>(() =>
    String(initialMatched?.floors ?? 1)
  );
  const [city, setCity] = useState<string>(
    initialMatched?.city || defaultClimateCity
  );
  const [use, setUse] = useState<string>(initialMatched?.use ?? '');
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const handleProjectNameChange = (value: string) => {
    setProjectName(value);
    setError(null);
    const key = normalizeProjectKey(value);
    const matched = key
      ? existingProjects.find((p) => normalizeProjectKey(p.name) === key)
      : undefined;
    if (matched) {
      setFloors(String(matched.floors ?? 1));
      setCity(matched.city ?? '');
      setUse(matched.use ?? '');
    }
  };

  const buildPayload = () => {
    const cleanName = projectName.trim();
    if (!cleanName) {
      setError('Ingresa o selecciona el nombre del proyecto.');
      nameInputRef.current?.focus();
      return null;
    }
    if (!elementPosition) {
      setError('Selecciona la posición de esta solución dentro del edificio.');
      return null;
    }
    const parsedFloors = Number(floors);
    const safeFloors =
      Number.isFinite(parsedFloors) && parsedFloors >= 1 ? Math.round(parsedFloors) : 1;

    return {
      projectName: cleanName,
      elementPosition,
      projectMeta: {
        name: cleanName,
        floors: safeFloors,
        city: city.trim(),
        use: use.trim(),
      },
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;
    onApply(payload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-3 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-project-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg max-h-[92vh] bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-4 h-4 text-blue-700 shrink-0" />
            <div className="min-w-0">
              <h2
                id="assign-project-modal-title"
                className="font-display text-base font-bold uppercase tracking-wide text-slate-900 truncate"
              >
                Asignar a proyecto
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                Define el proyecto, sus características y la posición estimativa del elemento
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs pane-scroll">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded px-3 py-2 text-[11px] font-medium">
              {error}
            </div>
          )}

          {/* Project Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="assign-project-name"
              className="block text-[11px] font-semibold text-slate-800"
            >
              Nombre del proyecto <span className="text-red-600">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="assign-project-name"
              type="text"
              list="assign-existing-projects-list"
              value={projectName}
              onChange={(e) => handleProjectNameChange(e.target.value)}
              placeholder="Ej: Casa Sur · Puerto Aysén"
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            {existingProjects.length > 0 && (
              <>
                <datalist id="assign-existing-projects-list">
                  {existingProjects.map((p) => (
                    <option key={p.name} value={p.name} />
                  ))}
                </datalist>
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  <span className="text-[10.5px] text-slate-500 mr-0.5">Existentes:</span>
                  {existingProjects.map((p) => {
                    const selected =
                      normalizeProjectKey(projectName) === normalizeProjectKey(p.name);
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => handleProjectNameChange(p.name)}
                        className={`px-2 py-0.5 rounded border text-[10.5px] font-medium cursor-pointer transition-colors ${
                          selected
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/50'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Element Position */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label
                htmlFor="assign-element-position"
                className="text-[11px] font-semibold text-slate-800"
              >
                Posición de la solución en el edificio{' '}
                <span className="text-red-600">*</span>
              </label>
              {elementPosition !== suggestedPosition && (
                <button
                  type="button"
                  onClick={() => setElementPosition(suggestedPosition)}
                  className="text-[10.5px] font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  Sugerida: {BUILDING_POSITION_MAP[suggestedPosition].shortLabel}
                </button>
              )}
            </div>
            <select
              id="assign-element-position"
              value={elementPosition}
              onChange={(e) => {
                setElementPosition(e.target.value as BuildingElementPosition | '');
                setError(null);
              }}
              className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="">— Selecciona la posición —</option>
              {BUILDING_POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {elementPosition && BUILDING_POSITION_MAP[elementPosition] && (
              <p className="text-[10.5px] text-slate-500">
                {BUILDING_POSITION_MAP[elementPosition].description}
              </p>
            )}
          </div>

          {/* Project Configuration */}
          <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50/50 space-y-3">
            <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-700">
              Configuración del proyecto
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label
                  htmlFor="assign-project-floors"
                  className="block text-[10.5px] font-medium text-slate-600 mb-1"
                >
                  Pisos
                </label>
                <input
                  id="assign-project-floors"
                  type="number"
                  min={1}
                  max={40}
                  value={floors}
                  onChange={(e) => setFloors(e.target.value)}
                  className="w-full font-mono text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="assign-project-city"
                  className="block text-[10.5px] font-medium text-slate-600 mb-1"
                >
                  Ciudad
                </label>
                <input
                  id="assign-project-city"
                  type="text"
                  list="assign-city-list"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ej: Puerto Aysén"
                  className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                <datalist id="assign-city-list">
                  {RES_1802_CITIES.map((c) => (
                    <option key={c.id} value={c.label} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="assign-project-use"
                  className="block text-[10.5px] font-medium text-slate-600 mb-1"
                >
                  Destino
                </label>
                <input
                  id="assign-project-use"
                  type="text"
                  list="assign-use-list"
                  value={use}
                  onChange={(e) => setUse(e.target.value)}
                  placeholder="Ej: Vivienda unifamiliar"
                  className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                <datalist id="assign-use-list">
                  {PROJECT_USE_SUGGESTIONS.map((u) => (
                    <option key={u} value={u} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-slate-200 bg-slate-50/80 shrink-0">
          <div>
            {initialProjectName && onUnassign && (
              <button
                type="button"
                onClick={onUnassign}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Quitar proyecto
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
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-300 rounded hover:bg-blue-100 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Asignar
            </button>
            <button
              type="button"
              onClick={() => {
                const payload = buildPayload();
                if (!payload) return;
                onApplyAndSave(payload);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Asignar y guardar detalle
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
