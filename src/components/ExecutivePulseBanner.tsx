import { FC } from 'react';
import {
  TrendingUp,
  Activity,
  Zap,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  ArrowUpRight,
  Filter,
  Sparkles
} from 'lucide-react';
import { Header1Metrics, Header2Metrics, Header3Metrics, Header4Metrics, FilterState } from '../types';

interface ExecutivePulseBannerProps {
  h1: Header1Metrics;
  h2: Header2Metrics;
  h3: Header3Metrics;
  h4: Header4Metrics;
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onResetFilters: () => void;
}

export const ExecutivePulseBanner: FC<ExecutivePulseBannerProps> = ({
  h1,
  h2,
  h3,
  h4,
  filters,
  onFilterChange,
  onResetFilters
}) => {
  const completionPercent = h2.phasePlan > 0
    ? Math.min(100, Math.round((h2.phaseDone / h2.phasePlan) * 100))
    : 0;

  const sapUpPercent = h1.totalProjects > 0
    ? Math.round((h2.sapUp / h1.totalProjects) * 100)
    : 0;

  const totalKm = (h4.totalCableLength / 1000).toFixed(2);

  return (
    <div id="executive-pulse-banner" className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-slate-800/80 p-5 lg:p-6 shadow-2xl shadow-indigo-950/30">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-6">
        {/* Top Header & Fast Live Indicators */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/25 flex items-center justify-center">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                  Ringkasan Eksekutif & Progres Jaringan
                </span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">
                  Live Pulse
                </span>
              </div>
              <h2 className="text-lg lg:text-xl font-bold text-white tracking-tight mt-0.5">
                Monitoring Relokasi Fiber Optic & Coaxial
              </h2>
            </div>
          </div>

          {/* Quick Filter Tag Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-400" /> Filter Cepat:
            </span>

            <button
              id="quick-filter-all"
              onClick={onResetFilters}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                !filters.area && !filters.sap && !filters.coActivity && !filters.year
                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-500/30'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Semua ({h1.totalProjects})
            </button>

            <button
              id="quick-filter-jabo1"
              onClick={() => onFilterChange('area', filters.area === 'Jabo 1' ? '' : 'Jabo 1')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                filters.area === 'Jabo 1'
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Jabo 1 ({h1.jabo1})
            </button>

            <button
              id="quick-filter-jabo2"
              onClick={() => onFilterChange('area', filters.area === 'Jabo 2' ? '' : 'Jabo 2')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                filters.area === 'Jabo 2'
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Jabo 2 ({h1.jabo2})
            </button>

            <button
              id="quick-filter-jabo3"
              onClick={() => onFilterChange('area', filters.area === 'Jabo 3' ? '' : 'Jabo 3')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                filters.area === 'Jabo 3'
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Jabo 3 ({h1.jabo3})
            </button>

            <button
              id="quick-filter-sap-up"
              onClick={() => onFilterChange('sap', filters.sap === 'UP' ? '' : 'UP')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                filters.sap === 'UP'
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              SAP UP ({h2.sapUp})
            </button>

            <button
              id="quick-filter-co-done"
              onClick={() => onFilterChange('coActivity', filters.coActivity === 'Done' ? '' : 'Done')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                filters.coActivity === 'Done'
                  ? 'bg-teal-600 text-white border-teal-500 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Selesai Lapangan ({h3.coDone})
            </button>
          </div>
        </div>

        {/* 4 Interactive Executive Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Kurva-S Relocation Completion */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-indigo-500/20 backdrop-blur-md flex flex-col justify-between hover:border-indigo-500/40 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Realisasi Phase FO
              </span>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                {completionPercent}%
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-white">
                  {h2.phaseDone}
                  <span className="text-xs font-normal text-slate-400 ml-1">
                    / {h2.phasePlan} Phase
                  </span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Sisa {h2.phaseRemaining}
                </span>
              </div>
              {/* Progress bar */}
              <div className="mt-2 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Panjang Jalur Relokasi */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/20 backdrop-blur-md flex flex-col justify-between hover:border-emerald-500/40 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-400" />
                Total Jalur Relokasi
              </span>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                {totalKm} KM
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-white">
                  {h4.totalCableLength.toLocaleString()}
                  <span className="text-xs font-normal text-slate-400 ml-1">Meter</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                <span>{h4.totalClosures} Aksesoris Closure</span>
                <span>•</span>
                <span>FO & Coaxial</span>
              </p>
            </div>
          </div>

          {/* Card 3: Kesiapan Sistem SAP */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-blue-500/20 backdrop-blur-md flex flex-col justify-between hover:border-blue-500/40 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                Kesiapan SAP
              </span>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                {sapUpPercent}% UP
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-white">
                  {h2.sapUp}
                  <span className="text-xs font-normal text-slate-400 ml-1">
                    UP / {h2.sapNY} NY
                  </span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {h2.statusClosed} Proyek Closed • {h2.statusOpen} Proyek Open
              </p>
            </div>
          </div>

          {/* Card 4: Progres Lapangan (CO Activity) */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/20 backdrop-blur-md flex flex-col justify-between hover:border-amber-500/40 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-amber-400" />
                Status Lapangan
              </span>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                {h3.coDone} Done
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-white">
                  {h3.coOnGoing}
                  <span className="text-xs font-normal text-slate-400 ml-1">On Going</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {h3.coNotYet} Not Yet
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Civil Work & Penarikan Kabel di Area Jabo
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
