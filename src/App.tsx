import { useEffect, useMemo, useState } from 'react';
import { LayoutShell } from './components/LayoutShell';
import { AIConsultantModule } from './components/modules/AIConsultantModule';
import { DashboardModule } from './components/modules/DashboardModule';
import { DecisionsModule } from './components/modules/DecisionsModule';
import { ExplainabilityModule } from './components/modules/ExplainabilityModule';
import { ExploreModule } from './components/modules/ExploreModule';
import { ExportModule } from './components/modules/ExportModule';
import { HomeModule } from './components/modules/HomeModule';
import { MiningModule } from './components/modules/MiningModule';
import { RankingModule } from './components/modules/RankingModule';
import { RulesModule } from './components/modules/RulesModule';
import { SyntheticModule } from './components/modules/SyntheticModule';
import { UploadModule } from './components/modules/UploadModule';
import {
  buildBaselineDecisionsReport,
  buildIntelligentOpportunities,
  runAssociationMining,
} from './engine/associationEngine';
import { buildBaskets, buildDatasetSummary } from './engine/dataParser';
import { generateSyntheticTransactions } from './engine/syntheticGenerator';
import type {
  AIConsultantResult,
  DataQualityReport,
  DecisionsReport,
  MiningConfig,
  ModuleId,
  SectorId,
  TransactionRecord,
} from './types/basket';

interface DatasetState {
  records: TransactionRecord[];
  name: string;
  source: 'inicial' | 'archivo' | 'sintético';
  sector: SectorId | string;
}

const DEFAULT_MINING_CONFIG: MiningConfig = {
  algorithm: 'fpgrowth',
  minSupport: 0.03,
  minConfidence: 0.4,
  minLift: 1.1,
  maxItemsetSize: 3,
};

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('smart-basket-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('smart-basket-theme', theme);
  }, [theme]);

  const [activeModule, setActiveModule] = useState<ModuleId>('home');

  const [dataset, setDataset] = useState<DatasetState>(() => ({
    records: generateSyntheticTransactions({
      sector: 'Supermercado',
      recordCount: 1800,
      seed: 20261125,
    }),
    name: 'Supermercado Demo (1.800 registros)',
    source: 'inicial',
    sector: 'Supermercado',
  }));

  const [lastUploadReport, setLastUploadReport] = useState<DataQualityReport | null>(null);
  const [miningConfig, setMiningConfig] = useState<MiningConfig>(DEFAULT_MINING_CONFIG);
  const [runVersion, setRunVersion] = useState(0);

  const baskets = useMemo(() => buildBaskets(dataset.records), [dataset.records]);

  const summary = useMemo(
    () =>
      buildDatasetSummary(dataset.records, baskets, {
        name: dataset.name,
        source: dataset.source,
        sector: dataset.sector,
      }),
    [dataset, baskets]
  );

  const mining = useMemo(() => {
    void runVersion;
    return runAssociationMining(baskets, summary, miningConfig);
  }, [baskets, summary, miningConfig, runVersion]);

  const opportunities = useMemo(
    () => buildIntelligentOpportunities(mining.rules, summary),
    [mining.rules, summary]
  );

  const [aiResult, setAiResult] = useState<AIConsultantResult | null>(null);
  const [customDecisions, setCustomDecisions] = useState<DecisionsReport | null>(null);

  const decisions = useMemo(
    () => customDecisions ?? buildBaselineDecisionsReport(mining.rules, summary),
    [customDecisions, mining.rules, summary]
  );

  const handleApplyUpload = (params: {
    records: TransactionRecord[];
    name: string;
    source: 'archivo';
    sector: SectorId | string;
    report: DataQualityReport;
  }) => {
    setLastUploadReport(params.report);
    setDataset({
      records: params.records,
      name: params.name,
      source: 'archivo',
      sector: params.sector,
    });
    setAiResult(null);
    setCustomDecisions(null);
    setActiveModule('explore');
  };

  const handleGenerateSynthetic = (params: {
    records: TransactionRecord[];
    name: string;
    sector: SectorId;
  }) => {
    setDataset({
      records: params.records,
      name: params.name,
      source: 'sintético',
      sector: params.sector,
    });
    setAiResult(null);
    setCustomDecisions(null);
    setActiveModule('dashboard');
  };

  const handleRunMining = (override?: MiningConfig) => {
    if (override) {
      setMiningConfig(override);
    }
    setCustomDecisions(null);
    setRunVersion((v) => v + 1);
  };

  return (
    <LayoutShell
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      summary={summary}
      mining={mining}
      onQuickRunMining={() => {
        handleRunMining();
        if (activeModule === 'upload' || activeModule === 'synthetic') {
          setActiveModule('rules');
        }
      }}
    >
      {activeModule === 'home' && (
        <HomeModule
          summary={summary}
          mining={mining}
          opportunities={opportunities}
          onNavigate={setActiveModule}
        />
      )}

      {activeModule === 'upload' && (
        <UploadModule onApplyDataset={handleApplyUpload} lastReport={lastUploadReport} />
      )}

      {activeModule === 'synthetic' && (
        <SyntheticModule
          currentSector={dataset.sector}
          onGenerateDataset={handleGenerateSynthetic}
        />
      )}

      {activeModule === 'explore' && <ExploreModule summary={summary} baskets={baskets} />}

      {activeModule === 'mining' && (
        <MiningModule
          config={miningConfig}
          mining={mining}
          onUpdateConfig={setMiningConfig}
          onRunMining={handleRunMining}
          onViewRules={() => setActiveModule('rules')}
        />
      )}

      {activeModule === 'rules' && <RulesModule rules={mining.rules} />}

      {activeModule === 'ranking' && <RankingModule opportunities={opportunities} />}

      {activeModule === 'ai-consultant' && (
        <AIConsultantModule
          summary={summary}
          rules={mining.rules}
          aiResult={aiResult}
          onSaveAiResult={setAiResult}
        />
      )}

      {activeModule === 'decisions' && (
        <DecisionsModule
          summary={summary}
          rules={mining.rules}
          decisions={decisions}
          onUpdateDecisions={setCustomDecisions}
        />
      )}

      {activeModule === 'dashboard' && (
        <DashboardModule
          summary={summary}
          mining={mining}
          opportunities={opportunities}
        />
      )}

      {activeModule === 'export' && (
        <ExportModule
          summary={summary}
          mining={mining}
          opportunities={opportunities}
          decisions={decisions}
        />
      )}

      {activeModule === 'explainability' && (
        <ExplainabilityModule topRule={mining.rules[0]} />
      )}
    </LayoutShell>
  );
}
