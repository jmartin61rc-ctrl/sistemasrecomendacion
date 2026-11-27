import React from 'react';
import { ArrowRight, Bot, Cpu, Database, FileSpreadsheet, LayoutDashboard } from 'lucide-react';
import type {
  DatasetSummary,
  MiningResult,
  ModuleId,
  OpportunityItem,
} from '../../types/basket';
import { KpiCard } from '../KpiCard';

interface HomeModuleProps {
  summary: DatasetSummary;
  mining: MiningResult;
  opportunities: OpportunityItem[];
  onNavigate: (module: ModuleId) => void;
}

export const HomeModule: React.FC<HomeModuleProps> = ({
  summary,
  mining,
  opportunities,
  onNavigate,
}) => {
  const topRule = mining.rules[0];
  const highOpps = opportunities.filter((o) => o.level === 'Alto').length;

  return (
    <div className="space-y-6">
      {/* Executive Project Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Plataforma Empresarial</span>
              <span aria-hidden="true">·</span>
              <span>Sector {summary.sector}</span>
              <span aria-hidden="true">·</span>
              <span>Estado: Análisis Completado</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Smart Basket AI
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Plataforma inteligente para el descubrimiento de patrones de compra mediante algoritmos{' '}
              <strong>Apriori</strong> y <strong>FP-Growth</strong>, combinada con un consultor de
              inteligencia artificial para ventas cruzadas, exhibición estratégica, reposición de inventarios y creación de kits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Cargar Archivo</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Abrir Dashboard Ejecutivo</span>
            </button>
          </div>
        </div>

        {/* Execution Status Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 text-xs dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Estado del análisis</div>
            <div className="mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
              Listo para decisiones ({mining.rules.length} reglas activas)
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Última ejecución</div>
            <div className="mt-1 font-mono font-medium text-slate-800 dark:text-slate-200">
              {summary.lastUpdated} ({mining.executionTimeMs} ms)
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Registros cargados</div>
            <div className="mt-1 font-mono font-semibold text-slate-800 dark:text-slate-200">
              {summary.totalRecords.toLocaleString('es-ES')} líneas ({summary.source})
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Algoritmo activo</div>
            <div className="mt-1 font-semibold text-violet-600 dark:text-violet-400">
              {mining.algorithm === 'fpgrowth' ? 'FP-Growth (Árbol de Patrones)' : 'Apriori Clásico'}
            </div>
          </div>
        </div>
      </section>

      {/* General Indicators KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Transacciones Analizadas"
          value={summary.totalTransactions}
          helperText={`${summary.avgBasketSize} productos promedio por ticket`}
          accent="blue"
        />
        <KpiCard
          label="Reglas de Asociación"
          value={mining.rules.length}
          helperText={`${mining.frequentItemsetsCount} conjuntos frecuentes detectados`}
          accent="purple"
        />
        <KpiCard
          label="Mejor Lift Descubierto"
          value={mining.bestLift}
          decimals={2}
          suffix="x"
          helperText={`Confianza máxima ${(mining.bestConfidence * 100).toFixed(1)}%`}
          accent="green"
        />
        <KpiCard
          label="Oportunidades de Alto Impacto"
          value={highOpps}
          helperText={`Potencial de incremento +${mining.estimatedSalesUpliftPct}% en ventas`}
          accent="slate"
        />
      </section>

      {/* Executive Summary + Quick Module Launchers */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Resumen Ejecutivo del Dataset Activo
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            El análisis actual procesa <strong>{summary.totalRecords.toLocaleString('es-ES')} registros</strong> agrupados en{' '}
            <strong>{summary.totalTransactions.toLocaleString('es-ES')} canastas</strong> de{' '}
            <strong>{summary.uniqueProducts} productos únicos</strong> distribuidos en{' '}
            <strong>{summary.uniqueCategories} categorías</strong>, con ingresos acumulados de{' '}
            <strong className="tabular-nums">${summary.totalRevenue.toLocaleString('es-ES')}</strong>.
          </p>

          {topRule ? (
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Hallazgo Principal de Asociación
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                Los clientes que compran{' '}
                <strong>{topRule.antecedent.join(' + ')}</strong> tienen una probabilidad de{' '}
                <strong className="tabular-nums">{(topRule.confidence * 100).toFixed(1)}%</strong>{' '}
                de adquirir también <strong>{topRule.consequent.join(' + ')}</strong> (Lift de{' '}
                <strong className="tabular-nums">{topRule.lift.toFixed(2)}x</strong>).
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>Soporte: {(topRule.support * 100).toFixed(2)}%</span>
                <span>·</span>
                <span>Co-ocurrencias: {topRule.coOccurrenceCount} tickets</span>
                <span>·</span>
                <span>Impacto estimado: +${topRule.commercialImpact.toLocaleString('es-ES')}</span>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-amber-300/60 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
              No se detectaron reglas con los umbrales actuales. Reduce el soporte o confianza mínima en el módulo de Reglas de Asociación.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Flujo de Trabajo Recomendado
          </h2>
          <div className="mt-4 space-y-2.5">
            {[
              {
                id: 'synthetic' as ModuleId,
                icon: Database,
                title: 'Simular Escenarios por Sector',
                desc: 'Genera 1.000 a 50.000 transacciones en 10 sectores.',
              },
              {
                id: 'mining' as ModuleId,
                icon: Cpu,
                title: 'Calibrar Apriori y FP-Growth',
                desc: 'Ajusta soporte, confianza y lift en tiempo real.',
              },
              {
                id: 'ai-consultant' as ModuleId,
                icon: Bot,
                title: 'Consultar Estrategia con IA',
                desc: 'Recomendaciones de ventas, ubicación e inventarios.',
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onNavigate(step.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-left transition-colors hover:border-blue-400 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-blue-700 dark:hover:bg-slate-800/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {step.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {step.desc}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
