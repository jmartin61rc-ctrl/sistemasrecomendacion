import React, { useMemo, useState } from 'react';
import type { OpportunityCategory, OpportunityItem } from '../../types/basket';

const CATEGORIES: Array<'Todas' | OpportunityCategory> = [
  'Todas',
  'Venta cruzada',
  'Kits',
  'Productos complementarios',
  'Mayor rentabilidad',
];

interface RankingModuleProps {
  opportunities: OpportunityItem[];
}

export const RankingModule: React.FC<RankingModuleProps> = ({ opportunities }) => {
  const [activeCategory, setActiveCategory] = useState<'Todas' | OpportunityCategory>('Todas');

  const filtered = useMemo(() => {
    if (activeCategory === 'Todas') return opportunities;
    return opportunities.filter((o) => o.category === activeCategory);
  }, [opportunities, activeCategory]);

  const counts = useMemo(() => {
    return {
      total: opportunities.length,
      high: opportunities.filter((o) => o.level === 'Alto').length,
      totalImpact: opportunities.reduce((acc, o) => acc + o.potentialImpactValue, 0),
    };
  }, [opportunities]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Ranking Inteligente de Oportunidades Comerciales
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Priorización automática de oportunidades de venta cruzada, kits, complementos y mayor rentabilidad.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span>
            Prioridad Alta: <strong className="text-emerald-600 dark:text-emerald-400">{counts.high}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Potencial agregado:{' '}
            <strong className="font-mono text-blue-600 dark:text-blue-400">
              +${counts.totalImpact.toLocaleString('es-ES')}
            </strong>
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Executive Opportunities Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No hay oportunidades detectadas en esta categoría con los umbrales actuales.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.slice(0, 18).map((opp, idx) => {
            const levelTone =
              opp.level === 'Alto'
                ? 'text-emerald-600 dark:text-emerald-400'
                : opp.level === 'Medio'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-amber-600 dark:text-amber-400';

            return (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium">{opp.category}</span>
                    <span className={`font-semibold ${levelTone}`}>Nivel {opp.level}</span>
                  </div>
                  <h2 className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {String(idx + 1).padStart(2, '0')}. {opp.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {opp.recommendedAction}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800 tabular-nums">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Impacto</div>
                    <div className="mt-0.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {opp.potentialImpactLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Prob. éxito</div>
                    <div className="mt-0.5 font-mono font-bold text-violet-600 dark:text-violet-400">
                      {opp.successProbability}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Lift</div>
                    <div className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">
                      {opp.lift.toFixed(2)}x
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
