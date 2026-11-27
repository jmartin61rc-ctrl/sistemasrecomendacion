import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { AssociationRule } from '../../types/basket';

type TopLimit = 10 | 20 | 50 | 100;
type SortKey = 'lift' | 'confidence' | 'support' | 'commercialImpact';

interface RulesModuleProps {
  rules: AssociationRule[];
}

export const RulesModule: React.FC<RulesModuleProps> = ({ rules }) => {
  const [topLimit, setTopLimit] = useState<TopLimit>(20);
  const [sortBy, setSortBy] = useState<SortKey>('lift');
  const [query, setQuery] = useState('');
  const [selectedRule, setSelectedRule] = useState<AssociationRule | null>(rules[0] ?? null);

  const visibleRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = rules.filter((r) => {
      if (!q) return true;
      return (
        r.antecedent.some((a) => a.toLowerCase().includes(q)) ||
        r.consequent.some((c) => c.toLowerCase().includes(q))
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'lift') return b.lift - a.lift || b.confidence - a.confidence;
      if (sortBy === 'confidence') return b.confidence - a.confidence || b.lift - a.lift;
      if (sortBy === 'support') return b.support - a.support || b.lift - a.lift;
      return b.commercialImpact - a.commercialImpact || b.lift - a.lift;
    });

    return sorted.slice(0, topLimit);
  }, [rules, topLimit, sortBy, query]);

  const activeRule = selectedRule ?? visibleRules[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Resultados de Reglas de Asociación
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Explora las métricas exactas de Soporte, Confianza, Lift, Conviction y Leverage para cada relación descubierta.
        </p>
      </div>

      {/* Filters & Sorting Toolbar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {([10, 20, 50, 100] as TopLimit[]).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTopLimit(n)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  topLimit === n
                    ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Top {n}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Ordenar reglas por"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="lift">Ordenar: Mayor Lift</option>
            <option value="confidence">Ordenar: Mayor Confianza</option>
            <option value="support">Ordenar: Mayor Soporte</option>
            <option value="commercialImpact">Ordenar: Mayor Impacto Comercial</option>
          </select>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por producto..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white sm:w-64"
          />
        </div>
      </section>

      {/* Advanced Rules Table + Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="px-4 py-3 font-semibold">Ranking</th>
                  <th className="px-4 py-3 font-semibold">Antecedente</th>
                  <th className="px-4 py-3 font-semibold">Consecuente</th>
                  <th className="px-4 py-3 text-right font-semibold">Soporte</th>
                  <th className="px-4 py-3 text-right font-semibold">Confianza</th>
                  <th className="px-4 py-3 text-right font-semibold">Lift</th>
                  <th className="px-4 py-3 text-right font-semibold">Conviction</th>
                  <th className="px-4 py-3 text-right font-semibold">Leverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {visibleRules.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                      No hay reglas que coincidan con el filtro actual. Ajusta los umbrales en el módulo 05.
                    </td>
                  </tr>
                ) : (
                  visibleRules.map((rule, idx) => {
                    const isSelected = activeRule?.id === rule.id;
                    return (
                      <tr
                        key={rule.id}
                        onClick={() => setSelectedRule(rule)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-50/80 dark:bg-blue-950/35'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="px-4 py-3 font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {rule.antecedent.join(' + ')}
                        </td>
                        <td className="px-4 py-3 font-medium text-blue-600 dark:text-blue-400">
                          {rule.consequent.join(' + ')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {(rule.support * 100).toFixed(2)}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
                          {(rule.confidence * 100).toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {rule.lift.toFixed(2)}x
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                          {rule.conviction.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                          {rule.leverage.toFixed(4)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rule Detail Inspector */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 xl:col-span-4">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Interpretación de la Regla Seleccionada
          </h2>
          {activeRule ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  SI EL CLIENTE COMPRA
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {activeRule.antecedent.join(' + ')}
                </div>
                <div className="my-2 flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
                  <ArrowRight className="h-4 w-4" />
                  <span>ENTONCES TAMBIÉN ADQUIERE</span>
                </div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {activeRule.consequent.join(' + ')}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Los compradores de <strong>{activeRule.antecedent.join(' y ')}</strong> presentan una probabilidad de{' '}
                <strong className="tabular-nums">{(activeRule.confidence * 100).toFixed(1)}%</strong> de llevar{' '}
                <strong>{activeRule.consequent.join(' y ')}</strong>. Esta relación ocurre{' '}
                <strong className="tabular-nums">{activeRule.lift.toFixed(2)} veces más</strong> que una compra casual.
              </p>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 text-xs dark:border-slate-800 tabular-nums">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Co-ocurrencias</div>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                    {activeRule.coOccurrenceCount} tickets
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Impacto Comercial</div>
                  <div className="mt-0.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    +${activeRule.commercialImpact.toLocaleString('es-ES')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Conviction</div>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                    {activeRule.conviction.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Leverage</div>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                    +{activeRule.leverage.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Selecciona una regla de la tabla para ver su lectura ejecutiva.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
