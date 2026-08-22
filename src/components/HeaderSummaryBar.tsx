import { FC } from 'react';
import {
  FolderKanban,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Clock,
  Radio,
  Layers,
  Sparkles,
  Filter
} from 'lucide-react';
import { Header1Metrics, Header2Metrics, Header3Metrics, Header4Metrics, FilterState } from '../types';

interface HeaderSummaryBarProps {
  h1: Header1Metrics;
  h2: Header2Metrics;
  h3: Header3Metrics;
  h4: Header4Metrics;
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onResetFilters: () => void;
  activeHeaderTab: number;
  setActiveHeaderTab: (tab: number) => void;
}

export const HeaderSummaryBar: FC<HeaderSummaryBarProps> = ({
  h1,
  h2,
  h3,
  h4,
  filters,
  onFilterChange,
  onResetFilters,
  activeHeaderTab,
  setActiveHeaderTab,
}) => {
  const isFilterActive = Object.values(filters).some((v) => v !== '');

  return (
    <div id="header-summary-container" className="space-y-4">
      {/* Selector Tabs & Quick Filter status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="tab-all-overview"
            onClick={() => setActiveHeaderTab(0)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeHeaderTab === 0
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Semua Indikator</span>
          </button>

          <button
            id="tab-header-1"
            onClick={() => setActiveHeaderTab(1)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeHeaderTab === 1
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Total Proyek & Area</span>
          </button>

          <button
            id="tab-header-2"
            onClick={() => setActiveHeaderTab(2)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeHeaderTab === 2
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>SAP & Phase Relokasi</span>
          </button>

          <button
            id="tab-header-3"
            onClick={() => setActiveHeaderTab(3)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeHeaderTab === 3
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Status CO Activity</span>
          </button>

          <button
            id="tab-header-4"
            onClick={() => setActiveHeaderTab(4)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeHeaderTab === 4
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Tipe CO & Material</span>
          </button>
        </div>

        {isFilterActive && (
          <button
            id="btn-reset-filters-top"
            onClick={onResetFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium transition"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Reset Active Filters</span>
          </button>
        )}
      </div>

      {/* Connected KPI Panels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* ================= PANEL 1: TOTAL, YEARS, AREA ================= */}
        <div
          id="card-header-1"
          onClick={() => setActiveHeaderTab(1)}
          className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 cursor-pointer p-5 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-indigo-950/40 ${
            activeHeaderTab === 1
              ? 'border-indigo-500 ring-2 ring-indigo-500/30 shadow-xl shadow-indigo-950/50'
              : 'border-slate-800 hover:border-slate-700 shadow-lg'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <FolderKanban className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                  Overview Proyek
                </span>
                <h3 className="text-base font-bold text-slate-100">
                  Total Project & Area
                </h3>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-white tracking-tight">
                {h1.totalProjects}
              </span>
              <span className="text-[11px] block text-slate-400 font-medium">Projects</span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {/* Years section */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="flex items-center gap-1 font-medium text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  Years Project
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="filter-year-2025"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterChange('year', filters.year === '2025' ? '' : '2025');
                  }}
                  className={`p-2 rounded-xl text-left border transition ${
                    filters.year === '2025'
                      ? 'bg-indigo-600/30 border-indigo-500 text-white'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 block">Year 2025</span>
                  <span className="text-base font-bold text-white">{h1.year2025}</span>
                  <span className="text-[10px] text-indigo-300/80 ml-1">
                    ({h1.totalProjects > 0 ? Math.round((h1.year2025 / h1.totalProjects) * 100) : 0}%)
                  </span>
                </button>

                <button
                  id="filter-year-2026"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterChange('year', filters.year === '2026' ? '' : '2026');
                  }}
                  className={`p-2 rounded-xl text-left border transition ${
                    filters.year === '2026'
                      ? 'bg-indigo-600/30 border-indigo-500 text-white'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 block">Year 2026</span>
                  <span className="text-base font-bold text-white">{h1.year2026}</span>
                  <span className="text-[10px] text-indigo-300/80 ml-1">
                    ({h1.totalProjects > 0 ? Math.round((h1.year2026 / h1.totalProjects) * 100) : 0}%)
                  </span>
                </button>
              </div>
            </div>

            {/* Area section */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="flex items-center gap-1 font-medium text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  Area Distribution
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'Jabo 1', count: h1.jabo1 },
                  { label: 'Jabo 2', count: h1.jabo2 },
                  { label: 'Jabo 3', count: h1.jabo3 },
                ].map((item) => (
                  <button
                    key={item.label}
                    id={`filter-area-${item.label.toLowerCase().replace(' ', '-')}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onFilterChange('area', filters.area === item.label ? '' : item.label);
                    }}
                    className={`p-1.5 rounded-lg text-center border transition ${
                      filters.area === item.label
                        ? 'bg-indigo-600/40 border-indigo-500 text-white font-bold'
                        : 'bg-slate-800/50 border-slate-700/40 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-[10px] block text-slate-400">{item.label}</span>
                    <span className="text-sm font-bold text-slate-100">{item.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================= PANEL 2: SAP STATUS, PROJECT STATUS & PHASE FO ================= */}
        <div
          id="card-header-2"
          onClick={() => setActiveHeaderTab(2)}
          className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 cursor-pointer p-5 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-emerald-950/40 ${
            activeHeaderTab === 2
              ? 'border-emerald-500 ring-2 ring-emerald-500/30 shadow-xl shadow-emerald-950/50'
              : 'border-slate-800 hover:border-slate-700 shadow-lg'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  SAP & Progres
                </span>
                <h3 className="text-base font-bold text-slate-100">
                  SAP & Phase Relocation
                </h3>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-emerald-400 tracking-tight">
                {h2.phasePlan > 0 ? Math.round((h2.phaseDone / h2.phasePlan) * 100) : 0}%
              </span>
              <span className="text-[11px] block text-slate-400 font-medium">FO Completion</span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {/* SAP & Status buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                id="filter-sap-up"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('sap', filters.sap === 'UP' ? '' : 'UP');
                }}
                className={`p-2 rounded-xl text-left border transition ${
                  filters.sap === 'UP'
                    ? 'bg-emerald-600/30 border-emerald-500 text-white'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-emerald-400 font-semibold">SAP UP</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                </div>
                <span className="text-base font-bold text-white">{h2.sapUp}</span>
              </button>

              <button
                id="filter-sap-ny"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('sap', filters.sap === 'NY' ? '' : 'NY');
                }}
                className={`p-2 rounded-xl text-left border transition ${
                  filters.sap === 'NY'
                    ? 'bg-amber-600/30 border-amber-500 text-white'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-amber-400 font-semibold">SAP NY</span>
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                </div>
                <span className="text-base font-bold text-white">{h2.sapNY}</span>
              </button>
            </div>

            {/* Project Status Open / Closed */}
            <div className="grid grid-cols-2 gap-2">
              <button
                id="filter-status-closed"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('projectStatus', filters.projectStatus === 'Closed' ? '' : 'Closed');
                }}
                className={`p-1.5 rounded-lg text-center border transition ${
                  filters.projectStatus === 'Closed'
                    ? 'bg-cyan-600/30 border-cyan-500 text-white'
                    : 'bg-slate-800/40 border-slate-700/40 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-slate-400 block">Closed</span>
                <span className="text-sm font-bold text-cyan-400">{h2.statusClosed}</span>
              </button>

              <button
                id="filter-status-open"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('projectStatus', filters.projectStatus === 'Open' ? '' : 'Open');
                }}
                className={`p-1.5 rounded-lg text-center border transition ${
                  filters.projectStatus === 'Open'
                    ? 'bg-blue-600/30 border-blue-500 text-white'
                    : 'bg-slate-800/40 border-slate-700/40 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-slate-400 block">Open</span>
                <span className="text-sm font-bold text-blue-400">{h2.statusOpen}</span>
              </button>
            </div>

            {/* Phase FO mini breakdown */}
            <div className="bg-slate-800/50 p-2 rounded-xl border border-slate-700/50">
              <div className="flex justify-between text-[11px] text-slate-300 font-medium mb-1">
                <span>Phase FO Done: <strong className="text-emerald-400">{h2.phaseDone}</strong></span>
                <span>Plan: <strong>{h2.phasePlan}</strong></span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${h2.phasePlan > 0 ? Math.min(100, (h2.phaseDone / h2.phasePlan) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= PANEL 3: CO ACTIVITY ================= */}
        <div
          id="card-header-3"
          onClick={() => setActiveHeaderTab(3)}
          className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 cursor-pointer p-5 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-amber-950/40 ${
            activeHeaderTab === 3
              ? 'border-amber-500 ring-2 ring-amber-500/30 shadow-xl shadow-amber-950/50'
              : 'border-slate-800 hover:border-slate-700 shadow-lg'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                  Aktivitas Lapangan
                </span>
                <h3 className="text-base font-bold text-slate-100">
                  CO Activity Status
                </h3>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-amber-400 tracking-tight">
                {h3.coDone}
              </span>
              <span className="text-[11px] block text-slate-400 font-medium">Completed CO</span>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {/* Done Button */}
            <button
              id="filter-co-done"
              onClick={(e) => {
                e.stopPropagation();
                onFilterChange('coActivity', filters.coActivity === 'Done' ? '' : 'Done');
              }}
              className={`w-full p-2 rounded-xl flex items-center justify-between border transition ${
                filters.coActivity === 'Done'
                  ? 'bg-emerald-600/30 border-emerald-500 text-white font-semibold'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs">CO Activity Done</span>
              </div>
              <span className="text-sm font-bold text-emerald-400">{h3.coDone}</span>
            </button>

            {/* On Going Button */}
            <button
              id="filter-co-ongoing"
              onClick={(e) => {
                e.stopPropagation();
                onFilterChange('coActivity', filters.coActivity === 'On Going' ? '' : 'On Going');
              }}
              className={`w-full p-2 rounded-xl flex items-center justify-between border transition ${
                filters.coActivity === 'On Going'
                  ? 'bg-amber-600/30 border-amber-500 text-white font-semibold'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-xs">CO On Going</span>
              </div>
              <span className="text-sm font-bold text-amber-400">{h3.coOnGoing}</span>
            </button>

            {/* Not Yet Button */}
            <button
              id="filter-co-notyet"
              onClick={(e) => {
                e.stopPropagation();
                onFilterChange('coActivity', filters.coActivity === 'Not Yet' ? '' : 'Not Yet');
              }}
              className={`w-full p-2 rounded-xl flex items-center justify-between border transition ${
                filters.coActivity === 'Not Yet'
                  ? 'bg-rose-600/30 border-rose-500 text-white font-semibold'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span className="text-xs">CO Not Yet</span>
              </div>
              <span className="text-sm font-bold text-rose-400">{h3.coNotYet}</span>
            </button>
          </div>
        </div>

        {/* ================= PANEL 4: CO TYPE & MATERIAL ================= */}
        <div
          id="card-header-4"
          onClick={() => setActiveHeaderTab(4)}
          className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 cursor-pointer p-5 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-purple-950/40 ${
            activeHeaderTab === 4
              ? 'border-purple-500 ring-2 ring-purple-500/30 shadow-xl shadow-purple-950/50'
              : 'border-slate-800 hover:border-slate-700 shadow-lg'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
                  Tipe & Logistik
                </span>
                <h3 className="text-base font-bold text-slate-100">
                  CO Type & Material
                </h3>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-purple-400 tracking-tight">
                {(h4.totalCableLength / 1000).toFixed(1)} km
              </span>
              <span className="text-[11px] block text-slate-400 font-medium">Total Cable</span>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {/* Grid for CO types */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                id="filter-cotype-fo"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('coType', filters.coType === 'FO' ? '' : 'FO');
                }}
                className={`p-1.5 rounded-lg text-left border transition ${
                  filters.coType === 'FO'
                    ? 'bg-purple-600/40 border-purple-500 text-white'
                    : 'bg-slate-800/50 border-slate-700/40 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-purple-300 block">FO</span>
                <span className="text-sm font-bold text-white">{h4.coTypeFO}</span>
              </button>

              <button
                id="filter-cotype-coax"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('coType', filters.coType === 'Coax' ? '' : 'Coax');
                }}
                className={`p-1.5 rounded-lg text-left border transition ${
                  filters.coType === 'Coax'
                    ? 'bg-purple-600/40 border-purple-500 text-white'
                    : 'bg-slate-800/50 border-slate-700/40 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-purple-300 block">Coax</span>
                <span className="text-sm font-bold text-white">{h4.coTypeCoax}</span>
              </button>

              <button
                id="filter-cotype-focoax"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('coType', filters.coType === 'Fo & Coax' ? '' : 'Fo & Coax');
                }}
                className={`p-1.5 rounded-lg text-left border transition ${
                  filters.coType === 'Fo & Coax'
                    ? 'bg-purple-600/40 border-purple-500 text-white'
                    : 'bg-slate-800/50 border-slate-700/40 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-purple-300 block">FO & Coax</span>
                <span className="text-sm font-bold text-white">{h4.coTypeFoCoax}</span>
              </button>

              <button
                id="filter-cotype-onplan"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilterChange('coType', filters.coType === 'On Plan' ? '' : 'On Plan');
                }}
                className={`p-1.5 rounded-lg text-left border transition ${
                  filters.coType === 'On Plan'
                    ? 'bg-purple-600/40 border-purple-500 text-white'
                    : 'bg-slate-800/50 border-slate-700/40 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-purple-300 block">On Plan</span>
                <span className="text-sm font-bold text-white">{h4.coTypeOnPlan}</span>
              </button>
            </div>

            {/* Total closures stat */}
            <div className="bg-slate-800/50 p-2 rounded-xl border border-slate-700/50 flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Closures Installed:</span>
              <span className="text-xs font-bold text-purple-300">{h4.totalClosures} units</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
