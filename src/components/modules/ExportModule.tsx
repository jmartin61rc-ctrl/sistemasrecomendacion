import React, { useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, FileText, Presentation, Table } from 'lucide-react';
import {
  exportToCSV,
  exportToExcel,
  exportToExecutivePDF,
  exportToPowerPoint,
} from '../../engine/exportService';
import type {
  DatasetSummary,
  DecisionsReport,
  MiningResult,
  OpportunityItem,
} from '../../types/basket';

interface ExportModuleProps {
  summary: DatasetSummary;
  mining: MiningResult;
  opportunities: OpportunityItem[];
  decisions: DecisionsReport;
}

export const ExportModule: React.FC<ExportModuleProps> = ({
  summary,
  mining,
  opportunities,
  decisions,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyFormat, setBusyFormat] = useState<string | null>(null);

  const runExport = async (format: 'excel' | 'csv' | 'pdf' | 'pptx') => {
    setBusyFormat(format);
    setStatusMessage(null);
    try {
      if (format === 'excel') {
        exportToExcel({ summary, mining, opportunities, decisions });
        setStatusMessage('Libro Excel (.xlsx) con 4 hojas descargado correctamente.');
      } else if (format === 'csv') {
        exportToCSV(mining.rules, summary.name);
        setStatusMessage('Archivo CSV UTF-8 de reglas de asociación descargado correctamente.');
      } else if (format === 'pdf') {
        exportToExecutivePDF({ summary, mining, opportunities, decisions });
        setStatusMessage('Reporte Ejecutivo en PDF descargado correctamente.');
      } else {
        await exportToPowerPoint({ summary, mining, opportunities, decisions });
        setStatusMessage('Presentación Ejecutiva PowerPoint (.pptx) descargada correctamente.');
      }
    } finally {
      setBusyFormat(null);
    }
  };

  const options = [
    {
      id: 'excel' as const,
      icon: FileSpreadsheet,
      title: 'Exportar a Excel (.xlsx)',
      desc: 'Libro corporativo multi-hoja: Resumen Ejecutivo, Reglas completas, Ranking de Oportunidades y Plan de 30 Decisiones.',
      accent: 'text-emerald-600 dark:text-emerald-400',
      btnLabel: 'Descargar Excel',
    },
    {
      id: 'csv' as const,
      icon: Table,
      title: 'Exportar a CSV (.csv)',
      desc: 'Tabla plana delimitada por comas con codificación UTF-8 lista para Power BI, Microsoft Fabric, Tableau o ERP.',
      accent: 'text-blue-600 dark:text-blue-400',
      btnLabel: 'Descargar CSV',
    },
    {
      id: 'pdf' as const,
      icon: FileText,
      title: 'PDF Ejecutivo (.pdf)',
      desc: 'Informe gerencial paginado con KPIs, Top 12 reglas de asociación, conclusiones directivas y tabla de oportunidades.',
      accent: 'text-violet-600 dark:text-violet-400',
      btnLabel: 'Descargar PDF',
    },
    {
      id: 'pptx' as const,
      icon: Presentation,
      title: 'PowerPoint Ejecutivo (.pptx)',
      desc: 'Presentación de 4 diapositivas en formato 16:9 lista para comité directivo con portada, KPIs, reglas y plan de acción.',
      accent: 'text-amber-600 dark:text-amber-400',
      btnLabel: 'Descargar PowerPoint',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Centro de Exportación Ejecutiva
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Descarga los resultados de {mining.rules.length} reglas, {opportunities.length} oportunidades y el plan directivo en el formato que necesites.
        </p>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {options.map((opt) => {
          const Icon = opt.icon;
          const busy = busyFormat === opt.id;
          return (
            <div
              key={opt.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                    <Icon className={`h-5 w-5 ${opt.accent}`} />
                  </div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {opt.title}
                  </h2>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {opt.desc}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Dataset: {summary.totalTransactions.toLocaleString('es-ES')} tickets
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runExport(opt.id)}
                  className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{busy ? 'Generando…' : opt.btnLabel}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
