import { FC } from 'react';
import {
  Activity,
  Plus,
  Download,
  RotateCcw,
  Sparkles,
  Signal,
  CheckCircle2,
  FolderKanban
} from 'lucide-react';
import { Header1Metrics, Header2Metrics } from '../types';

interface NavbarProps {
  h1: Header1Metrics;
  h2: Header2Metrics;
  onAddNew: () => void;
  onOpenExport: () => void;
  onResetToDefault: () => void;
}

export const Navbar: FC<NavbarProps> = ({
  h1,
  h2,
  onAddNew,
  onOpenExport,
  onResetToDefault
}) => {
  const completionPercent = h2.phasePlan > 0
    ? Math.round((h2.phaseDone / h2.phasePlan) * 100)
    : 0;

  return (
    <header id="main-app-header" className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Branding & Core Title */}
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center">
            <Signal className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">
                PROJECT MONITORING DASHBOARD
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                Connected Live
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Monitoring Relokasi Kabel Fiber Optic & Coaxial (Jabo 1, Jabo 2, Jabo 3)
            </p>
          </div>
        </div>

        {/* Right: Quick KPI Mini Pills & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Real-time sync pill */}
          <div className="hidden sm:flex items-center gap-3 px-3.5 py-1.5 bg-slate-900/80 rounded-xl border border-slate-800 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">Total Proyek</span>
              <span className="font-bold text-white">{h1.totalProjects} Unit</span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <div>
              <span className="text-[10px] text-slate-400 block">FO Completed</span>
              <span className="font-bold text-emerald-400">{completionPercent}%</span>
            </div>
          </div>

          <button
            id="btn-nav-reset-data"
            onClick={onResetToDefault}
            title="Reset ke data bawaan"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            id="btn-nav-export"
            onClick={onOpenExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Download Laporan</span>
          </button>

          <button
            id="btn-nav-add-project"
            onClick={onAddNew}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Input Project</span>
          </button>
        </div>
      </div>
    </header>
  );
};
