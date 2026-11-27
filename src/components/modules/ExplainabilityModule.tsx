import React, { useState } from 'react';
import type { AssociationRule } from '../../types/basket';

interface ExplainabilityModuleProps {
  topRule: AssociationRule | undefined;
}

export const ExplainabilityModule: React.FC<ExplainabilityModuleProps> = ({ topRule }) => {
  const [simSupport, setSimSupport] = useState(topRule ? Math.round(topRule.support * 100) : 12);
  const [simConfidence, setSimConfidence] = useState(
    topRule ? Math.round(topRule.confidence * 100) : 78
  );
  const [simLift, setSimLift] = useState(topRule ? topRule.lift : 2.3);

  const verdict =
    simLift >= 1.8 && simConfidence >= 60
      ? 'Acción prioritaria: Ideal para crear un kit promocional, exhibición conjunta y venta sugerida en caja.'
      : simLift > 1.1
        ? 'Oportunidad moderada: Útil para recomendaciones digitales ("También podría interesarte") o cupones segmentados.'
        : 'Relación débil o aleatoria: No invertir presupuesto promocional en esta pareja todavía.';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          ¿Cómo interpretar estos resultados?
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Guía práctica sin tecnicismos matemáticos para que equipos de mercadeo, ventas e inventarios conviertan reglas en ingresos.
        </p>
      </div>

      {/* Core 3 Concepts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">01. Concepto Clave</div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
            ¿Qué es Soporte?
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Mide <strong>qué tan frecuente</strong> es un producto o pareja en el total de todas las facturas de tu negocio.
          </p>
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <strong>Ejemplo sencillo:</strong> Un soporte de <strong>15%</strong> para Café + Galletas significa que 15 de cada 100 clientes que entran a comprar llevan ambos productos juntos.
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-violet-600 dark:text-violet-400">02. Concepto Clave</div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
            ¿Qué es Confianza?
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Indica la <strong>probabilidad de que ocurra la segunda compra</strong> cuando el cliente ya eligió el primer producto.
          </p>
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <strong>Ejemplo sencillo:</strong> Confianza de <strong>78%</strong> en Café → Galletas significa que casi 8 de cada 10 personas que ponen Café en su carrito también agregan Galletas.
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">03. Concepto Clave</div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
            ¿Qué es Lift?
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Responde si la combinación es una <strong>conexión real o pura casualidad</strong> porque ambos productos se venden mucho por separado.
          </p>
          <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <div><strong className="text-emerald-600 dark:text-emerald-400">Lift &gt; 1.0:</strong> Se impulsan mutuamente (relación real).</div>
            <div><strong>Lift = 1.0:</strong> Independientes (coincidencia normal).</div>
            <div><strong className="text-amber-600 dark:text-amber-400">Lift &lt; 1.0:</strong> Son sustitutos (compiten entre sí).</div>
          </div>
        </article>
      </div>

      {/* Live Example from Current Dataset */}
      {topRule && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Lectura Real de tu Mejor Regla Actual
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            En tus datos actuales, <strong>{topRule.antecedent.join(' + ')} → {topRule.consequent.join(' + ')}</strong> tiene un{' '}
            <strong className="tabular-nums">Soporte de {(topRule.support * 100).toFixed(2)}%</strong> (aparece en {topRule.coOccurrenceCount} tickets), una{' '}
            <strong className="tabular-nums">Confianza de {(topRule.confidence * 100).toFixed(1)}%</strong> y un{' '}
            <strong className="tabular-nums">Lift de {topRule.lift.toFixed(2)}x</strong>. Eso significa que comprar el primer producto multiplica por{' '}
            <strong>{topRule.lift.toFixed(2)} veces</strong> la probabilidad de llevar el segundo.
          </p>
        </section>
      )}

      {/* How to Make Decisions Matrix + Interactive Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Cómo Tomar Decisiones Paso a Paso
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            {[
              {
                step: '1. Crea Combos y Kits (Confianza alta + Lift > 1.5)',
                body: 'Cuando la confianza supera el 65%, el cliente ya quiere ambos artículos. Ofrece un kit con pequeño descuento o empaque conjunto para asegurar el ticket completo.',
              },
              {
                step: '2. Reorganiza Góndolas o Páginas Web (Soporte alto + Lift > 1.3)',
                body: 'Ubica los productos asociados a pocos pasos de distancia en tienda física o en la sección "Completa tu compra" del e-commerce.',
              },
              {
                step: '3. Protege Inventarios Ancla (Soporte alto)',
                body: 'Si el producto antecedente se agota, perderás también las ventas del producto consecuente. Configura alertas de reposición conjunta.',
              },
              {
                step: '4. Impulsa Márgenes (Producto consecuente rentable)',
                body: 'Si un producto de consumo básico (bajo margen) atrae un producto premium (alto margen), usa el básico como gancho promocional.',
              },
            ].map((row) => (
              <div key={row.step} className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">{row.step}</div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{row.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Simulador de Interpretación Comercial
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Mueve los controles para ver qué decisión comercial corresponde a distintos valores.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Soporte (%)</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">{simSupport}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={40}
                value={simSupport}
                onChange={(e) => setSimSupport(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Confianza (%)</span>
                <span className="font-mono font-bold text-violet-600 dark:text-violet-400 tabular-nums">{simConfidence}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={95}
                value={simConfidence}
                onChange={(e) => setSimConfidence(Number(e.target.value))}
                className="mt-1 w-full accent-violet-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Lift (x)</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{simLift.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={4.5}
                step={0.1}
                value={simLift}
                onChange={(e) => setSimLift(Number(e.target.value))}
                className="mt-1 w-full accent-emerald-600"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              <div className="font-semibold text-blue-600 dark:text-blue-400">Recomendación sugerida:</div>
              <p className="mt-1">{verdict}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
