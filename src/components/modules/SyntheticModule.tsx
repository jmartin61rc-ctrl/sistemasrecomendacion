import React, { useState } from 'react';
import { Check, Database, Play } from 'lucide-react';
import { generateSyntheticTransactions } from '../../engine/syntheticGenerator';
import type { SectorId, TransactionRecord } from '../../types/basket';

const SECTORS: Array<{ id: SectorId; desc: string }> = [
  { id: 'Supermercado', desc: 'Abarrotes, frescos, desayuno y bebidas' },
  { id: 'Retail', desc: 'Hogar, decoración, cocina y papelería' },
  { id: 'Farmacia', desc: 'Suplementos, dermocosmética y OTC' },
  { id: 'Tecnología', desc: 'Laptops, móviles, periféricos y audio' },
  { id: 'Ferretería', desc: 'Herramientas, pinturas y seguridad' },
  { id: 'Moda', desc: 'Denim, calzado, sastrería y accesorios' },
  { id: 'E-commerce', desc: 'Home office, creator gear y gadgets' },
  { id: 'Restaurantes', desc: 'Platos fuertes, bebidas y postres' },
  { id: 'Telecomunicaciones', desc: 'Planes fibra/5G, equipos y cloud' },
  { id: 'Sector personalizado', desc: 'Define tu propia lista de productos' },
];

const VOLUMES = [1000, 5000, 10000, 50000] as const;

interface SyntheticModuleProps {
  currentSector: SectorId | string;
  onGenerateDataset: (params: {
    records: TransactionRecord[];
    name: string;
    sector: SectorId;
  }) => void;
}

export const SyntheticModule: React.FC<SyntheticModuleProps> = ({
  currentSector,
  onGenerateDataset,
}) => {
  const [selectedSector, setSelectedSector] = useState<SectorId>(
    SECTORS.some((s) => s.id === currentSector) ? (currentSector as SectorId) : 'Supermercado'
  );
  const [recordCount, setRecordCount] = useState<number>(5000);
  const [customProducts, setCustomProducts] = useState<string>(
    'Suscripción Anual, Consultoría Inicial, Módulo Reportes, Soporte Prioritario, Capacitación Equipo, Integración API'
  );
  const [generating, setGenerating] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const records = generateSyntheticTransactions({
        sector: selectedSector,
        recordCount,
        customProducts,
        seed: Date.now(),
      });
      onGenerateDataset({
        records,
        name: `Sintético ${selectedSector} (${recordCount.toLocaleString('es-ES')})`,
        sector: selectedSector,
      });
      setGenerating(false);
    }, 60);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Generador Inteligente de Datos Sintéticos
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Simula historiales transaccionales realistas con productos, categorías, clientes, fechas y patrones de co-compra calibrados para probar reglas de asociación.
        </p>
      </div>

      {/* Step 1: Sector Selector */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          1. Selecciona el Sector Comercial
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SECTORS.map((s) => {
            const active = selectedSector === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSector(s.id)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {s.id}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />}
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {s.desc}
                </p>
              </button>
            );
          })}
        </div>

        {selectedSector === 'Sector personalizado' && (
          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <label
              htmlFor="custom-products-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Catálogo personalizado (separa los productos por comas)
            </label>
            <textarea
              id="custom-products-input"
              rows={3}
              value={customProducts}
              onChange={(e) => setCustomProducts(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              placeholder="Ej: Seguro Auto, Asistencia Vial, Revisión Técnica, Polarizado, Lavado Premium..."
            />
          </div>
        )}
      </section>

      {/* Step 2: Volume Selector & Launch */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              2. Volumen de Registros Transaccionales
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {VOLUMES.map((vol) => {
                const active = recordCount === vol;
                return (
                  <button
                    key={vol}
                    type="button"
                    onClick={() => setRecordCount(vol)}
                    className={`rounded-lg border px-4 py-2 font-mono text-xs font-semibold transition-colors tabular-nums ${
                      active
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {vol.toLocaleString('es-ES')} registros
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Incluye generación automática de IDs de transacción, clientes, categorías, precios unitarios, fechas y afinidades de compra realistas.
            </p>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {generating ? <Database className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            <span>
              {generating
                ? 'Generando dataset…'
                : `Generar ${recordCount.toLocaleString('es-ES')} Registros y Analizar`}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};
