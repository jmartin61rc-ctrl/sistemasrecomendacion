import React from 'react';
import type { DatasetSummary, MiningResult, OpportunityItem } from '../../types/basket';
import { KpiCard } from '../KpiCard';
import {
  AssociationNetworkGraph,
  RelationHeatmap,
  SankeyFlowChart,
  TopProductsBarChart,
} from '../charts/InteractiveCharts';

interface DashboardModuleProps {
  summary: DatasetSummary;
  mining: MiningResult;
  opportunities: OpportunityItem[];
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  summary,
  mining,
  opportunities,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Dashboard Ejecutivo de Canasta de Mercado
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Vista consolidada de KPIs estratégicos, redes de co-ocurrencia, flujos Sankey y matriz de afinidad.
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {summary.sector} · {mining.algorithm === 'fpgrowth' ? 'FP-Growth' : 'Apriori'} · {summary.lastUpdated}
        </div>
      </div>

      {/* 6 Executive KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Transacciones"
          value={summary.totalTransactions}
          helperText={`${summary.totalRecords.toLocaleString('es-ES')} registros`}
          accent="blue"
        />
        <KpiCard
          label="Reglas Encontradas"
          value={mining.rules.length}
          helperText="Sobre umbral mínimo"
          accent="purple"
        />
        <KpiCard
          label="Mejor Lift"
          value={mining.bestLift}
          decimals={2}
          suffix="x"
          helperText={`Promedio ${mining.avgLift.toFixed(2)}x`}
          accent="green"
        />
        <KpiCard
          label="Mejor Confianza"
          value={mining.bestConfidence * 100}
          decimals={1}
          suffix="%"
          helperText="Probabilidad máxima"
          accent="blue"
        />
        <KpiCard
          label="Oportunidades"
          value={opportunities.length}
          helperText={`${opportunities.filter((o) => o.level === 'Alto').length} de nivel alto`}
          accent="purple"
        />
        <KpiCard
          label="Potencial Ventas"
          value={mining.estimatedSalesUpliftPct}
          prefix="+"
          decimals={1}
          suffix="%"
          helperText="Proyección por cross-sell"
          accent="green"
        />
      </section>

      {/* Row 1: Association Network Graph + Sankey Flow */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Red de Asociaciones (Grafo Interactivo)
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Grosor = Lift · Clic para aislar nodo
            </span>
          </div>
          <AssociationNetworkGraph rules={mining.rules} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Diagrama Sankey (Antecedente → Consecuente)
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Top 7 flujos por confianza
            </span>
          </div>
          <SankeyFlowChart rules={mining.rules} />
        </section>
      </div>

      {/* Row 2: Relation Heatmap + Product Ranking */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Heatmap de Relaciones (Matriz de Lift Producto × Producto)
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Morado ≥ 1.8x · Azul ≥ 1.0x
            </span>
          </div>
          <RelationHeatmap rules={mining.rules} products={summary.topProducts} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Ranking de Productos Impulsores
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Por frecuencia de canasta
            </span>
          </div>
          <TopProductsBarChart products={summary.topProducts.slice(0, 7)} metric="frequency" />
        </section>
      </div>
    </div>
  );
};
