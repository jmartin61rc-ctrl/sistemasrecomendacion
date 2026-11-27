import React, { useMemo, useState } from 'react';
import type { AssociationRule, CategoryStat, ProductStat } from '../../types/basket';

const CHART_PALETTE = [
  '#2563EB', // Corporate Blue
  '#7C3AED', // AI Purple
  '#059669', // Analytical Green
  '#0284C7', // Sky Blue
  '#4F46E5', // Indigo
  '#0D9488', // Teal
  '#D97706', // Amber
  '#64748B', // Slate
];

// ============================================================================
// 1. TOP PRODUCTS BAR CHART (Interactive metric switch + hover tooltip)
// ============================================================================
export const TopProductsBarChart: React.FC<{
  products: ProductStat[];
  metric?: 'frequency' | 'revenue';
}> = ({ products, metric = 'frequency' }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const top = products.slice(0, 10);
  const maxVal = Math.max(
    1,
    ...top.map((p) => (metric === 'revenue' ? p.totalRevenue : p.basketsCount))
  );

  return (
    <div className="space-y-2.5">
      {top.map((item, idx) => {
        const val = metric === 'revenue' ? item.totalRevenue : item.basketsCount;
        const pct = Math.max(4, Math.round((val / maxVal) * 100));
        const isHovered = hoveredIdx === idx;
        return (
          <div
            key={item.product}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="group relative rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
          >
            <div className="mb-1 flex items-center justify-between gap-4 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <span className="w-5 font-mono text-slate-400 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                  {item.product}
                </span>
                <span className="hidden text-slate-400 sm:inline">·</span>
                <span className="hidden truncate text-slate-500 dark:text-slate-400 sm:inline">
                  {item.category}
                </span>
              </div>
              <span className="shrink-0 font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                {metric === 'revenue'
                  ? `$${item.totalRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })}`
                  : `${item.basketsCount.toLocaleString('es-ES')} tickets`}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  background:
                    idx < 3
                      ? 'linear-gradient(90deg, #2563EB, #7C3AED)'
                      : isHovered
                        ? '#2563EB'
                        : '#3B82F6',
                }}
              />
            </div>
            {isHovered && (
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <span>Soporte: {(item.support * 100).toFixed(2)}%</span>
                <span>·</span>
                <span>Unidades: {item.frequency.toLocaleString('es-ES')}</span>
                <span>·</span>
                <span>Precio prom.: ${item.avgPrice.toFixed(2)}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 2. CATEGORY TREEMAP (Proportional interactive blocks)
// ============================================================================
export const CategoryTreemap: React.FC<{ categories: CategoryStat[] }> = ({ categories }) => {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const top = categories.slice(0, 8);
  const total = Math.max(1, top.reduce((acc, c) => acc + c.revenue, 0));

  return (
    <div className="space-y-3">
      <div className="grid min-h-[240px] grid-cols-12 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/60 p-1.5 dark:border-slate-800 dark:bg-slate-900/60">
        {top.map((cat, idx) => {
          const share = cat.revenue / total;
          const colSpan =
            idx === 0
              ? 'col-span-12 sm:col-span-6 row-span-2'
              : idx === 1
                ? 'col-span-6 sm:col-span-6'
                : share > 0.1
                  ? 'col-span-6 sm:col-span-3'
                  : 'col-span-4 sm:col-span-3';
          const bg = CHART_PALETTE[idx % CHART_PALETTE.length];
          const active = selectedCat === cat.category;

          return (
            <button
              key={cat.category}
              type="button"
              onClick={() => setSelectedCat(active ? null : cat.category)}
              style={{ backgroundColor: bg }}
              className={`${colSpan} flex min-h-[82px] flex-col justify-between rounded-lg p-3 text-left text-white transition-transform duration-150 hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                active ? 'ring-2 ring-white dark:ring-slate-950' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="truncate text-xs font-semibold">{cat.category}</span>
                <span className="shrink-0 font-mono text-xs font-semibold opacity-90 tabular-nums">
                  {cat.sharePct}%
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-bold tabular-nums">
                  ${cat.revenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })}
                </span>
                <span className="text-[11px] opacity-85 tabular-nums">
                  {cat.uniqueProducts} SKUs
                </span>
              </div>
            </button>
          );
        })}
      </div>
      {selectedCat && (
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <span>
            Categoría seleccionada: <strong>{selectedCat}</strong> —{' '}
            {top.find((c) => c.category === selectedCat)?.count.toLocaleString('es-ES')} unidades vendidas
          </span>
          <button
            type="button"
            onClick={() => setSelectedCat(null)}
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            Limpiar
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. HOURLY HEATMAP (Day × Time Slot)
// ============================================================================
export const HourlyHeatmap: React.FC<{
  matrix: Array<{ day: string; slot: string; count: number }>;
}> = ({ matrix }) => {
  const [hovered, setHovered] = useState<{ day: string; slot: string; count: number } | null>(null);
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const slots = ['08-11h', '11-14h', '14-17h', '17-20h', '20-23h'];
  const max = Math.max(1, ...matrix.map((m) => m.count));

  const getCell = (day: string, slot: string) =>
    matrix.find((m) => m.day === day && m.slot === slot)?.count ?? 0;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <div className="min-w-[420px]">
          <div className="mb-1.5 grid grid-cols-6 gap-1.5 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <div className="text-left">Día</div>
            {slots.map((s) => (
              <div key={s}>{s}</div>
            ))}
          </div>
          <div className="space-y-1.5">
            {days.map((day) => (
              <div key={day} className="grid grid-cols-6 items-center gap-1.5">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">{day}</div>
                {slots.map((slot) => {
                  const count = getCell(day, slot);
                  const ratio = count / max;
                  const opacity = 0.14 + ratio * 0.86;
                  return (
                    <button
                      key={`${day}-${slot}`}
                      type="button"
                      onMouseEnter={() => setHovered({ day, slot, count })}
                      onMouseLeave={() => setHovered(null)}
                      style={{ backgroundColor: `rgba(37, 99, 235, ${opacity.toFixed(2)})` }}
                      className="flex h-8 items-center justify-center rounded-md font-mono text-[11px] font-medium text-slate-900 transition-transform hover:scale-105 dark:text-white tabular-nums"
                      title={`${day} ${slot}: ${count} transacciones`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {hovered
            ? `${hovered.day} (${hovered.slot}): ${hovered.count} transacciones registradas`
            : 'Pasa el cursor sobre cualquier franja horaria para ver el detalle.'}
        </span>
        <div className="flex items-center gap-1.5">
          <span>Menor</span>
          <span className="h-2.5 w-3 rounded-sm bg-blue-600/20" />
          <span className="h-2.5 w-3 rounded-sm bg-blue-600/50" />
          <span className="h-2.5 w-3 rounded-sm bg-blue-600" />
          <span>Mayor</span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. PARETO CHART (80/20 Bars + Cumulative Curve SVG)
// ============================================================================
export const ParetoChart: React.FC<{ products: ProductStat[] }> = ({ products }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const items = products.slice(0, 12);
  if (items.length === 0) return null;

  const width = 620;
  const height = 240;
  const padL = 42;
  const padR = 42;
  const padT = 20;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxCount = Math.max(1, ...items.map((i) => i.basketsCount));
  const barSlot = plotW / items.length;
  const barW = Math.max(12, barSlot * 0.62);

  const linePoints = items
    .map((item, i) => {
      const x = padL + i * barSlot + barSlot / 2;
      const y = padT + plotH - (item.cumulativePct / 100) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        {/* 80% Pareto threshold line */}
        <line
          x1={padL}
          y1={padT + plotH * 0.2}
          x2={width - padR}
          y2={padT + plotH * 0.2}
          stroke="#059669"
          strokeDasharray="4 4"
          strokeWidth="1"
          opacity="0.7"
        />
        <text
          x={width - padR + 4}
          y={padT + plotH * 0.2 + 4}
          className="fill-emerald-600 font-mono text-[10px] dark:fill-emerald-400"
        >
          80%
        </text>

        {/* Grid lines */}
        {[0, 0.5, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            <line
              key={t}
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="1"
            />
          );
        })}

        {/* Bars */}
        {items.map((item, i) => {
          const x = padL + i * barSlot + (barSlot - barW) / 2;
          const barH = (item.basketsCount / maxCount) * plotH;
          const y = padT + plotH - barH;
          const active = hoverIdx === i;
          return (
            <g
              key={item.product}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={4}
                fill={active ? '#7C3AED' : '#2563EB'}
                opacity={active ? 1 : 0.85}
              />
              <text
                x={x + barW / 2}
                y={height - 14}
                textAnchor="middle"
                className="fill-slate-500 text-[9px] dark:fill-slate-400"
              >
                {item.product.length > 9 ? `${item.product.slice(0, 8)}…` : item.product}
              </text>
            </g>
          );
        })}

        {/* Cumulative line */}
        <polyline
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2.2"
          points={linePoints}
        />

        {items.map((item, i) => {
          const x = padL + i * barSlot + barSlot / 2;
          const y = padT + plotH - (item.cumulativePct / 100) * plotH;
          return (
            <circle
              key={`pt-${item.product}`}
              cx={x}
              cy={y}
              r={hoverIdx === i ? 5 : 3.2}
              fill="#7C3AED"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        <span>
          {hoverIdx !== null
            ? `${items[hoverIdx].product}: ${items[hoverIdx].basketsCount} tickets · Acumulado ${items[hoverIdx].cumulativePct}%`
            : 'Barras: frecuencia por producto · Línea morada: % acumulado Pareto'}
        </span>
        <span className="font-mono text-emerald-600 dark:text-emerald-400">Meta 80/20</span>
      </div>
    </div>
  );
};

// ============================================================================
// 5. BASKET SIZE DISTRIBUTION
// ============================================================================
export const BasketSizeChart: React.FC<{
  distribution: Array<{ size: string; count: number; pct: number }>;
}> = ({ distribution }) => {
  const max = Math.max(1, ...distribution.map((d) => d.count));
  return (
    <div className="space-y-3">
      {distribution.map((d, idx) => (
        <div key={d.size} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-200">{d.size}</span>
            <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {d.count.toLocaleString('es-ES')} tickets ({d.pct}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(4, (d.count / max) * 100)}%`,
                backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// 6. PRODUCT RELATION HEATMAP (Executive Dashboard Matrix)
// ============================================================================
export const RelationHeatmap: React.FC<{
  rules: AssociationRule[];
  products: ProductStat[];
}> = ({ rules, products }) => {
  const [selectedPair, setSelectedPair] = useState<string | null>(null);
  const topNames = products.slice(0, 7).map((p) => p.product);

  const pairLiftMap = useMemo(() => {
    const map = new Map<string, { lift: number; confidence: number }>();
    for (const r of rules) {
      if (r.antecedent.length === 1 && r.consequent.length === 1) {
        const key = `${r.antecedent[0]}||${r.consequent[0]}`;
        const existing = map.get(key);
        if (!existing || r.lift > existing.lift) {
          map.set(key, { lift: r.lift, confidence: r.confidence });
        }
      }
    }
    return map;
  }, [rules]);

  const maxLift = Math.max(2, ...Array.from(pairLiftMap.values()).map((v) => v.lift));

  if (topNames.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-1 text-[11px]">
          <thead>
            <tr>
              <th className="p-1 text-left font-medium text-slate-500 dark:text-slate-400">
                Antecedente \ Consecuente
              </th>
              {topNames.map((col) => (
                <th
                  key={col}
                  className="max-w-[82px] truncate p-1 text-center font-medium text-slate-600 dark:text-slate-300"
                  title={col}
                >
                  {col.slice(0, 11)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topNames.map((row) => (
              <tr key={row}>
                <td
                  className="max-w-[130px] truncate pr-2 font-medium text-slate-700 dark:text-slate-200"
                  title={row}
                >
                  {row}
                </td>
                {topNames.map((col) => {
                  if (row === col) {
                    return (
                      <td
                        key={col}
                        className="h-9 rounded bg-slate-200/70 text-center font-mono text-slate-400 dark:bg-slate-800/70"
                      >
                        —
                      </td>
                    );
                  }
                  const entry = pairLiftMap.get(`${row}||${col}`);
                  const lift = entry?.lift ?? 0;
                  const intensity = lift > 0 ? Math.min(1, lift / maxLift) : 0;
                  const bg =
                    lift === 0
                      ? 'rgba(148, 163, 184, 0.12)'
                      : lift >= 1.8
                        ? `rgba(124, 58, 237, ${0.28 + intensity * 0.68})`
                        : `rgba(37, 99, 235, ${0.22 + intensity * 0.55})`;
                  return (
                    <td key={col}>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPair(
                            entry
                              ? `${row} → ${col}: Lift ${entry.lift.toFixed(2)}x · Confianza ${(entry.confidence * 100).toFixed(1)}%`
                              : `${row} → ${col}: Sin regla sobre umbral mínimo`
                          )
                        }
                        style={{ backgroundColor: bg }}
                        className="flex h-9 w-full items-center justify-center rounded font-mono text-[11px] font-medium text-slate-900 transition-transform hover:scale-105 dark:text-white tabular-nums"
                      >
                        {lift > 0 ? `${lift.toFixed(1)}x` : '·'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">
        {selectedPair ?? 'Haz clic en cualquier celda de la matriz para inspeccionar la fuerza de asociación (Lift).'}
      </div>
    </div>
  );
};

// ============================================================================
// 7. INTERACTIVE ASSOCIATION NETWORK GRAPH
// ============================================================================
export const AssociationNetworkGraph: React.FC<{
  rules: AssociationRule[];
}> = ({ rules }) => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const { nodes, edges } = useMemo(() => {
    const topRules = rules.slice(0, 14);
    const nodeSet = new Map<string, { id: string; degree: number; bestLift: number }>();

    topRules.forEach((r) => {
      const a = r.antecedent[0];
      const b = r.consequent[0];
      if (!a || !b || a === b) return;
      const curA = nodeSet.get(a) ?? { id: a, degree: 0, bestLift: r.lift };
      curA.degree += 1;
      curA.bestLift = Math.max(curA.bestLift, r.lift);
      nodeSet.set(a, curA);

      const curB = nodeSet.get(b) ?? { id: b, degree: 0, bestLift: r.lift };
      curB.degree += 1;
      curB.bestLift = Math.max(curB.bestLift, r.lift);
      nodeSet.set(b, curB);
    });

    const nodeList = Array.from(nodeSet.values()).slice(0, 10);
    const cx = 290;
    const cy = 155;
    const radius = 112;

    const positioned = nodeList.map((n, idx) => {
      const angle = (idx / Math.max(1, nodeList.length)) * Math.PI * 2 - Math.PI / 2;
      return {
        ...n,
        x: cx + Math.cos(angle) * radius * 1.35,
        y: cy + Math.sin(angle) * radius,
      };
    });

    const posMap = new Map(positioned.map((n) => [n.id, n]));
    const edgeList = topRules
      .map((r, idx) => {
        const src = posMap.get(r.antecedent[0]);
        const dst = posMap.get(r.consequent[0]);
        if (!src || !dst || src.id === dst.id) return null;
        return {
          id: `${src.id}-${dst.id}-${idx}`,
          src,
          dst,
          lift: r.lift,
          confidence: r.confidence,
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { nodes: positioned, edges: edgeList };
  }, [rules]);

  if (nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        No hay suficientes reglas activas para construir el grafo de asociaciones.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 580 310" className="w-full rounded-xl bg-slate-50/70 dark:bg-slate-950/60">
        <defs>
          <marker
            id="arrow-violet"
            viewBox="0 0 10 10"
            refX="20"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#7C3AED" />
          </marker>
        </defs>

        {edges.map((e) => {
          const isHighlighted =
            !selectedNode || e.src.id === selectedNode || e.dst.id === selectedNode;
          return (
            <line
              key={e.id}
              x1={e.src.x}
              y1={e.src.y}
              x2={e.dst.x}
              y2={e.dst.y}
              stroke={e.lift >= 2 ? '#7C3AED' : '#2563EB'}
              strokeWidth={Math.min(4.5, 1 + e.lift * 0.7)}
              opacity={isHighlighted ? 0.65 : 0.12}
              markerEnd="url(#arrow-violet)"
            />
          );
        })}

        {nodes.map((n, idx) => {
          const active = selectedNode === n.id;
          const dimmed = selectedNode !== null && !active;
          const r = Math.min(20, 11 + n.degree * 1.8);
          return (
            <g
              key={n.id}
              onClick={() => setSelectedNode(active ? null : n.id)}
              className="cursor-pointer"
              opacity={dimmed ? 0.38 : 1}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={r}
                fill={active ? '#7C3AED' : CHART_PALETTE[idx % CHART_PALETTE.length]}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={n.x}
                y={n.y + r + 13}
                textAnchor="middle"
                className="fill-slate-700 text-[10px] font-medium dark:fill-slate-200"
              >
                {n.id.length > 18 ? `${n.id.slice(0, 16)}…` : n.id}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {selectedNode
            ? `Nodo seleccionado: "${selectedNode}" — Mostrando conexiones directas.`
            : 'Haz clic en cualquier nodo para aislar sus reglas entrantes y salientes.'}
        </span>
        {selectedNode && (
          <button
            type="button"
            onClick={() => setSelectedNode(null)}
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            Ver red completa
          </button>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 8. SANKEY FLOW DIAGRAM (Antecedente -> Consecuente)
// ============================================================================
export const SankeyFlowChart: React.FC<{ rules: AssociationRule[] }> = ({ rules }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const topFlows = rules.slice(0, 7);

  if (topFlows.length === 0) return null;

  const leftItems = Array.from(new Set(topFlows.map((r) => r.antecedent.join(' + '))));
  const rightItems = Array.from(new Set(topFlows.map((r) => r.consequent.join(' + '))));

  const height = 260;
  const width = 560;
  const leftX = 165;
  const rightX = 395;

  const leftYMap = new Map(
    leftItems.map((name, i) => [name, 28 + (i * (height - 56)) / Math.max(1, leftItems.length - 1)])
  );
  const rightYMap = new Map(
    rightItems.map((name, i) => [name, 28 + (i * (height - 56)) / Math.max(1, rightItems.length - 1)])
  );

  const maxConf = Math.max(0.1, ...topFlows.map((r) => r.confidence));

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        {topFlows.map((r, idx) => {
          const ant = r.antecedent.join(' + ');
          const cons = r.consequent.join(' + ');
          const y1 = leftItems.length === 1 ? height / 2 : (leftYMap.get(ant) ?? 40);
          const y2 = rightItems.length === 1 ? height / 2 : (rightYMap.get(cons) ?? 40);
          const strokeW = Math.max(3, (r.confidence / maxConf) * 14);
          const isHovered = hoverIdx === idx;
          const color = CHART_PALETTE[idx % CHART_PALETTE.length];

          return (
            <path
              key={r.id + idx}
              d={`M ${leftX} ${y1} C ${leftX + 95} ${y1}, ${rightX - 95} ${y2}, ${rightX} ${y2}`}
              fill="none"
              stroke={color}
              strokeWidth={strokeW}
              opacity={hoverIdx === null || isHovered ? 0.55 : 0.15}
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          );
        })}

        {leftItems.map((name) => {
          const y = leftItems.length === 1 ? height / 2 : (leftYMap.get(name) ?? 40);
          return (
            <g key={`L-${name}`}>
              <rect x={leftX - 8} y={y - 10} width={8} height={20} rx={3} fill="#2563EB" />
              <text
                x={leftX - 14}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-700 text-[10.5px] font-medium dark:fill-slate-200"
              >
                {name.length > 22 ? `${name.slice(0, 20)}…` : name}
              </text>
            </g>
          );
        })}

        {rightItems.map((name) => {
          const y = rightItems.length === 1 ? height / 2 : (rightYMap.get(name) ?? 40);
          return (
            <g key={`R-${name}`}>
              <rect x={rightX} y={y - 10} width={8} height={20} rx={3} fill="#059669" />
              <text
                x={rightX + 14}
                y={y + 4}
                textAnchor="start"
                className="fill-slate-700 text-[10.5px] font-medium dark:fill-slate-200"
              >
                {name.length > 22 ? `${name.slice(0, 20)}…` : name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        {hoverIdx !== null
          ? `Flujo: ${topFlows[hoverIdx].antecedent.join(' + ')} → ${topFlows[hoverIdx].consequent.join(' + ')} · Confianza ${(topFlows[hoverIdx].confidence * 100).toFixed(1)}% · Lift ${topFlows[hoverIdx].lift.toFixed(2)}x`
          : 'Grosor de banda proporcional a la confianza de conversión entre producto origen y destino.'}
      </div>
    </div>
  );
};
