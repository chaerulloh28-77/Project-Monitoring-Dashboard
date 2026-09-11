import { FC, useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  ArrowRight,
  TrendingUp,
  SlidersHorizontal,
  CalendarDays,
  ListOrdered,
  Eye,
  CalendarRange,
  Zap,
  MapPin,
  Building2,
  Box
} from 'lucide-react';
import { ProjectItem, AreaType, COActivityStatus, SAPStatus } from '../types';
import {
  INDONESIAN_MONTHS,
  DAY_NAMES,
  FULL_DAY_NAMES,
  getMonthCalendarDays,
  parseProjectDate
} from '../utils/dateUtils';

interface ProjectCalendarViewProps {
  projects: ProjectItem[];
  onViewDetail: (project: ProjectItem) => void;
  onEditProject: (project: ProjectItem) => void;
  onAddNewProject: () => void;
}

type CalendarViewMode = 'grid' | 'timeline' | 'agenda';

export const ProjectCalendarView: FC<ProjectCalendarViewProps> = ({
  projects,
  onViewDetail,
  onEditProject,
  onAddNewProject
}) => {
  // Default to 2026 or 2025 based on data
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const has2026 = projects.some((p) => p.years === 2026);
    return has2026 ? 2026 : 2025;
  });

  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(() => {
    // Check if current month in real time, otherwise first month with data
    const now = new Date();
    return now.getMonth();
  });

  const [viewMode, setViewMode] = useState<CalendarViewMode>('grid');

  // Filters inside calendar
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterArea, setFilterArea] = useState<string>('all');
  const [filterCO, setFilterCO] = useState<string>('all');
  const [filterSAP, setFilterSAP] = useState<string>('all');

  // Modal / drawer state for a specific clicked day in the grid
  const [selectedDayProjects, setSelectedDayProjects] = useState<{
    dateFormatted: string;
    items: ProjectItem[];
  } | null>(null);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (filterArea !== 'all' && p.area !== filterArea) return false;
      if (filterCO !== 'all' && p.coActivity !== filterCO) return false;
      if (filterSAP !== 'all') {
        if (filterSAP === 'Approval Release' || filterSAP === 'UP') {
          if (p.sap !== 'Approval Release' && p.sap !== 'UP') return false;
        } else if (filterSAP === 'Not Yet' || filterSAP === 'NY') {
          if (p.sap !== 'Not Yet' && p.sap !== 'NY') return false;
        } else if (p.sap !== filterSAP) {
          return false;
        }
      }

      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const mDef = p.projectDefinition?.toLowerCase().includes(q);
        const mDesc = p.projectDescription?.toLowerCase().includes(q);
        const mVendor = p.vendorName?.toLowerCase().includes(q);
        const mRemarks = p.updateRemarks?.toLowerCase().includes(q);
        if (!mDef && !mDesc && !mVendor && !mRemarks) return false;
      }
      return true;
    });
  }, [projects, filterArea, filterCO, filterSAP, searchTerm]);

  // Map each project to parsed date info
  const parsedProjects = useMemo(() => {
    return filteredProjects.map((p) => ({
      project: p,
      dateInfo: parseProjectDate(p)
    }));
  }, [filteredProjects]);

  // Month navigation
  const handlePrevMonth = () => {
    if (selectedMonthIndex === 0) {
      setSelectedMonthIndex(11);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonthIndex((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonthIndex === 11) {
      setSelectedMonthIndex(0);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonthIndex((prev) => prev + 1);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setSelectedYear(now.getFullYear());
    setSelectedMonthIndex(now.getMonth());
  };

  // Days matrix for the current year & month
  const calendarDays = useMemo(() => {
    return getMonthCalendarDays(selectedYear, selectedMonthIndex);
  }, [selectedYear, selectedMonthIndex]);

  // Projects in the selected Month (both specific day dates and general month pool)
  const projectsInSelectedMonth = useMemo(() => {
    return parsedProjects.filter((item) => {
      return (
        item.dateInfo.year === selectedYear &&
        item.dateInfo.monthIndex === selectedMonthIndex
      );
    });
  }, [parsedProjects, selectedYear, selectedMonthIndex]);

  // Statistics for selected Month
  const monthStats = useMemo(() => {
    const total = projectsInSelectedMonth.length;
    let done = 0;
    let onGoing = 0;
    let notYet = 0;
    let sapUp = 0;
    let totalLength = 0;
    let planPhase = 0;
    let phaseDone = 0;

    projectsInSelectedMonth.forEach(({ project }) => {
      if (project.coActivity === 'Done') done++;
      else if (project.coActivity === 'On Going') onGoing++;
      else notYet++;

      if (project.sap === 'UP') sapUp++;
      if (project.material?.panjangRelokasi) {
        totalLength += project.material.panjangRelokasi;
      }
      planPhase += project.planPhaseFO || 0;
      phaseDone += project.phaseCompletedFO || 0;
    });

    const completionRate = planPhase > 0 ? Math.round((phaseDone / planPhase) * 100) : 0;

    return {
      total,
      done,
      onGoing,
      notYet,
      sapUp,
      totalLength,
      completionRate
    };
  }, [projectsInSelectedMonth]);

  // Helper to get projects for a specific day cell
  const getProjectsForDay = (year: number, monthIndex: number, dayNumber: number) => {
    return parsedProjects.filter((item) => {
      return (
        item.dateInfo.year === year &&
        item.dateInfo.monthIndex === monthIndex &&
        item.dateInfo.day === dayNumber
      );
    });
  };

  // Projects in selected month without explicit day number (General Monthly Allocation)
  const monthlyPoolProjects = useMemo(() => {
    return projectsInSelectedMonth.filter((item) => item.dateInfo.day === null);
  }, [projectsInSelectedMonth]);

  const currentMonthName = INDONESIAN_MONTHS[selectedMonthIndex]?.full || '';

  return (
    <div id="project-calendar-view" className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/90 backdrop-blur-xl p-5 rounded-3xl border border-slate-800 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 flex items-center justify-center">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Kalender Pelaksanaan Proyek
              </span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">
                Jadwal & Target Relokasi
              </span>
            </div>
            <h2 className="text-xl font-black text-white tracking-tight mt-0.5">
              Timeline & Kalender Relokasi Kabel
            </h2>
          </div>
        </div>

        {/* View Mode Toggle & Add Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Buttons */}
          <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              id="cal-mode-grid"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Grid Bulanan</span>
            </button>

            <button
              id="cal-mode-timeline"
              onClick={() => setViewMode('timeline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                viewMode === 'timeline'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span>Roadmap 12 Bulan</span>
            </button>

            <button
              id="cal-mode-agenda"
              onClick={() => setViewMode('agenda')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                viewMode === 'agenda'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Agenda & Target</span>
            </button>
          </div>

          <button
            onClick={onAddNewProject}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Tambah Jadwal Proyek</span>
          </button>
        </div>
      </div>

      {/* Month Navigation & Fast Jump Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-800">
        {/* Previous / Next Month Navigator */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            title="Bulan Sebelumnya"
            className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 transition hover:border-slate-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
            <CalendarIcon className="w-4 h-4 text-indigo-400" />
            <span className="font-extrabold text-white text-sm">
              {currentMonthName} {selectedYear}
            </span>
          </div>

          <button
            onClick={handleNextMonth}
            title="Bulan Berikutnya"
            className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 transition hover:border-slate-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleGoToToday}
            className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs font-semibold transition"
          >
            Bulan Ini
          </button>
        </div>

        {/* Quick Month & Year Dropdown Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonthIndex}
            onChange={(e) => setSelectedMonthIndex(Number(e.target.value))}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {INDONESIAN_MONTHS.map((m) => (
              <option key={m.index} value={m.index}>
                {m.full}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value={2025}>Tahun 2025</option>
            <option value={2026}>Tahun 2026</option>
            <option value={2027}>Tahun 2027</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari Project Definition, Deskripsi, Vendor, Lokasi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Semua Area</option>
            <option value="Jabo 1">Jabo 1</option>
            <option value="Jabo 2">Jabo 2</option>
            <option value="Jabo 3">Jabo 3</option>
          </select>

          <select
            value={filterCO}
            onChange={(e) => setFilterCO(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Semua Status CO</option>
            <option value="Done">Done</option>
            <option value="On Going">On Going</option>
            <option value="Not Yet">Not Yet</option>
          </select>

          <select
            value={filterSAP}
            onChange={(e) => setFilterSAP(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
          >
            <option value="all">Semua SAP</option>
            <option value="Not Yet">Not Yet</option>
            <option value="Submit">Submit</option>
            <option value="Approval Release">Approval Release</option>
          </select>
        </div>
      </div>

      {/* Month Statistics Pulse Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-indigo-500/20">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
            Target Bulan Ini
          </span>
          <span className="text-xl font-black text-white mt-1 block">
            {monthStats.total}{' '}
            <span className="text-xs font-normal text-slate-400">Proyek</span>
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/20">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
            Selesai (Done)
          </span>
          <span className="text-xl font-black text-emerald-400 mt-1 block">
            {monthStats.done}{' '}
            <span className="text-xs font-normal text-slate-400">Proyek</span>
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-amber-500/20">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
            Sedang Berjalan
          </span>
          <span className="text-xl font-black text-amber-400 mt-1 block">
            {monthStats.onGoing}{' '}
            <span className="text-xs font-normal text-slate-400">Proyek</span>
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-rose-500/20">
          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block">
            Belum Dimulai
          </span>
          <span className="text-xl font-black text-rose-400 mt-1 block">
            {monthStats.notYet}{' '}
            <span className="text-xs font-normal text-slate-400">Proyek</span>
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-blue-500/20">
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
            Kesiapan SAP UP
          </span>
          <span className="text-xl font-black text-blue-400 mt-1 block">
            {monthStats.sapUp}{' '}
            <span className="text-xs font-normal text-slate-400">UP</span>
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-purple-500/20">
          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">
            Total Jalur FO
          </span>
          <span className="text-xl font-black text-purple-400 mt-1 block">
            {(monthStats.totalLength / 1000).toFixed(1)}{' '}
            <span className="text-xs font-normal text-slate-400">KM</span>
          </span>
        </div>
      </div>

      {/* VIEW MODE 1: GRID BULANAN */}
      {viewMode === 'grid' && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl">
            {/* Days of Week Header */}
            <div className="grid grid-cols-7 border-b border-slate-800 bg-slate-950 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              {DAY_NAMES.map((day, idx) => (
                <div key={day} className="py-3 px-2">
                  <span className="hidden sm:inline">{FULL_DAY_NAMES[idx]}</span>
                  <span className="sm:hidden">{day}</span>
                </div>
              ))}
            </div>

            {/* Calendar Days Matrix */}
            <div className="grid grid-cols-7 divide-x divide-y divide-slate-800/70 bg-slate-950/40">
              {calendarDays.map((cell) => {
                const dayProjects = getProjectsForDay(cell.year, cell.monthIndex, cell.dayNumber);
                const hasProjects = dayProjects.length > 0;

                return (
                  <div
                    key={cell.dateKey}
                    className={`min-h-[110px] sm:min-h-[130px] p-1.5 sm:p-2 flex flex-col justify-between transition ${
                      cell.isCurrentMonth ? 'bg-slate-900/50' : 'bg-slate-950/80 opacity-40'
                    } ${cell.isToday ? 'ring-2 ring-indigo-500/60 ring-inset bg-indigo-950/20' : ''}`}
                  >
                    {/* Day Number Header */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          cell.isToday
                            ? 'w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30'
                            : cell.isCurrentMonth
                            ? 'text-slate-300'
                            : 'text-slate-600'
                        }`}
                      >
                        {cell.dayNumber}
                      </span>

                      {hasProjects && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                          {dayProjects.length}
                        </span>
                      )}
                    </div>

                    {/* Scheduled Projects Chips inside Day */}
                    <div className="mt-1 space-y-1 flex-1 overflow-hidden">
                      {dayProjects.slice(0, 2).map(({ project }) => {
                        const isDone = project.coActivity === 'Done';
                        const isOngoing = project.coActivity === 'On Going';

                        return (
                          <button
                            key={project.id}
                            onClick={() => onViewDetail(project)}
                            title={`${project.projectDefinition} - ${project.projectDescription} (${project.coActivity})`}
                            className={`w-full text-left p-1 rounded-lg border text-[10px] font-medium transition block truncate ${
                              isDone
                                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900'
                                : isOngoing
                                ? 'bg-amber-950/80 text-amber-300 border-amber-500/40 hover:bg-amber-900'
                                : 'bg-rose-950/80 text-rose-300 border-rose-500/40 hover:bg-rose-900'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold">{project.projectDefinition}</span>
                              <span className="text-[9px] opacity-75">{project.area.replace('Jabo ', 'Z')}</span>
                            </div>
                            <div className="text-[9px] text-slate-400 truncate mt-0.5">
                              {project.projectDescription}
                            </div>
                          </button>
                        );
                      })}

                      {dayProjects.length > 2 && (
                        <button
                          onClick={() =>
                            setSelectedDayProjects({
                              dateFormatted: `${cell.dayNumber} ${INDONESIAN_MONTHS[cell.monthIndex]?.full} ${cell.year}`,
                              items: dayProjects.map((dp) => dp.project)
                            })
                          }
                          className="w-full text-center py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 text-[10px] font-bold transition"
                        >
                          +{dayProjects.length - 2} Lainnya
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Pool / Unspecified Date Projects */}
          {monthlyPoolProjects.length > 0 && (
            <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Proyek Terjadwal di Bulan {currentMonthName} {selectedYear} ({monthlyPoolProjects.length} Proyek)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Daftar proyek dengan alokasi pelaksanaan bulan berjalan
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {monthlyPoolProjects.map(({ project, dateInfo }) => {
                  const isDone = project.coActivity === 'Done';
                  const isOngoing = project.coActivity === 'On Going';

                  return (
                    <div
                      key={project.id}
                      className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-indigo-500/50 transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-indigo-400 text-xs">
                            {project.projectDefinition}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isDone
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : isOngoing
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            }`}
                          >
                            {project.coActivity}
                          </span>
                        </div>

                        <h4 className="text-xs font-semibold text-slate-200 mt-1 line-clamp-2">
                          {project.projectDescription}
                        </h4>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-2">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-500" />
                            {project.area}
                          </span>
                          <span>•</span>
                          <span className="truncate max-w-[140px]">{project.vendorName || '-'}</span>
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="text-[11px]">
                          <span className="text-slate-400">Phase FO: </span>
                          <span className="font-bold text-slate-200">
                            {project.phaseCompletedFO}/{project.planPhaseFO}
                          </span>
                        </div>
                        <button
                          onClick={() => onViewDetail(project)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold transition"
                        >
                          Detail
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: ROADMAP 12 BULAN (YEARLY MATRIX) */}
      {viewMode === 'timeline' && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Roadmap Pelaksanaan Relokasi Sepanjang Tahun {selectedYear}
                </h3>
                <p className="text-xs text-slate-400">
                  Ringkasan alokasi jadwal proyek per bulan dari Januari hingga Desember {selectedYear}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {INDONESIAN_MONTHS.map((m) => {
                const monthProjects = parsedProjects.filter((item) => {
                  return (
                    item.dateInfo.year === selectedYear &&
                    item.dateInfo.monthIndex === m.index
                  );
                });

                const count = monthProjects.length;
                let doneCount = 0;
                let totalMeters = 0;
                monthProjects.forEach(({ project }) => {
                  if (project.coActivity === 'Done') doneCount++;
                  if (project.material?.panjangRelokasi) {
                    totalMeters += project.material.panjangRelokasi;
                  }
                });

                const percent = count > 0 ? Math.round((doneCount / count) * 100) : 0;
                const isCurrent =
                  selectedMonthIndex === m.index &&
                  selectedYear === new Date().getFullYear();

                return (
                  <div
                    key={m.index}
                    onClick={() => {
                      setSelectedMonthIndex(m.index);
                      setViewMode('grid');
                    }}
                    className={`p-4 rounded-2xl border transition cursor-pointer hover:scale-[1.02] ${
                      isCurrent
                        ? 'bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/10'
                        : 'bg-slate-950/90 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">{m.full}</span>
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-full ${
                          count > 0
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {count} Proyek
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Realisasi Selesai:</span>
                        <span className="font-bold text-emerald-400">{percent}% ({doneCount}/{count})</span>
                      </div>
                      <div className="mt-1.5 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Jalur: <b className="text-slate-200">{totalMeters.toLocaleString()} m</b></span>
                      <span className="text-indigo-400 font-bold flex items-center gap-0.5 hover:underline">
                        Buka Grid <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE 3: AGENDA & MILESTONE LIST */}
      {viewMode === 'agenda' && (
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Daftar Agenda & Target Proyek ({filteredProjects.length} Proyek)
                </h3>
                <p className="text-xs text-slate-400">
                  Daftar kronologis target tanggal selesai dan progres lapangan
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80">
              {parsedProjects.length === 0 ? (
                <div className="py-12 text-center text-slate-500">
                  Tidak ada proyek yang sesuai dengan kriteria filter.
                </div>
              ) : (
                parsedProjects.map(({ project, dateInfo }) => {
                  const isDone = project.coActivity === 'Done';
                  const isOngoing = project.coActivity === 'On Going';

                  return (
                    <div
                      key={project.id}
                      className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/30 px-3 rounded-2xl transition"
                    >
                      {/* Left: Date Badge & Identifiers */}
                      <div className="flex items-start gap-3.5">
                        <div className="p-2.5 rounded-2xl bg-indigo-950/80 text-indigo-400 border border-indigo-500/30 flex flex-col items-center justify-center min-w-[64px]">
                          <CalendarIcon className="w-4 h-4 mb-0.5" />
                          <span className="text-xs font-black text-white">{dateInfo.formatted}</span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-indigo-400 text-xs">
                              {project.projectDefinition}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold">
                              {project.area}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                isDone
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  : isOngoing
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                              }`}
                            >
                              {project.coActivity}
                            </span>
                          </div>

                          <h4 className="text-sm font-semibold text-slate-100 mt-1">
                            {project.projectDescription}
                          </h4>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1.5">
                            <span>Vendor: <b className="text-slate-200">{project.vendorName || '-'}</b></span>
                            <span>•</span>
                            <span>SAP: <b className={project.sap === 'UP' ? 'text-emerald-400' : 'text-rose-400'}>{project.sap}</b></span>
                            <span>•</span>
                            <span>FO Phase: <b className="text-indigo-300">{project.phaseCompletedFO}/{project.planPhaseFO} Phase</b></span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center">
                        <button
                          onClick={() => onViewDetail(project)}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                        >
                          Lihat Detail
                        </button>
                        <button
                          onClick={() => onEditProject(project)}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold border border-indigo-500/30 transition"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL / POPUP: PROJECTS FOR SELECTED DAY */}
      {selectedDayProjects && (
        <div
          id="day-projects-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div className="relative w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <CalendarIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">
                  Jadwal Proyek - {selectedDayProjects.dateFormatted}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDayProjects(null)}
                className="p-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto space-y-2.5 pr-1">
              {selectedDayProjects.items.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-indigo-400 text-xs">
                        {p.projectDefinition}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {p.area}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          p.coActivity === 'Done'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : p.coActivity === 'On Going'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {p.coActivity}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-200 mt-1 line-clamp-1">
                      {p.projectDescription}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Vendor: {p.vendorName || '-'} • Phase FO: {p.phaseCompletedFO}/{p.planPhaseFO}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedDayProjects(null);
                      onViewDetail(p);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition whitespace-nowrap"
                  >
                    Buka
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedDayProjects(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
