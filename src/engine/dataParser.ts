import * as XLSX from 'xlsx';
import type {
  Basket,
  CategoryStat,
  DataQualityIssue,
  DataQualityReport,
  DatasetSummary,
  ProductStat,
  SectorId,
  TransactionRecord,
} from '../types/basket';

function detectDelimiter(sampleText: string, ext: string): string {
  if (ext === 'tsv') return '\t';
  const lines = sampleText.split(/\r?\n/).filter((l) => l.trim().length > 0).slice(0, 5);
  const joined = lines.join('\n');
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let bestScore = -1;
  for (const delim of candidates) {
    const counts = lines.map((l) => l.split(delim).length - 1);
    const min = Math.min(...counts);
    const sum = counts.reduce((a, b) => a + b, 0);
    if (min > 0 && sum > bestScore) {
      bestScore = sum;
      best = delim;
    }
  }
  if (bestScore <= 0 && joined.includes('\t')) return '\t';
  return best;
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function findColumnKey(headers: string[], patterns: string[]): string | null {
  const normalized = headers.map((h) => ({ raw: h, norm: h.toLowerCase().replace(/[^a-záéíóúñ0-9]/g, '') }));
  for (const pat of patterns) {
    const hit = normalized.find((c) => c.norm.includes(pat));
    if (hit) return hit.raw;
  }
  return null;
}

export async function parseTransactionFile(file: File): Promise<{
  records: TransactionRecord[];
  report: DataQualityReport;
}> {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  let rawRows: Array<Record<string, unknown>> = [];
  let columns: string[] = [];

  if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('El archivo Excel no contiene hojas válidas.');
    }
    const worksheet = workbook.Sheets[firstSheetName];
    rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
    if (rawRows.length > 0) {
      columns = Object.keys(rawRows[0]);
    }
  } else if (ext === 'csv' || ext === 'tsv' || ext === 'txt') {
    const text = await file.text();
    const cleanText = text.replace(/^\uFEFF/, '');
    const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      throw new Error('El archivo debe incluir encabezados y al menos una fila de datos.');
    }
    const delimiter = detectDelimiter(cleanText, ext);
    const headers = splitDelimitedLine(lines[0], delimiter).map((h, i) => h || `Columna_${i + 1}`);
    columns = headers;
    for (let r = 1; r < lines.length; r++) {
      const cells = splitDelimitedLine(lines[r], delimiter);
      const rowObj: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        rowObj[h] = cells[idx] ?? '';
      });
      rawRows.push(rowObj);
    }
  } else {
    throw new Error(`Formato ".${ext}" no soportado. Usa archivos CSV, XLSX, TXT o TSV.`);
  }

  if (rawRows.length === 0 || columns.length === 0) {
    throw new Error('El archivo está vacío o no tiene columnas reconocibles.');
  }

  // Infer column mapping
  const txCol =
    findColumnKey(columns, ['transaction', 'transaccion', 'ticket', 'invoice', 'factura', 'orden', 'order', 'pedido', 'boleta', 'id']) ??
    columns[0];
  const prodCol =
    findColumnKey(columns, ['product', 'producto', 'item', 'articulo', 'sku', 'descripcion', 'description', 'nombre']) ??
    columns[Math.min(1, columns.length - 1)];
  const catCol = findColumnKey(columns, ['category', 'categoria', 'grupo', 'departamento', 'linea', 'familia']);
  const qtyCol = findColumnKey(columns, ['quantity', 'cantidad', 'qty', 'unidades', 'units']);
  const priceCol = findColumnKey(columns, ['price', 'precio', 'valor', 'total', 'monto', 'amount', 'importe', 'revenue']);
  const dateCol = findColumnKey(columns, ['date', 'fecha', 'timestamp', 'hora', 'time']);
  const custCol = findColumnKey(columns, ['customer', 'cliente', 'usuario', 'user', 'comprador']);

  let missingCount = 0;
  let duplicateCount = 0;
  let formatCount = 0;
  const structureValid = txCol !== prodCol || columns.length >= 2;

  const seenPairs = new Set<string>();
  const validRecords: TransactionRecord[] = [];
  const previewRows: Array<Record<string, string | number>> = [];

  rawRows.forEach((row, idx) => {
    if (idx < 8) {
      const preview: Record<string, string | number> = {};
      columns.slice(0, 8).forEach((c) => {
        const val = row[c];
        preview[c] = typeof val === 'number' ? val : String(val ?? '');
      });
      previewRows.push(preview);
    }

    const rawTx = String(row[txCol] ?? '').trim();
    const rawProd = String(row[prodCol] ?? '').trim();

    if (!rawTx || !rawProd) {
      missingCount++;
      return;
    }

    const pairKey = `${rawTx}::${rawProd.toLowerCase()}`;
    if (seenPairs.has(pairKey)) {
      duplicateCount++;
      return;
    }
    seenPairs.add(pairKey);

    let quantity = 1;
    if (qtyCol && String(row[qtyCol] ?? '').trim() !== '') {
      const parsedQty = Number(String(row[qtyCol]).replace(',', '.'));
      if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
        formatCount++;
        quantity = 1;
      } else {
        quantity = Math.round(parsedQty);
      }
    }

    let unitPrice = 15;
    if (priceCol && String(row[priceCol] ?? '').trim() !== '') {
      const cleaned = String(row[priceCol]).replace(/[$€\s]/g, '').replace(',', '.');
      const parsedPrice = Number(cleaned);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        formatCount++;
        unitPrice = 15;
      } else {
        unitPrice = Math.round(parsedPrice * 100) / 100;
      }
    }

    let timestamp = new Date(Date.now() - idx * 360000).toISOString();
    if (dateCol && String(row[dateCol] ?? '').trim() !== '') {
      const dt = new Date(String(row[dateCol]));
      if (!Number.isNaN(dt.getTime())) {
        timestamp = dt.toISOString();
      } else {
        formatCount++;
      }
    }

    const category = catCol && String(row[catCol] ?? '').trim()
      ? String(row[catCol]).trim()
      : 'General';

    const customerId = custCol && String(row[custCol] ?? '').trim()
      ? String(row[custCol]).trim()
      : `CLI-${100 + (idx % 900)}`;

    validRecords.push({
      transactionId: rawTx,
      product: rawProd,
      category,
      quantity,
      unitPrice,
      totalPrice: Math.round(unitPrice * quantity * 100) / 100,
      timestamp,
      customerId,
    });
  });

  const totalRaw = rawRows.length;
  const penalty =
    ((missingCount * 1.2 + duplicateCount * 0.6 + formatCount * 0.5) / Math.max(1, totalRaw)) * 100 +
    (structureValid ? 0 : 25);
  const qualityScore = Math.max(12, Math.min(100, Math.round((100 - penalty) * 10) / 10));

  const issues: DataQualityIssue[] = [
    {
      type: 'missing',
      label: 'Datos faltantes',
      count: missingCount,
      severity: missingCount === 0 ? 'ok' : missingCount > totalRaw * 0.05 ? 'error' : 'warning',
      description:
        missingCount === 0
          ? 'No se detectaron campos críticos vacíos en ID de transacción o producto.'
          : `Se filtraron ${missingCount} filas con ID de transacción o producto faltante.`,
    },
    {
      type: 'duplicate',
      label: 'Registros duplicados',
      count: duplicateCount,
      severity: duplicateCount === 0 ? 'ok' : 'warning',
      description:
        duplicateCount === 0
          ? 'Sin duplicados de producto dentro de una misma transacción.'
          : `Se consolidaron ${duplicateCount} registros repetidos dentro del mismo ticket.`,
    },
    {
      type: 'format',
      label: 'Formato incorrecto',
      count: formatCount,
      severity: formatCount === 0 ? 'ok' : 'warning',
      description:
        formatCount === 0
          ? 'Tipos numéricos de precio, cantidad y fechas validados correctamente.'
          : `Se normalizaron ${formatCount} valores numéricos o de fecha con formato irregular.`,
    },
    {
      type: 'structure',
      label: 'Integridad de la estructura',
      count: structureValid ? 0 : 1,
      severity: structureValid ? 'ok' : 'error',
      description: structureValid
        ? `Columnas clave mapeadas: "${txCol}" (Ticket) y "${prodCol}" (Producto).`
        : 'El archivo requiere al menos dos columnas diferenciadas (Transacción y Producto).',
    },
  ];

  return {
    records: validRecords,
    report: {
      fileName: file.name,
      fileType: ext.toUpperCase(),
      rawRowCount: totalRaw,
      validRowCount: validRecords.length,
      columnCount: columns.length,
      columns,
      qualityScore,
      issues,
      previewRows,
    },
  };
}

export function buildBaskets(records: TransactionRecord[]): Basket[] {
  const map = new Map<
    string,
    {
      items: Set<string>;
      categories: Set<string>;
      totalAmount: number;
      timestamp: string;
      customerId: string;
    }
  >();

  for (const r of records) {
    let entry = map.get(r.transactionId);
    if (!entry) {
      entry = {
        items: new Set<string>(),
        categories: new Set<string>(),
        totalAmount: 0,
        timestamp: r.timestamp,
        customerId: r.customerId,
      };
      map.set(r.transactionId, entry);
    }
    entry.items.add(r.product);
    entry.categories.add(r.category);
    entry.totalAmount += r.totalPrice;
  }

  const baskets: Basket[] = [];
  for (const [transactionId, entry] of map.entries()) {
    baskets.push({
      transactionId,
      items: Array.from(entry.items),
      categories: Array.from(entry.categories),
      totalAmount: Math.round(entry.totalAmount * 100) / 100,
      timestamp: entry.timestamp,
      customerId: entry.customerId,
    });
  }
  return baskets;
}

export function buildDatasetSummary(
  records: TransactionRecord[],
  baskets: Basket[],
  meta: { name: string; source: 'inicial' | 'archivo' | 'sintético'; sector: SectorId | string }
): DatasetSummary {
  const productMap = new Map<
    string,
    { category: string; frequency: number; basketsCount: number; totalRevenue: number }
  >();
  const categoryMap = new Map<string, { count: number; products: Set<string>; revenue: number }>();

  let totalRevenue = 0;

  for (const r of records) {
    totalRevenue += r.totalPrice;
    const p = productMap.get(r.product) ?? {
      category: r.category,
      frequency: 0,
      basketsCount: 0,
      totalRevenue: 0,
    };
    p.frequency += r.quantity;
    p.basketsCount += 1;
    p.totalRevenue += r.totalPrice;
    productMap.set(r.product, p);

    const c = categoryMap.get(r.category) ?? {
      count: 0,
      products: new Set<string>(),
      revenue: 0,
    };
    c.count += r.quantity;
    c.products.add(r.product);
    c.revenue += r.totalPrice;
    categoryMap.set(r.category, c);
  }

  const totalTx = Math.max(1, baskets.length);
  const sortedProductsRaw = Array.from(productMap.entries())
    .map(([product, stat]) => ({
      product,
      category: stat.category,
      frequency: stat.frequency,
      basketsCount: stat.basketsCount,
      support: stat.basketsCount / totalTx,
      totalRevenue: Math.round(stat.totalRevenue * 100) / 100,
      avgPrice: Math.round((stat.totalRevenue / Math.max(1, stat.frequency)) * 100) / 100,
      cumulativePct: 0,
    }))
    .sort((a, b) => b.basketsCount - a.basketsCount);

  const totalBasketHits = sortedProductsRaw.reduce((acc, p) => acc + p.basketsCount, 0) || 1;
  let running = 0;
  const topProducts: ProductStat[] = sortedProductsRaw.map((p) => {
    running += p.basketsCount;
    return {
      ...p,
      cumulativePct: Math.round((running / totalBasketHits) * 1000) / 10,
    };
  });

  const categoryStats: CategoryStat[] = Array.from(categoryMap.entries())
    .map(([category, stat]) => ({
      category,
      count: stat.count,
      uniqueProducts: stat.products.size,
      revenue: Math.round(stat.revenue * 100) / 100,
      sharePct: Math.round((stat.revenue / Math.max(1, totalRevenue)) * 1000) / 10,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Basket size distribution
  const sizeCounts = new Map<string, number>();
  for (const b of baskets) {
    const len = b.items.length;
    const key = len >= 5 ? '5+ ítems' : `${len} ${len === 1 ? 'ítem' : 'ítems'}`;
    sizeCounts.set(key, (sizeCounts.get(key) ?? 0) + 1);
  }
  const sizeOrder = ['1 ítem', '2 ítems', '3 ítems', '4 ítems', '5+ ítems'];
  const basketSizeDistribution = sizeOrder
    .filter((k) => sizeCounts.has(k))
    .map((size) => {
      const count = sizeCounts.get(size) ?? 0;
      return {
        size,
        count,
        pct: Math.round((count / totalTx) * 1000) / 10,
      };
    });

  // Day × Time Slot Matrix
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const slots = ['08-11h', '11-14h', '14-17h', '17-20h', '20-23h'];
  const matrixCounts = new Map<string, number>();
  for (const b of baskets) {
    const d = new Date(b.timestamp);
    const jsDay = Number.isNaN(d.getTime()) ? 0 : d.getUTCDay();
    const dayIdx = jsDay === 0 ? 6 : jsDay - 1;
    const hr = Number.isNaN(d.getTime()) ? 12 : d.getUTCHours();
    const slotIdx = hr < 11 ? 0 : hr < 14 ? 1 : hr < 17 ? 2 : hr < 20 ? 3 : 4;
    const key = `${days[dayIdx]}|${slots[slotIdx]}`;
    matrixCounts.set(key, (matrixCounts.get(key) ?? 0) + 1);
  }

  const hourlyMatrix: Array<{ day: string; slot: string; count: number }> = [];
  for (const day of days) {
    for (const slot of slots) {
      hourlyMatrix.push({
        day,
        slot,
        count: matrixCounts.get(`${day}|${slot}`) ?? 0,
      });
    }
  }

  const totalItemsInBaskets = baskets.reduce((acc, b) => acc + b.items.length, 0);

  return {
    name: meta.name,
    source: meta.source,
    sector: meta.sector,
    totalRecords: records.length,
    totalTransactions: baskets.length,
    uniqueProducts: productMap.size,
    uniqueCategories: categoryMap.size,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    avgBasketSize: Math.round((totalItemsInBaskets / totalTx) * 100) / 100,
    avgTicketValue: Math.round((totalRevenue / totalTx) * 100) / 100,
    lastUpdated: new Date().toLocaleString('es-ES', {
      hour12: false,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    topProducts,
    categoryStats,
    basketSizeDistribution,
    hourlyMatrix,
  };
}
