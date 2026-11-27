import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import PptxGenJS from 'pptxgenjs';
import type {
  AssociationRule,
  DatasetSummary,
  DecisionsReport,
  MiningResult,
  OpportunityItem,
} from '../types/basket';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToCSV(rules: AssociationRule[], datasetName: string): void {
  const headers = [
    'Ranking',
    'Antecedente',
    'Consecuente',
    'Soporte (%)',
    'Confianza (%)',
    'Lift',
    'Conviction',
    'Leverage',
    'Co-ocurrencias',
    'Impacto Comercial ($)',
  ];

  const rows = rules.map((r, idx) => [
    idx + 1,
    `"${r.antecedent.join(' + ').replace(/"/g, '""')}"`,
    `"${r.consequent.join(' + ').replace(/"/g, '""')}"`,
    (r.support * 100).toFixed(2),
    (r.confidence * 100).toFixed(2),
    r.lift.toFixed(2),
    r.conviction.toFixed(2),
    r.leverage.toFixed(4),
    r.coOccurrenceCount,
    r.commercialImpact,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const slug = datasetName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(blob, `smart-basket-reglas-${slug}.csv`);
}

export function exportToExcel(params: {
  summary: DatasetSummary;
  mining: MiningResult;
  opportunities: OpportunityItem[];
  decisions: DecisionsReport;
}): void {
  const { summary, mining, opportunities, decisions } = params;
  const wb = XLSX.utils.book_new();

  // Sheet 1: Resumen Ejecutivo
  const summaryRows = [
    { Indicador: 'Proyecto', Valor: 'Smart Basket AI' },
    { Indicador: 'Dataset', Valor: summary.name },
    { Indicador: 'Sector', Valor: summary.sector },
    { Indicador: 'Algoritmo Ejecutado', Valor: mining.algorithm === 'fpgrowth' ? 'FP-Growth' : 'Apriori' },
    { Indicador: 'Total Registros', Valor: summary.totalRecords },
    { Indicador: 'Total Transacciones', Valor: summary.totalTransactions },
    { Indicador: 'Productos Únicos', Valor: summary.uniqueProducts },
    { Indicador: 'Ingresos Totales ($)', Valor: summary.totalRevenue },
    { Indicador: 'Reglas Encontradas', Valor: mining.rules.length },
    { Indicador: 'Mejor Lift', Valor: mining.bestLift },
    { Indicador: 'Mejor Confianza (%)', Valor: Number((mining.bestConfidence * 100).toFixed(1)) },
    { Indicador: 'Potencial Incremento Ventas (%)', Valor: mining.estimatedSalesUpliftPct },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Resumen Ejecutivo');

  // Sheet 2: Reglas de Asociación
  const ruleRows = mining.rules.map((r, idx) => ({
    Ranking: idx + 1,
    Antecedente: r.antecedent.join(' + '),
    Consecuente: r.consequent.join(' + '),
    'Soporte (%)': Number((r.support * 100).toFixed(2)),
    'Confianza (%)': Number((r.confidence * 100).toFixed(2)),
    Lift: r.lift,
    Conviction: r.conviction,
    Leverage: r.leverage,
    'Co-ocurrencias': r.coOccurrenceCount,
    'Impacto Comercial ($)': r.commercialImpact,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ruleRows), 'Reglas de Asociación');

  // Sheet 3: Ranking Inteligente
  const oppRows = opportunities.map((o, idx) => ({
    '#': idx + 1,
    Categoría: o.category,
    Oportunidad: o.title,
    Nivel: o.level,
    'Impacto Potencial ($)': o.potentialImpactValue,
    'Probabilidad Éxito (%)': o.successProbability,
    Lift: o.lift,
    'Acción Recomendada': o.recommendedAction,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(oppRows), 'Ranking Oportunidades');

  // Sheet 4: Decisiones Directivas
  const decisionRows = [
    ...decisions.strategicRecommendations.map((d, i) => ({
      Tipo: 'Estratégica',
      '#': i + 1,
      Título: d.title,
      Detalle: d.detail,
      Área: d.ownerArea,
      Prioridad: d.priority,
    })),
    ...decisions.tacticalActions.map((d, i) => ({
      Tipo: 'Táctica',
      '#': i + 1,
      Título: d.title,
      Detalle: d.detail,
      Área: d.ownerArea,
      Prioridad: d.priority,
    })),
    ...decisions.businessAlerts.map((d, i) => ({
      Tipo: 'Alerta',
      '#': i + 1,
      Título: d.title,
      Detalle: d.detail,
      Área: d.ownerArea,
      Prioridad: d.priority,
    })),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(decisionRows), 'Plan de Decisiones');

  const slug = summary.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  XLSX.writeFile(wb, `smart-basket-reporte-${slug}.xlsx`);
}

export function exportToExecutivePDF(params: {
  summary: DatasetSummary;
  mining: MiningResult;
  opportunities: OpportunityItem[];
  decisions: DecisionsReport;
}): void {
  const { summary, mining, opportunities, decisions } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Cover Header Band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Smart Basket AI — Reporte Ejecutivo', 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Sector: ${summary.sector}  |  Dataset: ${summary.name}  |  Algoritmo: ${mining.algorithm === 'fpgrowth' ? 'FP-Growth' : 'Apriori'}`,
    14,
    24
  );

  // KPI Summary Grid
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('1. Indicadores Clave del Análisis', 14, 44);

  autoTable(doc, {
    startY: 48,
    head: [['Transacciones', 'Productos Únicos', 'Reglas Detectadas', 'Mejor Lift', 'Mejor Confianza', 'Potencial Ventas']],
    body: [
      [
        summary.totalTransactions.toLocaleString('es-ES'),
        summary.uniqueProducts.toString(),
        mining.rules.length.toString(),
        `${mining.bestLift.toFixed(2)}x`,
        `${(mining.bestConfidence * 100).toFixed(1)}%`,
        `+${mining.estimatedSalesUpliftPct.toFixed(1)}%`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], fontSize: 8.5 },
    bodyStyles: { fontSize: 9.5, halign: 'center' },
  });

  // Top Rules Table
  const afterKpiY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 70;
  doc.setFontSize(12);
  doc.text('2. Top 12 Reglas de Asociación Descubiertas', 14, afterKpiY + 10);

  autoTable(doc, {
    startY: afterKpiY + 14,
    head: [['#', 'Antecedente', 'Consecuente', 'Soporte', 'Confianza', 'Lift', 'Impacto Est.']],
    body: mining.rules.slice(0, 12).map((r, i) => [
      String(i + 1),
      r.antecedent.join(' + '),
      r.consequent.join(' + '),
      `${(r.support * 100).toFixed(2)}%`,
      `${(r.confidence * 100).toFixed(1)}%`,
      `${r.lift.toFixed(2)}x`,
      `$${r.commercialImpact.toLocaleString('es-ES')}`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [124, 58, 237], fontSize: 8 },
    bodyStyles: { fontSize: 8 },
  });

  // Page 2: Conclusions & Strategic Decisions
  doc.addPage();
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 20, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text('Smart Basket AI — Conclusiones y Plan de Acción Directivo', 14, 13);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text('3. Conclusiones Automáticas para Directivos', 14, 30);

  let yPos = 37;
  doc.setFontSize(9);
  decisions.headlineConclusions.slice(0, 3).forEach((line, idx) => {
    const wrapped = doc.splitTextToSize(`${idx + 1}. ${line}`, 182);
    doc.text(wrapped, 14, yPos);
    yPos += wrapped.length * 4.5 + 3;
  });

  doc.setFontSize(11);
  doc.text('4. Top Oportunidades Comerciales', 14, yPos + 4);

  autoTable(doc, {
    startY: yPos + 8,
    head: [['Categoría', 'Oportunidad', 'Nivel', 'Prob. Éxito', 'Impacto']],
    body: opportunities.slice(0, 8).map((o) => [
      o.category,
      o.title,
      o.level,
      `${o.successProbability}%`,
      o.potentialImpactLabel,
    ]),
    theme: 'grid',
    headStyles: { fillColor: [5, 150, 105], fontSize: 8 },
    bodyStyles: { fontSize: 8 },
  });

  const slug = summary.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`smart-basket-ejecutivo-${slug}.pdf`);
}

export async function exportToPowerPoint(params: {
  summary: DatasetSummary;
  mining: MiningResult;
  opportunities: OpportunityItem[];
  decisions: DecisionsReport;
}): Promise<void> {
  const { summary, mining, opportunities, decisions } = params;
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Smart Basket AI';
  pptx.title = `Smart Basket AI - ${summary.name}`;

  // Slide 1: Cover
  const slide1 = pptx.addSlide();
  slide1.background = { color: '0F172A' };
  slide1.addText('SMART BASKET AI', {
    x: 0.8,
    y: 1.4,
    w: 8.5,
    h: 0.5,
    fontSize: 14,
    bold: true,
    color: '60A5FA',
  });
  slide1.addText('Informe Ejecutivo de Patrones de Compra y Recomendaciones Comerciales', {
    x: 0.8,
    y: 2.0,
    w: 8.4,
    h: 1.4,
    fontSize: 28,
    bold: true,
    color: 'FFFFFF',
  });
  slide1.addText(
    `Sector: ${summary.sector}  |  Dataset: ${summary.name}  |  Transacciones: ${summary.totalTransactions.toLocaleString('es-ES')}`,
    {
      x: 0.8,
      y: 3.7,
      w: 8.4,
      h: 0.5,
      fontSize: 13,
      color: '94A3B8',
    }
  );

  // Slide 2: KPIs & Conclusions
  const slide2 = pptx.addSlide();
  slide2.background = { color: 'F8FAFC' };
  slide2.addText('Indicadores Clave y Hallazgos Directivos', {
    x: 0.6,
    y: 0.4,
    w: 8.8,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: '0F172A',
  });

  const kpis = [
    { label: 'Transacciones', value: summary.totalTransactions.toLocaleString('es-ES'), color: '2563EB' },
    { label: 'Reglas Activas', value: String(mining.rules.length), color: '7C3AED' },
    { label: 'Mejor Lift', value: `${mining.bestLift.toFixed(2)}x`, color: '059669' },
    { label: 'Potencial Ventas', value: `+${mining.estimatedSalesUpliftPct.toFixed(1)}%`, color: '0F172A' },
  ];

  kpis.forEach((k, idx) => {
    const x = 0.6 + idx * 2.25;
    slide2.addShape(pptx.ShapeType.rect, {
      x,
      y: 1.1,
      w: 2.1,
      h: 1.1,
      fill: { color: 'FFFFFF' },
      line: { color: 'E2E8F0', width: 1 },
    });
    slide2.addText(k.label, { x: x + 0.12, y: 1.22, w: 1.85, h: 0.3, fontSize: 10, color: '64748B' });
    slide2.addText(k.value, { x: x + 0.12, y: 1.55, w: 1.85, h: 0.45, fontSize: 20, bold: true, color: k.color });
  });

  slide2.addText('Conclusiones Ejecutivas', {
    x: 0.6,
    y: 2.5,
    w: 8.8,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: '0F172A',
  });
  decisions.headlineConclusions.slice(0, 3).forEach((c, idx) => {
    slide2.addText(`${idx + 1}. ${c}`, {
      x: 0.6,
      y: 2.95 + idx * 0.72,
      w: 8.8,
      h: 0.65,
      fontSize: 11,
      color: '334155',
    });
  });

  // Slide 3: Top Rules Table
  const slide3 = pptx.addSlide();
  slide3.background = { color: 'F8FAFC' };
  slide3.addText('Top Reglas de Asociación (Apriori / FP-Growth)', {
    x: 0.6,
    y: 0.4,
    w: 8.8,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: '0F172A',
  });

  const tableRows: Array<Array<{ text: string; options?: Record<string, unknown> }>> = [
    [
      { text: 'Antecedente', options: { bold: true, color: 'FFFFFF', fill: '1E293B' } },
      { text: 'Consecuente', options: { bold: true, color: 'FFFFFF', fill: '1E293B' } },
      { text: 'Soporte', options: { bold: true, color: 'FFFFFF', fill: '1E293B' } },
      { text: 'Confianza', options: { bold: true, color: 'FFFFFF', fill: '1E293B' } },
      { text: 'Lift', options: { bold: true, color: 'FFFFFF', fill: '1E293B' } },
    ],
    ...mining.rules.slice(0, 8).map((r) => [
      { text: r.antecedent.join(' + ') },
      { text: r.consequent.join(' + ') },
      { text: `${(r.support * 100).toFixed(2)}%` },
      { text: `${(r.confidence * 100).toFixed(1)}%` },
      { text: `${r.lift.toFixed(2)}x` },
    ]),
  ];

  slide3.addTable(tableRows, {
    x: 0.6,
    y: 1.05,
    w: 8.8,
    fontSize: 10,
    border: { pt: 0.5, color: 'CBD5E1' },
  });

  // Slide 4: Strategic Opportunities & Action Plan
  const slide4 = pptx.addSlide();
  slide4.background = { color: 'F8FAFC' };
  slide4.addText('Plan Prioritario de Oportunidades y Acciones', {
    x: 0.6,
    y: 0.4,
    w: 8.8,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: '0F172A',
  });

  opportunities.slice(0, 5).forEach((opp, idx) => {
    slide4.addText(
      `• [${opp.category}] ${opp.title} — Probabilidad ${opp.successProbability}% | ${opp.potentialImpactLabel}\n  ${opp.recommendedAction}`,
      {
        x: 0.6,
        y: 1.1 + idx * 0.82,
        w: 8.8,
        h: 0.75,
        fontSize: 10.5,
        color: '1E293B',
      }
    );
  });

  const slug = summary.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  await pptx.writeFile({ fileName: `smart-basket-presentacion-${slug}.pptx` });
}
