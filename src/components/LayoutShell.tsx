import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  Compass,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  Home,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Sun,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { DatasetSummary, MiningResult, ModuleId } from '../types/basket';

interface NavGroup {
  group: string;
  items: Array<{
    id: ModuleId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    group: 'Plataforma',
    items: [
      { id: 'home', label: '01. Inicio', icon: Home },
      { id: 'dashboard', label: '10. Dashboard Ejecutivo', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Datos y Exploración',
    items: [
      { id: 'upload', label: '02. Carga de Datos', icon: FileSpreadsheet },
      { id: 'synthetic', label: '03. Datos Sintéticos', icon: Database },
      { id: 'explore', label: '04. Exploración EDA', icon: BarChart3 },
    ],
  },
  {
    group: 'Motor Analítico',
    items: [
      { id: 'mining', label: '05. Reglas (Apriori / FP)', icon: Cpu },
      { id: 'rules', label: '06. Resultados de Reglas', icon: Layers },
      { id: 'ranking', label: '07. Ranking Inteligente', icon: Trophy },
    ],
  },
  {
    group: 'Inteligencia y Acción',
    items: [
      { id: 'ai-consultant', label: '08. Consultor Experto IA', icon: Bot },
      { id: 'decisions', label: '09. Toma de Decisiones', icon: Target },
      { id: 'export', label: '11. Exportación', icon: Download },
      { id: 'explainability', label: '12. Explicabilidad IA', icon: BookOpen },
    ],
  },
];

interface LayoutShellProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  summary: DatasetSummary;
  mining: MiningResult;
  onQuickRunMining: () => void;
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activeModule,
  onSelectModule,
  theme,
  onToggleTheme,
  summary,
  mining,
  onQuickRunMining,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeModule);

  const handleNavClick = (id: ModuleId) => {
    onSelectModule(id);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static ${
          collapsed ? 'w-[72px]' : 'w-[264px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Sidebar Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
              <Compass className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  Smart Basket AI
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  Market Basket Suite
                </div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500">
                  {group.group}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Collapse Footer */}
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          {!collapsed && (
            <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <div className="truncate font-medium text-slate-800 dark:text-slate-200">
                {summary.sector}
              </div>
              <div className="mt-0.5 truncate tabular-nums">
                {summary.totalTransactions.toLocaleString('es-ES')} tickets · {mining.rules.length} reglas
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && <span>Colapsar menú</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir navegación"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-medium text-slate-400 sm:inline whitespace-nowrap">
                Smart Basket AI
              </span>
              <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">/</span>
              <span className="truncate font-display font-semibold text-slate-900 dark:text-white">
                {currentItem?.label ?? 'Inicio'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden items-center gap-2 text-xs text-slate-500 dark:text-slate-400 xl:flex tabular-nums">
              <span>{summary.name}</span>
              <span aria-hidden="true">·</span>
              <span>{mining.algorithm === 'fpgrowth' ? 'FP-Growth' : 'Apriori'}</span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onQuickRunMining}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Recalcular Reglas</span>
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
