import React from 'react';
import { Cpu, Play, SlidersHorizontal } from 'lucide-react';
import type { AlgorithmType, MiningConfig, MiningResult } from '../../types/basket';
import { KpiCard } from '../KpiCard';

interface MiningModuleProps {
  config: MiningConfig;
  mining: MiningResult;
  onUpdateConfig: (next: MiningConfig) => void;
  onRunMining: (override?: MiningConfig) => void;
  onViewRules: () => void;
}

export const MiningModule: React.FC<MiningModuleProps> = ({
  config,
  mining,
  onUpdateConfig,
  onRunMining,
  onViewRules,
}) => {
  const handleAlgoChange = (algorithm: AlgorithmType) => {
    const next = { ...config, algorithm };
    onUpdateConfig(next);
    onRunMining(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Motor de Reglas de Asociación (Apriori & FP-Growth)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configura los hiperparámetros estadísticos y selecciona el algoritmo para descubrir patrones de co-compra.
          </p>
        </div>
        <button
          type="button"
          onClick={onViewRules}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          Ir a Tabla de Resultados
        </button>
      </div>

      {/* Algorithm Selector */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            id: 'apriori' as AlgorithmType,
            title: 'Algoritmo Apriori',
            subtitle: 'Búsqueda iterativa por niveles y poda de candidatos',
            detail:
              'Ideal para trazabilidad transparente paso a paso. Genera conjuntos frecuentes L1, L2 y L3 validando subconjuntos.',
          },
          {
            id: 'fpgrowth' as AlgorithmType,
            title: 'Algoritmo FP-Growth',
            subtitle: 'Compresión en FP-Tree y bases condicionales',
            detail:
              'Procesa grandes volúmenes sin generar candidatos explícitos, construyendo un árbol prefijo de alta velocidad.',
          },
        ].map((algo) => {
          const active = config.algorithm === algo.id;
          return (
            <button
              key={algo.id}
              type="button"
              onClick={() => handleAlgoChange(algo.id)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                active
                  ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/35'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Cpu className={`h-4 w-4 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {algo.title}
                  </span>
                </div>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {active ? 'Activo' : 'Seleccionar'}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                {algo.subtitle}
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{algo.detail}</p>
            </button>
          );
        })}
      </section>

      {/* Parameter Sliders */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Parámetros de Filtrado Estadístico
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onRunMining()}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Ejecutar Algoritmo</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Min Support */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="min-support" className="font-semibold text-slate-700 dark:text-slate-200">
                Soporte mínimo
              </label>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {(config.minSupport * 100).toFixed(1)}%
              </span>
            </div>
            <input
              id="min-support"
              type="range"
              min={0.01}
              max={0.25}
              step={0.005}
              value={config.minSupport}
              onChange={(e) => {
                const next = { ...config, minSupport: Number(e.target.value) };
                onUpdateConfig(next);
                onRunMining(next);
              }}
              className="w-full accent-blue-600"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Frecuencia mínima del conjunto respecto al total de tickets.
            </p>
          </div>

          {/* Min Confidence */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="min-confidence" className="font-semibold text-slate-700 dark:text-slate-200">
                Confianza mínima
              </label>
              <span className="font-mono font-bold text-violet-600 dark:text-violet-400 tabular-nums">
                {(config.minConfidence * 100).toFixed(0)}%
              </span>
            </div>
            <input
              id="min-confidence"
              type="range"
              min={0.15}
              max={0.95}
              step={0.05}
              value={config.minConfidence}
              onChange={(e) => {
                const next = { ...config, minConfidence: Number(e.target.value) };
                onUpdateConfig(next);
                onRunMining(next);
              }}
              className="w-full accent-violet-600"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Probabilidad condicional P(Consecuente | Antecedente).
            </p>
          </div>

          {/* Min Lift */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="min-lift" className="font-semibold text-slate-700 dark:text-slate-200">
                Lift mínimo
              </label>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {config.minLift.toFixed(1)}x
              </span>
            </div>
            <input
              id="min-lift"
              type="range"
              min={1.0}
              max={4.0}
              step={0.1}
              value={config.minLift}
              onChange={(e) => {
                const next = { ...config, minLift: Number(e.target.value) };
                onUpdateConfig(next);
                onRunMining(next);
              }}
              className="w-full accent-emerald-600"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Valores mayores a 1.0 indican asociación real no aleatoria.
            </p>
          </div>

          {/* Max Itemset Length */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Tamaño máximo de conjunto
            </div>
            <div className="flex gap-2 pt-1">
              {([2, 3] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    const next = { ...config, maxItemsetSize: sz };
                    onUpdateConfig(next);
                    onRunMining(next);
                  }}
                  className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                    config.maxItemsetSize === sz
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {sz === 2 ? 'Pares (2 ítems)' : 'Tríos (3 ítems)'}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Permite descubrir combos dobles o triples.
            </p>
          </div>
        </div>
      </section>

      {/* Live Metrics Readout */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Reglas Encontradas"
          value={mining.rules.length}
          helperText="Cumplen todos los umbrales"
          accent="blue"
        />
        <KpiCard
          label="Itemsets Frecuentes"
          value={mining.frequentItemsetsCount}
          helperText={`Motor ${mining.algorithm === 'fpgrowth' ? 'FP-Growth' : 'Apriori'}`}
          accent="purple"
        />
        <KpiCard
          label="Lift Promedio"
          value={mining.avgLift}
          decimals={2}
          suffix="x"
          helperText={`Máximo alcanzado: ${mining.bestLift.toFixed(2)}x`}
          accent="green"
        />
        <KpiCard
          label="Tiempo de Cómputo"
          value={mining.executionTimeMs}
          suffix=" ms"
          helperText={`Ejecutado a las ${mining.executedAt}`}
          accent="slate"
        />
      </div>
    </div>
  );
};
