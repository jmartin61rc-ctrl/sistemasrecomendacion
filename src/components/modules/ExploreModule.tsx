import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Basket, DatasetSummary } from '../../types/basket';
import { KpiCard } from '../KpiCard';
import {
  BasketSizeChart,
  CategoryTreemap,
  HourlyHeatmap,
  ParetoChart,
  TopProductsBarChart,
} from '../charts/InteractiveCharts';

interface ExploreModuleProps {
  summary: DatasetSummary;
  baskets: Basket[];
}

export const ExploreModule: React.FC<ExploreModuleProps> = ({ summary, baskets }) => {
  const [barMetric, setBarMetric] = useState<'frequency' | 'revenue'>('frequency');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  const firstFiveBaskets = useMemo(() => baskets.slice(0, 5), [baskets]);

  const filteredBaskets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baskets
      .filter((b) => {
        const matchesCat =
          selectedCategory === 'Todas' || b.categories.includes(selectedCategory);
        const matchesQ =
          !q ||
          b.transactionId.toLowerCase().includes(q) ||
          b.customerId.toLowerCase().includes(q) ||
          b.items.some((i) => i.toLowerCase().includes(q));
        return matchesCat && matchesQ;
      })
      .slice(0, 40);
  }, [baskets, searchQuery, selectedCategory]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Exploración Descriptiva de Datos (EDA)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Inspección estructural de transacciones, frecuencias por producto, análisis Pareto 80/20 y distribución por categorías.
        </p>
      </div>

      {/* Descriptive KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Unidades Totales"
          value={summary.totalRecords}
          helperText="Ítems registrados"
          accent="blue"
        />
        <KpiCard
          label="Transacciones"
          value={summary.totalTransactions}
          helperText="Canastas únicas"
          accent="purple"
        />
        <KpiCard
          label="Productos Únicos"
          value={summary.uniqueProducts}
          helperText="SKUs activos"
          accent="green"
        />
        <KpiCard
          label="Categorías"
          value={summary.uniqueCategories}
          helperText="Líneas comerciales"
          accent="slate"
        />
        <KpiCard
          label="Ticket Promedio"
          value={summary.avgTicketValue}
          prefix="$"
          decimals={2}
          helperText={`${summary.avgBasketSize} ítems / compra`}
          accent="blue"
        />
      </div>

      {/* First 5 Transactions Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Primeras 5 Transacciones
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Muestra directa de canastas agrupadas
          </span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="px-3 py-2.5 font-semibold">ID Ticket</th>
                <th className="px-3 py-2.5 font-semibold">Cliente</th>
                <th className="px-3 py-2.5 font-semibold">Productos en la Canasta</th>
                <th className="px-3 py-2.5 font-semibold">Categorías</th>
                <th className="px-3 py-2.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {firstFiveBaskets.map((b) => (
                <tr key={b.transactionId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-mono font-medium text-blue-600 dark:text-blue-400 whitespace-nowrap">
                    {b.transactionId}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {b.customerId}
                  </td>
                  <td className="px-3 py-2.5 text-slate-800 dark:text-slate-200">
                    {b.items.join(' · ')}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">
                    {b.categories.join(', ')}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    ${b.totalAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Visualizations Row 1: Bars + Treemap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Frecuencia e Ingresos por Producto (Barras)
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setBarMetric('frequency')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  barMetric === 'frequency'
                    ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Frecuencia
              </button>
              <button
                type="button"
                onClick={() => setBarMetric('revenue')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  barMetric === 'revenue'
                    ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Ingresos
              </button>
            </div>
          </div>
          <TopProductsBarChart products={summary.topProducts} metric={barMetric} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <h2 className="mb-4 font-display text-sm font-semibold text-slate-900 dark:text-white">
            Participación por Categoría (Treemap)
          </h2>
          <CategoryTreemap categories={summary.categoryStats} />
        </section>
      </div>

      {/* Visualizations Row 2: Pareto + Heatmap + Basket Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h2 className="mb-4 font-display text-sm font-semibold text-slate-900 dark:text-white">
            Análisis Pareto 80/20 de Productos
          </h2>
          <ParetoChart products={summary.topProducts} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <h2 className="mb-4 font-display text-sm font-semibold text-slate-900 dark:text-white">
            Heatmap de Intensidad Horaria
          </h2>
          <HourlyHeatmap matrix={summary.hourlyMatrix} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
          <h2 className="mb-4 font-display text-sm font-semibold text-slate-900 dark:text-white">
            Distribución de Canasta
          </h2>
          <BasketSizeChart distribution={summary.basketSizeDistribution} />
        </section>
      </div>

      {/* Interactive Searchable Transaction Explorer */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Tabla Interactiva de Transacciones
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar producto, ticket o cliente..."
                className="w-60 rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="Todas">Todas las categorías</option>
              {summary.categoryStats.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 max-h-80 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-white dark:bg-slate-900">
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="px-3 py-2 font-semibold">Transacción</th>
                <th className="px-3 py-2 font-semibold">Ítems ({filteredBaskets.length} vistas)</th>
                <th className="px-3 py-2 text-center font-semibold">Tamaño</th>
                <th className="px-3 py-2 text-right font-semibold">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredBaskets.map((b) => (
                <tr key={b.transactionId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {b.transactionId}
                  </td>
                  <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                    {b.items.join(' · ')}
                  </td>
                  <td className="px-3 py-2 text-center font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {b.items.length}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    ${b.totalAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
