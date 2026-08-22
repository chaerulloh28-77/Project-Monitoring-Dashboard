import { FC, useState, ChangeEvent } from 'react';
import {
  X,
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
  Printer,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { ProjectItem } from '../types';
import { exportProjectsToExcel, exportProjectsToCSV } from '../utils/exportUtils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  onImportData: (importedProjects: ProjectItem[]) => void;
}

export const ExportModal: FC<ExportModalProps> = ({
  isOpen,
  onClose,
  projects,
  onImportData
}) => {
  const [exportFilename, setExportFilename] = useState('Project_Monitoring_Report');
  const [includeMaterialData, setIncludeMaterialData] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleDownloadExcel = () => {
    try {
      const fn = `${exportFilename.trim() || 'Project_Monitoring_Report'}.xlsx`;
      exportProjectsToExcel(projects, fn);
      setFeedback({ type: 'success', message: `Berhasil mengunduh ${fn}` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: `Gagal export: ${err.message}` });
    }
  };

  const handleDownloadCSV = () => {
    try {
      const fn = `${exportFilename.trim() || 'Project_Monitoring_Report'}.csv`;
      exportProjectsToCSV(projects, fn);
      setFeedback({ type: 'success', message: `Berhasil mengunduh ${fn}` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: `Gagal export: ${err.message}` });
    }
  };

  const handleDownloadJSON = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(projects, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `${exportFilename.trim() || 'projects_backup'}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setFeedback({ type: 'success', message: 'Backup JSON berhasil diunduh!' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: `Gagal export JSON: ${err.message}` });
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportData(parsed);
            setFeedback({ type: 'success', message: `Berhasil mengimpor ${parsed.length} project!` });
          } else {
            setFeedback({ type: 'error', message: 'Format file tidak valid. Harus array JSON project.' });
          }
        } catch (err: any) {
          setFeedback({ type: 'error', message: `Error parsing JSON: ${err.message}` });
        }
      };
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Download & Export Data Laporan
              </h3>
              <span className="text-xs text-slate-400">
                Export seluruh {projects.length} data project & ringkasan indikator KPI
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {feedback && (
            <div
              className={`p-3 rounded-xl border flex items-center gap-2 text-xs ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Filename config */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Nama File Output
            </label>
            <input
              type="text"
              value={exportFilename}
              onChange={(e) => setExportFilename(e.target.value)}
              placeholder="e.g. Project_Monitoring_Report"
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          {/* Export Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Excel (.xlsx) Card */}
            <div
              onClick={handleDownloadExcel}
              className="group p-4 bg-slate-950/70 hover:bg-emerald-950/20 rounded-xl border border-slate-800 hover:border-emerald-500/50 cursor-pointer transition flex flex-col justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-100 group-hover:text-emerald-300">
                      Excel Spreadsheet (.xlsx)
                    </h4>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                      4 Sheets
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    1 File XLSX berisi 4 Sheet: Overview & Area, SAP & Phase Relokasi, CO Activity, Material & Logistik
                  </span>
                </div>
              </div>
              <button className="mt-3 w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-900/40">
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Excel (4 Sheets)</span>
              </button>
            </div>

            {/* CSV Card */}
            <div
              onClick={handleDownloadCSV}
              className="group p-4 bg-slate-950/70 hover:bg-blue-950/20 rounded-xl border border-slate-800 hover:border-blue-500/50 cursor-pointer transition flex flex-col justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 group-hover:scale-105 transition">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-blue-300">
                    CSV Table (.csv)
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Format universal untuk tabel/BI
                  </span>
                </div>
              </div>
              <button className="mt-3 w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-blue-900/40">
                <Download className="w-3.5 h-3.5" />
                <span>Unduh CSV</span>
              </button>
            </div>
          </div>

          {/* Backup & PDF Actions */}
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleDownloadJSON}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Backup JSON</span>
            </button>

            <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer transition">
              <Upload className="w-3.5 h-3.5" />
              <span>Restore / Import JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 bg-slate-950 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
