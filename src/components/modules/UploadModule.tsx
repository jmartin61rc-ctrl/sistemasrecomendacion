import React, { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Upload, XCircle } from 'lucide-react';
import { parseTransactionFile } from '../../engine/dataParser';
import type { DataQualityReport, SectorId, TransactionRecord } from '../../types/basket';

interface UploadModuleProps {
  onApplyDataset: (params: {
    records: TransactionRecord[];
    name: string;
    source: 'archivo';
    sector: SectorId | string;
    report: DataQualityReport;
  }) => void;
  lastReport: DataQualityReport | null;
}

export const UploadModule: React.FC<UploadModuleProps> = ({ onApplyDataset, lastReport }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingData, setPendingData] = useState<{
    records: TransactionRecord[];
    report: DataQualityReport;
  } | null>(null);
  const [sectorLabel, setSectorLabel] = useState<string>('Retail / General');

  const activeReport = pendingData?.report ?? lastReport;

  const processFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const result = await parseTransactionFile(file);
      if (result.records.length === 0) {
        throw new Error('No se encontraron registros transaccionales válidos tras validar el archivo.');
      }
      setPendingData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo procesar el archivo.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      'TransactionID,Product,Category,Quantity,UnitPrice,Date,CustomerID',
      'TRX-9001,Café Molido Premium,Desayuno,1,8.90,2026-11-01T09:15:00Z,CLI-101',
      'TRX-9001,Galletas Artesanales,Panadería,2,3.80,2026-11-01T09:15:00Z,CLI-101',
      'TRX-9002,Café Molido Premium,Desayuno,1,8.90,2026-11-01T10:30:00Z,CLI-102',
      'TRX-9002,Galletas Artesanales,Panadería,1,3.80,2026-11-01T10:30:00Z,CLI-102',
      'TRX-9002,Leche Descremada,Lácteos,1,2.20,2026-11-01T10:30:00Z,CLI-102',
      'TRX-9003,Pan Integral,Panadería,1,2.90,2026-11-01T11:05:00Z,CLI-103',
      'TRX-9003,Mantequilla Fresca,Lácteos,1,3.40,2026-11-01T11:05:00Z,CLI-103',
      'TRX-9004,Café Molido Premium,Desayuno,1,8.90,2026-11-01T12:20:00Z,CLI-104',
      'TRX-9004,Galletas Artesanales,Panadería,1,3.80,2026-11-01T12:20:00Z,CLI-104',
    ].join('\n');
    const blob = new Blob(['\uFEFF' + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla-smart-basket.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Carga y Validación de Datos Transaccionales
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Importa archivos CSV, XLSX, TXT o TSV con auditoría automática de calidad e integridad estructural.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadSampleCsv}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Descargar Plantilla CSV</span>
        </button>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void processFile(file);
        }}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
          dragging
            ? 'border-blue-500 bg-blue-50/60 dark:border-blue-400 dark:bg-blue-950/30'
            : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <Upload className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
          {loading ? 'Procesando y validando archivo…' : 'Arrastra tu archivo de transacciones aquí'}
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
          Formatos admitidos: <strong>.CSV, .XLSX, .TXT, .TSV</strong>. Detección automática de columnas de Ticket, Producto, Categoría, Precio y Fecha.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.txt,.tsv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
          }}
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Seleccionar Archivo Local</span>
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <div className="font-semibold">Error en la carga del archivo</div>
            <div className="mt-0.5">{error}</div>
          </div>
        </div>
      )}

      {/* Validation & Quality Summary */}
      {activeReport && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">Archivo analizado</div>
              <div className="mt-1 truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                {activeReport.fileName}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Formato {activeReport.fileType}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">Número de registros</div>
              <div className="mt-1 font-display text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {activeReport.validRowCount.toLocaleString('es-ES')}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                de {activeReport.rawRowCount.toLocaleString('es-ES')} filas originales
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">Número de columnas</div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {activeReport.columnCount}
              </div>
              <div className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {activeReport.columns.slice(0, 4).join(', ')}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">Calidad de datos</div>
              <div
                className={`mt-1 font-display text-2xl font-bold tabular-nums ${
                  activeReport.qualityScore >= 90
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : activeReport.qualityScore >= 70
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-red-600 dark:text-red-400'
                }`}
              >
                {activeReport.qualityScore}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Índice de integridad validado
              </div>
            </div>
          </div>

          {/* 4 Automatic Validations */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Auditoría Automática de Integridad
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {activeReport.issues.map((issue) => (
                <div
                  key={issue.type}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  {issue.severity === 'ok' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : issue.severity === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                      <span>{issue.label}</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        ({issue.count})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {issue.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {pendingData && (
              <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <label htmlFor="upload-sector" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Etiqueta de sector:
                  </label>
                  <input
                    id="upload-sector"
                    type="text"
                    value={sectorLabel}
                    onChange={(e) => setSectorLabel(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApplyDataset({
                      records: pendingData.records,
                      name: pendingData.report.fileName,
                      source: 'archivo',
                      sector: sectorLabel || 'Comercial',
                      report: pendingData.report,
                    });
                    setPendingData(null);
                  }}
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                >
                  Confirmar y Ejecutar Análisis de Canasta
                </button>
              </div>
            )}
          </div>

          {/* Preview Table */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Vista Previa del Archivo ({activeReport.previewRows.length} primeras filas)
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    {activeReport.columns.slice(0, 8).map((col) => (
                      <th key={col} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {activeReport.previewRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {activeReport.columns.slice(0, 8).map((col) => (
                        <td
                          key={col}
                          className="max-w-[180px] truncate px-3 py-2.5 text-slate-700 dark:text-slate-300 tabular-nums"
                        >
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
