import React, { useState } from 'react';
import { Bot, Loader2, Send, Sparkles } from 'lucide-react';
import type {
  AIConsultantResult,
  AssociationRule,
  DatasetSummary,
  ExpertRole,
} from '../../types/basket';

const EXPERT_ROLES: ExpertRole[] = [
  'Equipo Multidisciplinario',
  'Experto en Marketing',
  'Experto en Retail',
  'Experto en Inventarios',
  'Experto en Innovación',
  'Experto en Ventas',
];

interface AIConsultantModuleProps {
  summary: DatasetSummary;
  rules: AssociationRule[];
  aiResult: AIConsultantResult | null;
  onSaveAiResult: (res: AIConsultantResult) => void;
}

export const AIConsultantModule: React.FC<AIConsultantModuleProps> = ({
  summary,
  rules,
  aiResult,
  onSaveAiResult,
}) => {
  const [selectedRole, setSelectedRole] = useState<ExpertRole>(
    aiResult?.expertRole ?? 'Equipo Multidisciplinario'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [chatQuestion, setChatQuestion] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ q: string; a: string }>>([]);

  const handleGenerateConsult = async () => {
    if (rules.length === 0) {
      setError('No hay reglas de asociación calculadas. Ajusta los umbrales en el módulo 05.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sector: summary.sector,
          expertRole: selectedRole,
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
          topRules: rules.slice(0, 15).map((r) => ({
            antecedent: r.antecedent,
            consequent: r.consequent,
            support: r.support,
            confidence: r.confidence,
            lift: r.lift,
            conviction: r.conviction,
            leverage: r.leverage,
            commercialImpact: r.commercialImpact,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo obtener respuesta del Consultor Experto IA.');
      }

      onSaveAiResult({
        ...data,
        generatedAt: new Date().toLocaleTimeString('es-ES', { hour12: false }),
        expertRole: selectedRole,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado al consultar la IA.');
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatQuestion.trim();
    if (!q || chatLoading) return;
    setChatLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          sector: summary.sector,
          expertRole: selectedRole,
          totalTransactions: summary.totalTransactions,
          topRules: rules.slice(0, 10),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo procesar tu consulta.');
      }
      setChatHistory((prev) => [{ q, a: data.answer }, ...prev]);
      setChatQuestion('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en el chat de consultoría IA.');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Role Selector */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <Bot className="h-4 w-4" />
              <span>Motor Experto de IA · Análisis Basado en Reglas Reales</span>
            </div>
            <h1 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              Consultor Experto IA
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Genera estrategias ejecutivas automáticas para ventas, ubicación de productos, reposición de inventarios e innovación comercial.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerateConsult()}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{loading ? 'Analizando patrones con IA…' : 'Generar Análisis Experto IA'}</span>
          </button>
        </div>

        {/* Role Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          {EXPERT_ROLES.map((role) => {
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Results Area */}
      {aiResult ? (
        <div className="space-y-6">
          {/* Executive Diagnosis */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Diagnóstico Integral ({aiResult.expertRole})</span>
              <span>Generado a las {aiResult.generatedAt}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {aiResult.executiveDiagnosis}
            </p>
          </section>

          {/* 4 Pillar Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Ventas */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-blue-600 dark:text-blue-400">
                01. Estrategia de Ventas y Paquetes
              </h2>
              <div className="mt-4 space-y-3">
                {aiResult.salesRecommendations.map((item, i) => (
                  <div key={i} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h3>
                      <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        {item.expectedUplift}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.action}</p>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Productos: {item.productsInvolved.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Ubicación */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-violet-600 dark:text-violet-400">
                02. Ubicación de Productos y Merchandising
              </h2>
              <div className="mt-4 space-y-3">
                {aiResult.merchandisingRecommendations.map((item, i) => (
                  <div key={i} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.placementStrategy}</p>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Justificación: {item.rationale}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Inventarios */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-emerald-600 dark:text-emerald-400">
                03. Inventarios y Reposición Estratégica
              </h2>
              <div className="mt-4 space-y-3">
                {aiResult.inventoryRecommendations.map((item, i) => (
                  <div key={i} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.stockPolicy}</p>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Mitigación: {item.riskMitigation}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Innovación */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                04. Innovación Comercial y Nuevos Kits
              </h2>
              <div className="mt-4 space-y-3">
                {aiResult.innovationRecommendations.map((item, i) => (
                  <div key={i} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h3>
                      <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 shrink-0">
                        {item.targetSegment}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.conceptDescription}</p>
                    <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                      Impacto proyectado: {item.estimatedImpact}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Bot className="mx-auto h-10 w-10 text-violet-600 dark:text-violet-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            Consultor Experto Listo para Analizar tus Reglas
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs text-slate-500 dark:text-slate-400">
            Selecciona la perspectiva de experto arriba y pulsa "Generar Análisis Experto IA" para que el motor analice tus {rules.length} reglas reales y diseñe planes de ventas, ubicación, inventario e innovación.
          </p>
        </div>
      )}

      {/* Interactive Executive Q&A */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          Consulta Directa al Experto IA sobre este Dataset
        </h2>
        <form onSubmit={(e) => void handleAskQuestion(e)} className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={chatQuestion}
            onChange={(e) => setChatQuestion(e.target.value)}
            placeholder="Ej: ¿Qué promoción de fin de semana maximiza el ticket promedio según las reglas?"
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatQuestion.trim()}
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 whitespace-nowrap"
          >
            {chatLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            <span>Consultar</span>
          </button>
        </form>

        {chatHistory.length > 0 && (
          <div className="mt-4 space-y-3">
            {chatHistory.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Pregunta: {item.q}
                </div>
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
