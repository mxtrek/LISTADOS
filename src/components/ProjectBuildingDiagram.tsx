import type { BuildingElementPosition, SavedAssembly } from '../types/assembly';
import {
  BUILDING_POSITION_MAP,
  getEffectivePosition,
} from '../utils/projectPositions';

interface ProjectBuildingDiagramProps {
  floors: number;
  entries: SavedAssembly[];
  activeEntryId?: string | null;
  onSelectPosition?: (pos: BuildingElementPosition) => void;
}

export function ProjectBuildingDiagram({
  floors,
  entries,
  activeEntryId = null,
  onSelectPosition,
}: ProjectBuildingDiagramProps) {
  const safeFloors = Math.max(1, Math.min(8, Math.round(floors || 1)));
  const isTruncated = floors > 8;

  // Group entries & their 1-based list indices by effective position
  const grouped = new Map<BuildingElementPosition, number[]>();
  entries.forEach((entry, idx) => {
    const pos = getEffectivePosition(entry);
    const list = grouped.get(pos) ?? [];
    list.push(idx + 1);
    grouped.set(pos, list);
  });

  const activePos: BuildingElementPosition | null = (() => {
    if (!activeEntryId) return null;
    const found = entries.find((e) => e.spec.id === activeEntryId);
    return found ? getEffectivePosition(found) : null;
  })();

  const hasPos = (pos: BuildingElementPosition) => (grouped.get(pos)?.length ?? 0) > 0;
  const badgeText = (pos: BuildingElementPosition): string => {
    const nums = grouped.get(pos) ?? [];
    if (nums.length === 0) return '';
    if (nums.length <= 2) return nums.join(',');
    return `${nums[0]}–${nums[nums.length - 1]}`;
  };

  // SVG Geometry
  const vbW = 340;
  const floorH = safeFloors <= 2 ? 56 : safeFloors <= 4 ? 44 : 34;
  const hasVentFloor = hasPos('piso_ventilado');
  const ventH = hasVentFloor ? 18 : 0;
  const roofH = 44;
  const topPad = 30;
  const groundPad = 36;
  const bodyH = safeFloors * floorH;
  const roofPeakY = topPad;
  const eaveY = roofPeakY + roofH;
  const baseY = eaveY + bodyH;
  const groundY = baseY + ventH;
  const vbH = groundY + groundPad;

  const bLeft = 72;
  const bRight = 268;
  const bW = bRight - bLeft;
  const bMidX = (bLeft + bRight) / 2;
  const coreX = bLeft + bW * 0.36;
  const intWallX = bLeft + bW * 0.67;

  const strokeProps = (pos: BuildingElementPosition, defaultW = 2.2) => {
    const present = hasPos(pos);
    const active = activePos === pos;
    const meta = BUILDING_POSITION_MAP[pos];
    return {
      stroke: present ? meta.color : '#cbd5e1',
      strokeWidth: active ? defaultW + 3 : present ? defaultW + 1.4 : 1.4,
      strokeDasharray: present ? undefined : '4 3',
      strokeOpacity: active ? 1 : present ? (activePos ? 0.45 : 0.95) : 0.75,
    };
  };

  const renderBadge = (pos: BuildingElementPosition, cx: number, cy: number) => {
    const text = badgeText(pos);
    if (!text) return null;
    const active = activePos === pos;
    const meta = BUILDING_POSITION_MAP[pos];
    const pillW = Math.max(18, text.length * 6.2 + 10);
    return (
      <g
        key={`badge-${pos}`}
        className="cursor-pointer"
        onClick={() => onSelectPosition?.(pos)}
      >
        <rect
          x={cx - pillW / 2}
          y={cy - 8.5}
          width={pillW}
          height={17}
          rx={8.5}
          fill={active ? meta.color : '#ffffff'}
          stroke={meta.color}
          strokeWidth={active ? 2 : 1.4}
        />
        <text
          x={cx}
          y={cy + 3.2}
          textAnchor="middle"
          fontSize={9}
          fontWeight={700}
          fontFamily="IBM Plex Mono, monospace"
          fill={active ? '#ffffff' : meta.color}
        >
          {text}
        </text>
      </g>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
      <div className="px-3.5 py-2 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-700">
          Esquema referencial de posiciones
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {floors} {floors === 1 ? 'piso' : 'pisos'}
        </span>
      </div>

      <div className="p-2.5 bg-gradient-to-b from-slate-50/40 to-white">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          className="w-full h-auto max-h-[360px]"
          role="img"
          aria-label="Esquema referencial de ubicación de soluciones constructivas en el edificio"
        >
          {/* Subtle building interior fill */}
          <rect
            x={bLeft}
            y={eaveY}
            width={bW}
            height={bodyH}
            fill="#f8fafc"
            stroke="none"
          />
          <polygon
            points={`${bLeft},${eaveY} ${bMidX},${roofPeakY} ${bRight},${eaveY}`}
            fill="#f1f5f9"
            stroke="none"
          />

          {/* Property boundary dashed axis on left (Deslinde / Medianero) */}
          <line
            x1={bLeft - 14}
            y1={roofPeakY - 6}
            x2={bLeft - 14}
            y2={groundY + 14}
            stroke="#d97706"
            strokeWidth={0.9}
            strokeDasharray="5 3"
            strokeOpacity={0.65}
          />
          <text
            x={bLeft - 19}
            y={eaveY + bodyH / 2}
            textAnchor="middle"
            fontSize={7.5}
            fontFamily="IBM Plex Mono, monospace"
            fill="#b45309"
            transform={`rotate(-90 ${bLeft - 19} ${eaveY + bodyH / 2})`}
          >
            DESLINDE
          </text>

          {/* Subtle windows on perimeter facade */}
          {Array.from({ length: safeFloors }).map((_, i) => {
            const fy = eaveY + i * floorH;
            return (
              <g key={`lvl-${i}`}>
                <text
                  x={bRight + 10}
                  y={fy + floorH / 2 + 3}
                  fontSize={7.5}
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#94a3b8"
                >
                  P{safeFloors - i}
                </text>
                {i > 0 && (
                  <line
                    x1={bLeft}
                    y1={fy}
                    x2={bRight}
                    y2={fy}
                    {...strokeProps('entrepiso', 2.4)}
                    className={hasPos('entrepiso') ? 'cursor-pointer' : undefined}
                    onClick={() => hasPos('entrepiso') && onSelectPosition?.('entrepiso')}
                  />
                )}
                {/* Interior floor hatch tick */}
                <rect
                  x={bRight - 22}
                  y={fy + floorH * 0.28}
                  width={12}
                  height={floorH * 0.4}
                  rx={1}
                  fill="#e0f2fe"
                  stroke="#7dd3fc"
                  strokeWidth={0.8}
                />
              </g>
            );
          })}

          {isTruncated && (
            <text
              x={bMidX}
              y={eaveY + bodyH / 2 + 3}
              textAnchor="middle"
              fontSize={8}
              fontFamily="IBM Plex Mono, monospace"
              fill="#64748b"
            >
              … {floors} pisos …
            </text>
          )}

          {/* Ground line (N.T.N.) */}
          <line
            x1={22}
            y1={groundY}
            x2={vbW - 22}
            y2={groundY}
            stroke="#334155"
            strokeWidth={1.3}
          />
          <text
            x={vbW - 24}
            y={groundY + 12}
            textAnchor="end"
            fontSize={7.5}
            fontFamily="IBM Plex Mono, monospace"
            fill="#64748b"
          >
            N.T.N.
          </text>

          {/* Ventilated floor supports when present */}
          {hasVentFloor ? (
            <g>
              <rect x={bLeft + 8} y={baseY} width={10} height={ventH} fill="#cbd5e1" />
              <rect x={bMidX - 5} y={baseY} width={10} height={ventH} fill="#cbd5e1" />
              <rect x={bRight - 18} y={baseY} width={10} height={ventH} fill="#cbd5e1" />
              <text
                x={bLeft + bW * 0.28}
                y={baseY + ventH / 2 + 2.5}
                textAnchor="middle"
                fontSize={6.5}
                fontFamily="IBM Plex Mono, monospace"
                fill="#047857"
              >
                aire
              </text>
              <line
                x1={bLeft}
                y1={baseY}
                x2={bRight}
                y2={baseY}
                {...strokeProps('piso_ventilado', 2.8)}
                className="cursor-pointer"
                onClick={() => onSelectPosition?.('piso_ventilado')}
              />
            </g>
          ) : (
            <line
              x1={bLeft}
              y1={baseY}
              x2={bRight}
              y2={baseY}
              {...strokeProps('piso_ventilado', 2.2)}
            />
          )}

          {/* Muro cortafuego / estructural (inner structural wall) */}
          <line
            x1={coreX}
            y1={eaveY + 1}
            x2={coreX}
            y2={baseY - 1}
            {...strokeProps('muro_cortafuego', 2.6)}
            className={hasPos('muro_cortafuego') ? 'cursor-pointer' : undefined}
            onClick={() => hasPos('muro_cortafuego') && onSelectPosition?.('muro_cortafuego')}
          />

          {/* Muro interior / tabique divisorio */}
          <line
            x1={intWallX}
            y1={eaveY + 1}
            x2={intWallX}
            y2={baseY - 1}
            {...strokeProps('muro_interior', 2.2)}
            className={hasPos('muro_interior') ? 'cursor-pointer' : undefined}
            onClick={() => hasPos('muro_interior') && onSelectPosition?.('muro_interior')}
          />

          {/* Cielo (ceiling plane under roof) */}
          <line
            x1={bLeft + 2}
            y1={eaveY}
            x2={bRight - 2}
            y2={eaveY}
            {...strokeProps('cielo', 2.6)}
            className={hasPos('cielo') ? 'cursor-pointer' : undefined}
            onClick={() => hasPos('cielo') && onSelectPosition?.('cielo')}
          />

          {/* Muro medianero (left wall along lot boundary) */}
          <line
            x1={bLeft}
            y1={eaveY}
            x2={bLeft}
            y2={baseY}
            {...strokeProps('muro_medianero', 3)}
            className={hasPos('muro_medianero') ? 'cursor-pointer' : undefined}
            onClick={() => hasPos('muro_medianero') && onSelectPosition?.('muro_medianero')}
          />

          {/* Muro perimetral (right exterior facade) */}
          <line
            x1={bRight}
            y1={eaveY}
            x2={bRight}
            y2={baseY}
            {...strokeProps('muro_perimetral', 3)}
            className={hasPos('muro_perimetral') ? 'cursor-pointer' : undefined}
            onClick={() => hasPos('muro_perimetral') && onSelectPosition?.('muro_perimetral')}
          />

          {/* Techumbre (pitched roof envelope) */}
          <polyline
            points={`${bLeft - 12},${eaveY + 6} ${bMidX},${roofPeakY} ${bRight + 12},${eaveY + 6}`}
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
            {...strokeProps('techumbre', 3.2)}
            className={hasPos('techumbre') ? 'cursor-pointer' : undefined}
            onClick={() => hasPos('techumbre') && onSelectPosition?.('techumbre')}
          />

          {/* Exterior label */}
          <text
            x={bRight + 14}
            y={roofPeakY + 14}
            fontSize={7.5}
            fontFamily="IBM Plex Mono, monospace"
            fill="#64748b"
          >
            EXTERIOR
          </text>

          {/* Numbered badges linking diagram directly to ordered list */}
          {renderBadge('techumbre', bMidX, roofPeakY - 1)}
          {renderBadge('cielo', bMidX, eaveY - 4)}
          {renderBadge('muro_medianero', bLeft, eaveY + bodyH * 0.5)}
          {renderBadge('muro_perimetral', bRight, eaveY + bodyH * 0.5)}
          {renderBadge('muro_cortafuego', coreX, eaveY + bodyH * 0.36)}
          {renderBadge('muro_interior', intWallX, eaveY + bodyH * 0.65)}
          {safeFloors > 1 && renderBadge('entrepiso', bMidX, eaveY + floorH)}
          {renderBadge('piso_ventilado', bMidX, baseY + (hasVentFloor ? 2 : 0))}
          {hasPos('otro') && renderBadge('otro', 38, groundY + 18)}
        </svg>

        {/* Legend for positions present */}
        <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
          {Array.from(grouped.entries()).map(([pos, nums]) => {
            const meta = BUILDING_POSITION_MAP[pos];
            const active = activePos === pos;
            return (
              <button
                key={pos}
                type="button"
                onClick={() => onSelectPosition?.(pos)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border cursor-pointer transition-colors ${
                  active
                    ? `${meta.bgClass} ${meta.borderClass} ${meta.textClass} font-semibold`
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: meta.color }}
                />
                <span>{meta.shortLabel}</span>
                <span className="font-mono text-[9.5px] opacity-75">
                  (#{nums.join(',')})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
