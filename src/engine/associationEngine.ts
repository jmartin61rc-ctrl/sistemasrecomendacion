import type {
  AssociationRule,
  Basket,
  DatasetSummary,
  DecisionsReport,
  MiningConfig,
  MiningResult,
  OpportunityCategory,
  OpportunityItem,
} from '../types/basket';

interface ItemsetEntry {
  items: string[];
  count: number;
}

function keyOf(items: string[]): string {
  return [...items].sort().join('\u0001');
}

// ============================================================================
// 1. REAL APRIORI IMPLEMENTATION
// ============================================================================
function mineApriori(
  baskets: Basket[],
  minSupportCount: number,
  maxSize: 2 | 3
): Map<string, ItemsetEntry> {
  const frequent = new Map<string, ItemsetEntry>();

  // L1: Frequent 1-itemsets
  const counts1 = new Map<string, number>();
  for (const b of baskets) {
    for (const item of b.items) {
      counts1.set(item, (counts1.get(item) ?? 0) + 1);
    }
  }

  const l1Items: string[] = [];
  for (const [item, count] of counts1.entries()) {
    if (count >= minSupportCount) {
      l1Items.push(item);
      frequent.set(keyOf([item]), { items: [item], count });
    }
  }
  l1Items.sort();

  const l1Set = new Set(l1Items);

  // L2: Count pairs directly from filtered baskets (fast transaction scan)
  const counts2 = new Map<string, number>();
  for (const b of baskets) {
    const filtered = b.items.filter((i) => l1Set.has(i)).sort();
    for (let i = 0; i < filtered.length; i++) {
      for (let j = i + 1; j < filtered.length; j++) {
        const k = `${filtered[i]}\u0001${filtered[j]}`;
        counts2.set(k, (counts2.get(k) ?? 0) + 1);
      }
    }
  }

  const l2Keys = new Set<string>();
  for (const [k, count] of counts2.entries()) {
    if (count >= minSupportCount) {
      l2Keys.add(k);
      frequent.set(k, { items: k.split('\u0001'), count });
    }
  }

  if (maxSize >= 3 && l2Keys.size > 0) {
    // L3 with Apriori pruning: all 2-subsets must be in L2
    const counts3 = new Map<string, number>();
    for (const b of baskets) {
      const filtered = b.items.filter((i) => l1Set.has(i)).sort();
      if (filtered.length < 3) continue;
      for (let i = 0; i < filtered.length; i++) {
        for (let j = i + 1; j < filtered.length; j++) {
          if (!l2Keys.has(`${filtered[i]}\u0001${filtered[j]}`)) continue;
          for (let m = j + 1; m < filtered.length; m++) {
            if (
              l2Keys.has(`${filtered[i]}\u0001${filtered[m]}`) &&
              l2Keys.has(`${filtered[j]}\u0001${filtered[m]}`)
            ) {
              const k3 = `${filtered[i]}\u0001${filtered[j]}\u0001${filtered[m]}`;
              counts3.set(k3, (counts3.get(k3) ?? 0) + 1);
            }
          }
        }
      }
    }
    for (const [k, count] of counts3.entries()) {
      if (count >= minSupportCount) {
        frequent.set(k, { items: k.split('\u0001'), count });
      }
    }
  }

  return frequent;
}

// ============================================================================
// 2. REAL FP-GROWTH IMPLEMENTATION (FP-Tree + Conditional Pattern Bases)
// ============================================================================
interface FPNode {
  item: string | null;
  count: number;
  parent: FPNode | null;
  children: Map<string, FPNode>;
  nextLink: FPNode | null;
}

interface HeaderEntry {
  item: string;
  count: number;
  head: FPNode | null;
  tail: FPNode | null;
}

function buildFPTree(
  transactions: Array<{ items: string[]; count: number }>,
  minSupportCount: number
): { root: FPNode; headers: Map<string, HeaderEntry>; orderedItems: string[] } {
  const freq = new Map<string, number>();
  for (const tx of transactions) {
    for (const item of tx.items) {
      freq.set(item, (freq.get(item) ?? 0) + tx.count);
    }
  }

  const orderedItems = Array.from(freq.entries())
    .filter(([, count]) => count >= minSupportCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([item]) => item);

  const rank = new Map<string, number>();
  orderedItems.forEach((item, idx) => rank.set(item, idx));

  const headers = new Map<string, HeaderEntry>();
  for (const item of orderedItems) {
    headers.set(item, { item, count: freq.get(item) ?? 0, head: null, tail: null });
  }

  const root: FPNode = {
    item: null,
    count: 0,
    parent: null,
    children: new Map(),
    nextLink: null,
  };

  for (const tx of transactions) {
    const filtered = tx.items
      .filter((item) => rank.has(item))
      .sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0));

    let current = root;
    for (const item of filtered) {
      let child = current.children.get(item);
      if (!child) {
        child = {
          item,
          count: tx.count,
          parent: current,
          children: new Map(),
          nextLink: null,
        };
        current.children.set(item, child);
        const h = headers.get(item)!;
        if (!h.head) {
          h.head = child;
          h.tail = child;
        } else {
          h.tail!.nextLink = child;
          h.tail = child;
        }
      } else {
        child.count += tx.count;
      }
      current = child;
    }
  }

  return { root, headers, orderedItems };
}

function mineFPTreeRecursive(
  headers: Map<string, HeaderEntry>,
  orderedItems: string[],
  prefix: string[],
  minSupportCount: number,
  maxSize: number,
  output: Map<string, ItemsetEntry>
): void {
  // Bottom-up traversal of header table
  for (let i = orderedItems.length - 1; i >= 0; i--) {
    const item = orderedItems[i];
    const header = headers.get(item);
    if (!header || header.count < minSupportCount) continue;

    const newPattern = [...prefix, item].sort();
    const k = keyOf(newPattern);
    const existing = output.get(k);
    if (!existing || header.count > existing.count) {
      output.set(k, { items: newPattern, count: header.count });
    }

    if (newPattern.length >= maxSize) continue;

    // Collect conditional pattern base
    const condTransactions: Array<{ items: string[]; count: number }> = [];
    let node = header.head;
    while (node) {
      const pathItems: string[] = [];
      let parent = node.parent;
      while (parent && parent.item !== null) {
        pathItems.push(parent.item);
        parent = parent.parent;
      }
      if (pathItems.length > 0) {
        condTransactions.push({ items: pathItems, count: node.count });
      }
      node = node.nextLink;
    }

    if (condTransactions.length > 0) {
      const subTree = buildFPTree(condTransactions, minSupportCount);
      if (subTree.orderedItems.length > 0) {
        mineFPTreeRecursive(
          subTree.headers,
          subTree.orderedItems,
          newPattern,
          minSupportCount,
          maxSize,
          output
        );
      }
    }
  }
}

function mineFPGrowth(
  baskets: Basket[],
  minSupportCount: number,
  maxSize: 2 | 3
): Map<string, ItemsetEntry> {
  const txList = baskets.map((b) => ({ items: b.items, count: 1 }));
  const { headers, orderedItems } = buildFPTree(txList, minSupportCount);
  const frequent = new Map<string, ItemsetEntry>();
  mineFPTreeRecursive(headers, orderedItems, [], minSupportCount, maxSize, frequent);
  return frequent;
}

// ============================================================================
// 3. RULE GENERATION & METRICS (Support, Confidence, Lift, Conviction, Leverage)
// ============================================================================
export function runAssociationMining(
  baskets: Basket[],
  summary: DatasetSummary,
  config: MiningConfig
): MiningResult {
  const start = performance.now();
  const totalTx = baskets.length;

  if (totalTx === 0) {
    return {
      algorithm: config.algorithm,
      rules: [],
      frequentItemsetsCount: 0,
      executionTimeMs: 0,
      executedAt: new Date().toLocaleTimeString('es-ES', { hour12: false }),
      bestLift: 0,
      bestConfidence: 0,
      avgLift: 0,
      estimatedSalesUpliftPct: 0,
    };
  }

  const minSupportCount = Math.max(2, Math.ceil(config.minSupport * totalTx));

  const frequentMap =
    config.algorithm === 'fpgrowth'
      ? mineFPGrowth(baskets, minSupportCount, config.maxItemsetSize)
      : mineApriori(baskets, minSupportCount, config.maxItemsetSize);

  const productStatsMap = new Map(summary.topProducts.map((p) => [p.product, p]));
  const rules: AssociationRule[] = [];

  for (const entry of frequentMap.values()) {
    if (entry.items.length < 2) continue;
    const itemsetSupport = entry.count / totalTx;

    // Generate all non-empty proper subsets as antecedents
    const items = entry.items;
    const n = items.length;
    const maxMask = (1 << n) - 1;

    for (let mask = 1; mask < maxMask; mask++) {
      const antecedent: string[] = [];
      const consequent: string[] = [];
      for (let bit = 0; bit < n; bit++) {
        if ((mask & (1 << bit)) !== 0) {
          antecedent.push(items[bit]);
        } else {
          consequent.push(items[bit]);
        }
      }

      const antEntry = frequentMap.get(keyOf(antecedent));
      const consEntry = frequentMap.get(keyOf(consequent));
      if (!antEntry || !consEntry) continue;

      const supA = antEntry.count / totalTx;
      const supB = consEntry.count / totalTx;
      const confidence = entry.count / antEntry.count;
      const lift = supB > 0 ? confidence / supB : 0;

      if (confidence < config.minConfidence || lift < config.minLift) continue;

      const conviction = confidence >= 0.9999 ? 99.9 : (1 - supB) / Math.max(0.0001, 1 - confidence);
      const leverage = itemsetSupport - supA * supB;

      // Estimated commercial revenue impact per cycle
      const consequentAvgValue = consequent.reduce(
        (acc, name) => acc + (productStatsMap.get(name)?.avgPrice ?? 12),
        0
      );
      const commercialImpact = Math.round(entry.count * consequentAvgValue * (lift > 1 ? 0.35 * Math.min(lift, 3) : 0.15));
      const rankingScore =
        Math.round((lift * 35 + confidence * 45 + itemsetSupport * 120) * 10) / 10;

      rules.push({
        id: `${antecedent.join('+')}=>${consequent.join('+')}`,
        antecedent,
        consequent,
        antecedentCategories: Array.from(
          new Set(antecedent.map((p) => productStatsMap.get(p)?.category ?? 'General'))
        ),
        consequentCategories: Array.from(
          new Set(consequent.map((p) => productStatsMap.get(p)?.category ?? 'General'))
        ),
        support: Math.round(itemsetSupport * 10000) / 10000,
        confidence: Math.round(confidence * 10000) / 10000,
        lift: Math.round(lift * 100) / 100,
        conviction: Math.round(conviction * 100) / 100,
        leverage: Math.round(leverage * 10000) / 10000,
        coOccurrenceCount: entry.count,
        commercialImpact,
        rankingScore,
      });
    }
  }

  rules.sort((a, b) => b.lift - a.lift || b.confidence - a.confidence);
  const elapsed = Math.max(1, Math.round(performance.now() - start));

  const bestLift = rules.length > 0 ? Math.max(...rules.map((r) => r.lift)) : 0;
  const bestConfidence = rules.length > 0 ? Math.max(...rules.map((r) => r.confidence)) : 0;
  const avgLift =
    rules.length > 0
      ? Math.round((rules.reduce((acc, r) => acc + r.lift, 0) / rules.length) * 100) / 100
      : 0;

  const estimatedSalesUpliftPct =
    rules.length > 0
      ? Math.min(28.5, Math.round((bestLift * 2.8 + bestConfidence * 8.5) * 10) / 10)
      : 0;

  return {
    algorithm: config.algorithm,
    rules,
    frequentItemsetsCount: frequentMap.size,
    executionTimeMs: elapsed,
    executedAt: new Date().toLocaleTimeString('es-ES', { hour12: false }),
    bestLift,
    bestConfidence,
    avgLift,
    estimatedSalesUpliftPct,
  };
}

// ============================================================================
// 4. INTELLIGENT OPPORTUNITY RANKING (Module 7)
// ============================================================================
export function buildIntelligentOpportunities(
  rules: AssociationRule[],
  summary: DatasetSummary
): OpportunityItem[] {
  const productMap = new Map(summary.topProducts.map((p) => [p.product, p]));
  const opportunities: OpportunityItem[] = [];

  const classifyRule = (r: AssociationRule, idx: number): OpportunityCategory => {
    const avgPrice = r.consequent.reduce(
      (acc, name) => acc + (productMap.get(name)?.avgPrice ?? 10),
      0
    );
    if (r.antecedent.length >= 2 || r.consequent.length >= 2 || (r.confidence >= 0.65 && r.lift >= 1.6)) {
      return idx % 2 === 0 ? 'Kits' : 'Venta cruzada';
    }
    if (avgPrice >= 35 || r.commercialImpact >= 800) {
      return 'Mayor rentabilidad';
    }
    if (r.antecedentCategories[0] !== r.consequentCategories[0]) {
      return 'Productos complementarios';
    }
    return 'Venta cruzada';
  };

  rules.slice(0, 36).forEach((r, idx) => {
    const category = classifyRule(r, idx);
    const successProbability = Math.min(
      96,
      Math.round((r.confidence * 0.72 + Math.min(r.lift / 4, 1) * 0.28) * 100)
    );
    const level: OpportunityItem['level'] =
      r.lift >= 2.0 || r.confidence >= 0.7 ? 'Alto' : r.lift >= 1.35 ? 'Medio' : 'Emergente';

    const antText = r.antecedent.join(' + ');
    const consText = r.consequent.join(' + ');

    const actionByCat: Record<OpportunityCategory, string> = {
      'Venta cruzada': `Sugerir "${consText}" en checkout o punto de venta al escanear "${antText}".`,
      Kits: `Crear bundle promocional "${antText} + ${consText}" con 8% de descuento combinado.`,
      'Productos complementarios': `Ubicar "${consText}" en góndola contigua o sección recomendada junto a "${antText}".`,
      'Mayor rentabilidad': `Destacar "${consText}" como upsell premium al comprador de "${antText}" para maximizar margen.`,
    };

    opportunities.push({
      id: `opp-${idx}-${r.id}`,
      category,
      title: `${antText} → ${consText}`,
      antecedent: r.antecedent,
      consequent: r.consequent,
      level,
      potentialImpactValue: r.commercialImpact,
      potentialImpactLabel: `+$${r.commercialImpact.toLocaleString('es-ES')} est.`,
      successProbability,
      lift: r.lift,
      confidence: r.confidence,
      support: r.support,
      recommendedAction: actionByCat[category],
    });
  });

  return opportunities;
}

// ============================================================================
// 5. DETERMINISTIC EXECUTIVE DECISIONS BASELINE (Before/Alongside Gemini)
// ============================================================================
export function buildBaselineDecisionsReport(
  rules: AssociationRule[],
  summary: DatasetSummary
): DecisionsReport {
  const top = rules.slice(0, 10);
  const r0 = top[0];
  const r1 = top[1] ?? top[0];
  const r2 = top[2] ?? top[0];

  const headlineConclusions: string[] = r0
    ? [
        `Los clientes que compran ${r0.antecedent.join(' y ')} tienen una probabilidad de ${(r0.confidence * 100).toFixed(0)}% de adquirir ${r0.consequent.join(' y ')} (Lift ${r0.lift.toFixed(2)}x). Se recomienda crear un kit promocional y ubicar ambos productos en zonas cercanas para incrementar el ticket promedio.`,
        `El vínculo entre ${r1.antecedent.join(' + ')} y ${r1.consequent.join(' + ')} aparece en ${(r1.support * 100).toFixed(2)}% de las canastas con impacto comercial estimado de $${r1.commercialImpact.toLocaleString('es-ES')}. Priorizar su reposición sincronizada evita pérdidas de venta cruzada.`,
        `Con ${summary.totalTransactions.toLocaleString('es-ES')} transacciones analizadas y un tamaño medio de ${summary.avgBasketSize} ítems por ticket, activar recomendaciones en los ${Math.min(5, top.length)} pares con mayor Lift proyecta un incremento de ingresos superior al ${Math.min(24, Math.round(r2.lift * 4.5))}%.`,
      ]
    : [
        'Ajusta los umbrales de soporte o confianza mínima en el módulo de Reglas de Asociación para descubrir patrones accionables.',
      ];

  const strategicRecommendations = Array.from({ length: 10 }, (_, i) => {
    const r = top[i % Math.max(1, top.length)];
    const pair = r ? `${r.antecedent.join(' + ')} → ${r.consequent.join(' + ')}` : 'Portafolio líder';
    const titles = [
      'Arquitectura de paquetes de alto margen',
      'Rediseño de planograma por afinidad',
      'Programa de fidelización basado en anclas',
      'Política de precios dinámicos cruzados',
      'Sincronización de cadena de suministro',
      'Segmentación de clientes multi-categoría',
      'Estrategia de marca propia complementaria',
      'Optimización de surtido por elasticidad',
      'Integración omnicanal de recomendaciones',
      'Gobernanza continua de canasta de mercado',
    ];
    const areas = ['Dirección Comercial', 'Trade Marketing', 'CRM & Lealtad', 'Pricing', 'Supply Chain', 'Analítica', 'Compras', 'Categorías', 'E-commerce', 'Gerencia General'];
    return {
      title: `${titles[i]} (${pair})`,
      detail: r
        ? `Estructurar estrategia sobre "${pair}" aprovechando una confianza de ${(r.confidence * 100).toFixed(1)}% y Lift de ${r.lift.toFixed(2)}x para capturar $${r.commercialImpact.toLocaleString('es-ES')} adicionales.`
        : 'Consolidar métricas de portafolio para impulsar frecuencia de compra.',
      ownerArea: areas[i],
      priority: i < 4 ? 'Crítica' : i < 7 ? 'Alta' : 'Media',
    };
  });

  const tacticalActions = Array.from({ length: 10 }, (_, i) => {
    const r = top[i % Math.max(1, top.length)];
    const ant = r ? r.antecedent.join(' + ') : 'producto ancla';
    const cons = r ? r.consequent.join(' + ') : 'producto complementario';
    const actions = [
      `Lanzar combo semanal "${ant} + ${cons}"`,
      `Colocar exhibidor secundario de ${cons} junto a ${ant}`,
      `Activar popup de cross-sell en carrito digital para ${ant}`,
      `Entregar cupón 10% en ${cons} al comprar ${ant}`,
      `Incluir ${cons} en guión de venta sugerida en caja`,
      `Enviar campaña email a compradores recientes de ${ant}`,
      `Destacar etiqueta "Frecuentemente comprado junto" en ficha de ${ant}`,
      `Crear cabecera promocional de fin de semana para ${ant}`,
      `Agrupar SKU de ${ant} y ${cons} en catálogo digital`,
      `Medir tasa de conversión A/B del bundle durante 14 días`,
    ];
    return {
      title: actions[i],
      detail: r
        ? `Acción inmediata respaldada por ${r.coOccurrenceCount} co-ocurrencias reales y probabilidad de éxito de ${(r.confidence * 100).toFixed(1)}%.`
        : 'Implementar prueba piloto en tienda principal.',
      ownerArea: i % 2 === 0 ? 'Ventas & Tienda' : 'Marketing Digital',
      priority: i < 3 ? 'Crítica' : i < 7 ? 'Alta' : 'Media',
    };
  });

  const businessAlerts = Array.from({ length: 10 }, (_, i) => {
    const p = summary.topProducts[i % Math.max(1, summary.topProducts.length)];
    const r = top[i % Math.max(1, top.length)];
    const alerts = [
      `Riesgo de quiebre en cascada: ${p?.product ?? 'Producto líder'}`,
      `Alta dependencia de categoría ${summary.categoryStats[0]?.category ?? 'Principal'}`,
      `Canastas de 1 solo ítem representan oportunidad sin capturar`,
      `Stock de seguridad insuficiente en ${r?.consequent[0] ?? 'complemento'}`,
      `Desconexión entre productos con Lift > ${r?.lift.toFixed(1) ?? '1.5'}x`,
      `Variabilidad horaria concentrada en franjas pico`,
      `Sensibilidad de margen en promociones sin bundle`,
      `Baja rotación cruzada en categorías secundarias`,
      `Riesgo de sobreinventario en ítems de bajo soporte`,
      `Necesidad de recalibrar umbrales ante estacionalidad`,
    ];
    return {
      title: alerts[i],
      detail: p
        ? `"${p.product}" participa en ${(p.support * 100).toFixed(1)}% de las transacciones (${p.basketsCount} tickets). Un desabastecimiento afecta directamente sus reglas asociadas.`
        : 'Monitorear niveles de inventario y rotación semanal.',
      ownerArea: i % 2 === 0 ? 'Inventarios' : 'Operaciones',
      priority: i < 3 ? 'Crítica' : i < 6 ? 'Alta' : 'Media',
    };
  });

  return {
    headlineConclusions,
    strategicRecommendations,
    tacticalActions,
    businessAlerts,
    generatedAt: new Date().toLocaleTimeString('es-ES', { hour12: false }),
    source: 'analítico',
  };
}
