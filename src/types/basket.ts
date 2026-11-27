export type ModuleId =
  | 'home'
  | 'upload'
  | 'synthetic'
  | 'explore'
  | 'mining'
  | 'rules'
  | 'ranking'
  | 'ai-consultant'
  | 'decisions'
  | 'dashboard'
  | 'export'
  | 'explainability';

export type SectorId =
  | 'Supermercado'
  | 'Retail'
  | 'Farmacia'
  | 'Tecnología'
  | 'Ferretería'
  | 'Moda'
  | 'E-commerce'
  | 'Restaurantes'
  | 'Telecomunicaciones'
  | 'Sector personalizado';

export type AlgorithmType = 'apriori' | 'fpgrowth';

export type ExpertRole =
  | 'Equipo Multidisciplinario'
  | 'Experto en Marketing'
  | 'Experto en Retail'
  | 'Experto en Inventarios'
  | 'Experto en Innovación'
  | 'Experto en Ventas';

export interface TransactionRecord {
  transactionId: string;
  product: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  timestamp: string;
  customerId: string;
}

export interface Basket {
  transactionId: string;
  items: string[];
  categories: string[];
  totalAmount: number;
  timestamp: string;
  customerId: string;
}

export interface ProductStat {
  product: string;
  category: string;
  frequency: number;
  basketsCount: number;
  support: number;
  totalRevenue: number;
  avgPrice: number;
  cumulativePct: number;
}

export interface CategoryStat {
  category: string;
  count: number;
  uniqueProducts: number;
  revenue: number;
  sharePct: number;
}

export interface DatasetSummary {
  name: string;
  source: 'inicial' | 'archivo' | 'sintético';
  sector: SectorId | string;
  totalRecords: number;
  totalTransactions: number;
  uniqueProducts: number;
  uniqueCategories: number;
  totalRevenue: number;
  avgBasketSize: number;
  avgTicketValue: number;
  lastUpdated: string;
  topProducts: ProductStat[];
  categoryStats: CategoryStat[];
  basketSizeDistribution: Array<{ size: string; count: number; pct: number }>;
  hourlyMatrix: Array<{ day: string; slot: string; count: number }>;
}

export interface DataQualityIssue {
  type: 'missing' | 'duplicate' | 'format' | 'structure';
  label: string;
  count: number;
  severity: 'ok' | 'warning' | 'error';
  description: string;
}

export interface DataQualityReport {
  fileName: string;
  fileType: string;
  rawRowCount: number;
  validRowCount: number;
  columnCount: number;
  columns: string[];
  qualityScore: number;
  issues: DataQualityIssue[];
  previewRows: Array<Record<string, string | number>>;
}

export interface MiningConfig {
  algorithm: AlgorithmType;
  minSupport: number;
  minConfidence: number;
  minLift: number;
  maxItemsetSize: 2 | 3;
}

export interface AssociationRule {
  id: string;
  antecedent: string[];
  consequent: string[];
  antecedentCategories: string[];
  consequentCategories: string[];
  support: number;
  confidence: number;
  lift: number;
  conviction: number;
  leverage: number;
  coOccurrenceCount: number;
  commercialImpact: number;
  rankingScore: number;
}

export interface MiningResult {
  algorithm: AlgorithmType;
  rules: AssociationRule[];
  frequentItemsetsCount: number;
  executionTimeMs: number;
  executedAt: string;
  bestLift: number;
  bestConfidence: number;
  avgLift: number;
  estimatedSalesUpliftPct: number;
}

export type OpportunityCategory =
  | 'Venta cruzada'
  | 'Kits'
  | 'Productos complementarios'
  | 'Mayor rentabilidad';

export interface OpportunityItem {
  id: string;
  category: OpportunityCategory;
  title: string;
  antecedent: string[];
  consequent: string[];
  level: 'Alto' | 'Medio' | 'Emergente';
  potentialImpactValue: number;
  potentialImpactLabel: string;
  successProbability: number;
  lift: number;
  confidence: number;
  support: number;
  recommendedAction: string;
}

export interface AIConsultantResult {
  executiveDiagnosis: string;
  salesRecommendations: Array<{
    title: string;
    action: string;
    productsInvolved: string[];
    expectedUplift: string;
  }>;
  merchandisingRecommendations: Array<{
    title: string;
    placementStrategy: string;
    productsInvolved: string[];
    rationale: string;
  }>;
  inventoryRecommendations: Array<{
    title: string;
    stockPolicy: string;
    productsInvolved: string[];
    riskMitigation: string;
  }>;
  innovationRecommendations: Array<{
    title: string;
    conceptDescription: string;
    targetSegment: string;
    estimatedImpact: string;
  }>;
  generatedAt: string;
  expertRole: ExpertRole;
}

export interface DecisionEntry {
  title: string;
  detail: string;
  ownerArea: string;
  priority: string;
}

export interface DecisionsReport {
  headlineConclusions: string[];
  strategicRecommendations: DecisionEntry[];
  tacticalActions: DecisionEntry[];
  businessAlerts: DecisionEntry[];
  generatedAt: string;
  source: 'gemini' | 'analítico';
}
