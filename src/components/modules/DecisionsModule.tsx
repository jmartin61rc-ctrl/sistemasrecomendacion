import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import type { AssociationRule, DatasetSummary, DecisionsReport } from '../../types/basket';

interface DecisionsModuleProps {
  summary: DatasetSummary;
  rules: AssociationRule[];
  decisions: DecisionsReport;
  onUpdateDecisions: (report: DecisionsReport) => void;
}

export const DecisionsModule: React.FC<DecisionsModuleProps> = ({
  summary,
  rules,
  decisions,
  onUpdateDecisions,
}) => {
  const [activeTab, setActiveTab] = useState<'strategic' | 'tactical' | 'alerts'>('strategic');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnrichWithGemini = async () => {
    if (rules.length === 0) {
      setError('Se requieren reglas de asociación activas para enriquecer el informe con IA.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sector: summary.sector,
          datasetStats: {
            totalTransactions: summary.totalTransactions,
            uniqueProducts: summary.uniqueProducts,
            totalRevenue: summary.totalRevenue,
            avgBasketSize: summary.avgBasketSize,
            topCategories: summary.categoryStats.map((c) => ({
              name: c.category,
              count: c.count,
              revenue: c.revenue,
            })),
          },
          topRules: rules.slice(0, 18),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo generar el informe con Gemini IA.');
      }
      onUpdateDecisions({
        headlineConclusions: data.headlineConclusions ?? decisions.headlineConclusions,
        strategicRecommendations: data.strategicRecommendations ?? decisions.strategicRecommendations,
        tacticalActions: data.tacticalActions ?? decisions.tacticalActions,
        businessAlerts: data.businessAlerts ?? decisions.businessAlerts,
        generatedAt: new Date().toLocaleTimeString('es-ES', { hour12: false }),
        source: 'gemini',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al generar decisiones con IA.');
    } finally {
      setLoading(false);
    }
  };

  const currentItems =
    activeTab === 'strategic'
      ? decisions.strategicRecommendations
      : activeTab === 'tactical'
        ? decisions.tacticalActions
        : decisions.businessAlerts;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Toma de Decisiones Directivas
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Conclusiones automáticas en lenguaje ejecutivo, 10 recomendaciones estratégicas, 10 acciones tácticas y 10 alertas de negocio.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleEnrichWithGemini()}
          className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          <span>{loading ? 'Redactando con Gemini IA…' : 'Potenciar 30 Decisiones con IA'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Executive Headline Conclusions */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Conclusiones Automáticas para Directivos
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Origen: {decisions.source === 'gemini' ? 'Gemini IA' : 'Motor Estadístico'} · {decisions.generatedAt}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {decisions.headlineConclusions.map((line, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
            >
              <span className="mr-2 font-mono font-bold text-blue-600 dark:text-blue-400">
                0{idx + 1}.
              </span>
              {line}
            </div>
          ))}
        </div>
      </section>

      {/* 10 + 10 + 10 Tabs */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('strategic')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'strategic'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              10 Recomendaciones Estratégicas ({decisions.strategicRecommendations.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tactical')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'tactical'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              10 Acciones Tácticas ({decisions.tacticalActions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'alerts'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              10 Alertas de Negocio ({decisions.businessAlerts.length})
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {currentItems.map((item, idx) => {
            const prioTone =
              item.priority === 'Crítica'
                ? 'text-red-600 dark:text-red-400'
                : item.priority === 'Alta'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400';

            return (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-800"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold tabular-nums">
                      #{String(idx + 1).padStart(2, '0')} · {item.ownerArea}
                    </span>
                    <span className={`font-semibold ${prioTone}`}>Prioridad {item.priority}</span>
                  </div>
                  <h3 className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
