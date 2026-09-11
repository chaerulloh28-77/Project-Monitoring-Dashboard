import React, { FC, useState, useMemo } from 'react';
import {
  CalendarRange,
  Clock,
  Filter,
  Search,
  CheckCircle2,
  AlertTriangle,
  Flame,
  TrendingUp,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Plus,
  RotateCcw,
  Sparkles,
  MapPin,
  Building2,
  Ruler,
  Maximize2,
  Minimize2,
  Calendar,
  Layers,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ProjectItem, AreaType, PriorityLevel } from '../types';
import {
  getProjectScheduleSpan,
  generateTimelineRange,
  getBarCoordinates,
  getTodayMarkerPosition,
  ProjectScheduleSpan
} from '../utils/scheduleUtils';
import { formatCableLength } from '../utils/materialUtils';

interface TimelineScheduleViewProps {
  projects: ProjectItem[];
  onViewDetail: (project: ProjectItem) => void;
  onEditProject: (project: ProjectItem) => void;
  onAddNewProject: () => void;
  onUpdateProgress?: (id: string, progress: number) => void;
}

type ZoomLevel = 'compact' | 'monthly' | 'weekly';
type YearFilter = 'all' | '2025' | '2026';

export const TimelineScheduleView: FC<TimelineScheduleViewProps> = ({
  projects,
  onViewDetail,
  onEditProject,
  onAddNewProject,
  onUpdateProgress
}) => {
  // Timeline view controls
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>('monthly');
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [showTodayMarker, setShowTodayMarker] = useState<boolean>(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [areaFilter, setAreaFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');
  const [vendorFilter, setVendorFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date' | 'progress' | 'priority' | 'id'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Hovered project tooltip state
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);

  // Expanded row id for quick inline progress editor
  const [quickEditId, setQuickEditId] = useState<string | null>(null);

  // Calculate year boundaries based on filter
  const startYear = yearFilter === '2026' ? 2026 : 2025;
  const endYear = yearFilter === '2025' ? 2025 : 2026;

  // Extract unique vendors for filter dropdown
  const vendorList = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.vendorName) set.add(p.vendorName);
    });
    return Array.from(set).sort();
  }, [projects]);

  // Filter projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      // Year filter
      if (yearFilter !== 'all' && String(p.years) !== yearFilter) {
        return false;
      }

      // Search keyword
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchId = p.id?.toLowerCase().includes(q);
        const matchDef = p.projectDefinition?.toLowerCase().includes(q);
        const matchDesc = p.projectDescription?.toLowerCase().includes(q);
        const matchVendor = p.vendorName?.toLowerCase().includes(q);
        const matchRemarks = p.updateRemarks?.toLowerCase().includes(q);
        if (!matchId && !matchDef && !matchDesc && !matchVendor && !matchRemarks) {
          return false;
        }
      }

      // Area filter
      if (areaFilter && p.area !== areaFilter) return false;

      // Vendor filter
      if (vendorFilter && p.vendorName !== vendorFilter) return false;

      // Status filter
      if (statusFilter) {
        if (statusFilter === 'Closed' && p.projectStatus !== 'Closed') return false;
        if (statusFilter === 'Open' && p.projectStatus !== 'Open') return false;
        if (statusFilter === 'Done' && p.coActivity !== 'Done') return false;
        if (statusFilter === 'On Going' && p.coActivity !== 'On Going') return false;
        if (statusFilter === 'Progress' && p.civilWork !== 'Progress') return false;
      }

      return true;
    });
  }, [projects, yearFilter, searchTerm, areaFilter, vendorFilter, statusFilter]);

  // Compute live project schedule spans
  const projectSpans: ProjectScheduleSpan[] = useMemo(() => {
    const list = filteredProjects.map((p) => getProjectScheduleSpan(p));

    // Priority filter (if selected)
    const afterPriority = priorityFilter
      ? list.filter((s) => s.priorityInfo.level === priorityFilter)
      : list;

    // Sorting
    return [...afterPriority].sort((a, b) => {
      if (sortBy === 'date') {
        const timeA = a.endDate.getTime();
        const timeB = b.endDate.getTime();
        return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
      }
      if (sortBy === 'progress') {
        return sortOrder === 'asc' ? a.progress - b.progress : b.progress - a.progress;
      }
      if (sortBy === 'priority') {
        const weight: Record<PriorityLevel, number> = { P1: 1, P2: 2, P3: 3 };
        const wA = weight[a.priorityInfo.level] || 99;
        const wB = weight[b.priorityInfo.level] || 99;
        return sortOrder === 'asc' ? wA - wB : wB - wA;
      }
      // ID
      return sortOrder === 'asc'
        ? a.project.projectDefinition.localeCompare(b.project.projectDefinition)
        : b.project.projectDefinition.localeCompare(a.project.projectDefinition);
    });
  }, [filteredProjects, priorityFilter, sortBy, sortOrder]);

  // Generate dynamic timeline range & columns
  const timelineData = useMemo(() => {
    return generateTimelineRange(projects, startYear, endYear);
  }, [projects, startYear, endYear]);

  // Calculate today's position
  const todayMarkerPercent = useMemo(() => {
    return getTodayMarkerPosition(timelineData.minDate, timelineData.maxDate);
  }, [timelineData]);

  // Summary Metrics
  const summary = useMemo(() => {
    let overdueCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;
    let totalProgressSum = 0;

    projectSpans.forEach((span) => {
      totalProgressSum += span.progress;
      if (span.statusCategory === 'completed') completedCount++;
      else if (span.statusCategory === 'overdue') overdueCount++;
      else if (span.statusCategory === 'in_progress') inProgressCount++;
    });

    const avgProgress = projectSpans.length > 0
      ? Math.round(totalProgressSum / projectSpans.length)
      : 0;

    return {
      total: projectSpans.length,
      overdue: overdueCount,
      inProgress: inProgressCount,
      completed: completedCount,
      avgProgress
    };
  }, [projectSpans]);

  // Timeline Container Width based on Zoom level
  const timelineCanvasWidthClass = useMemo(() => {
    if (zoomLevel === 'weekly') return 'min-w-[2800px]';
    if (zoomLevel === 'monthly') return 'min-w-[1600px]';
    return 'min-w-full'; // compact
  }, [zoomLevel]);

  return (
    <div
      id="timeline-schedule-view"
      className="space-y-5 animate-in fade-in duration-200"
    >
      {/* 1. Header Banner & Executive KPI Summary */}
      <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/30">
                <CalendarRange className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                <span>Timeline Schedule & Gantt Chart</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                Live Reactive Mode
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-3xl">
              Pemetaan visual jadwal pelaksanaan proyek relokasi fiber optic & coaxial. Balok waktu (Gantt) terintegrasi langsung dengan Dateline pemutusan dan Progress Konstruksi (%) secara real-time.
            </p>
          </div>

          {/* Top Actions: Add Project & Zoom Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Zoom Controls */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setZoomLevel('weekly')}
                title="Tampilan Detail Mingguan (Weekly)"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                  zoomLevel === 'weekly'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mingguan</span>
              </button>
              <button
                onClick={() => setZoomLevel('monthly')}
                title="Tampilan Standar Bulanan (Monthly)"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                  zoomLevel === 'monthly'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Bulanan</span>
              </button>
              <button
                onClick={() => setZoomLevel('compact')}
                title="Tampilan Pas Layar (Compact / Fit All)"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                  zoomLevel === 'compact'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ZoomOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Fit Layar</span>
              </button>
            </div>

            <button
              onClick={onAddNewProject}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Input Proyek</span>
            </button>
          </div>
        </div>

        {/* 5 Dynamic Live KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2">
          {/* Card 1: Total Proyek */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              Total Terjadwal
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-white">{summary.total}</span>
              <span className="text-[10px] text-slate-500 font-medium">Proyek</span>
            </div>
          </div>

          {/* Card 2: Overdue / P1 Merah */}
          <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-800/30 space-y-1">
            <span className="text-[11px] font-bold text-rose-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              Overdue / Kritis (P1)
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-rose-300">{summary.overdue}</span>
              <span className="text-[10px] text-rose-400/80 font-bold">Perlu Tindakan</span>
            </div>
          </div>

          {/* Card 3: On Going / P2 Kuning */}
          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/30 space-y-1">
            <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Sedang Berjalan (P2)
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-amber-300">{summary.inProgress}</span>
              <span className="text-[10px] text-amber-400/80 font-medium">On Progress</span>
            </div>
          </div>

          {/* Card 4: Selesai / 100% Hijau */}
          <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/30 space-y-1">
            <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Selesai / 100%
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-emerald-300">{summary.completed}</span>
              <span className="text-[10px] text-emerald-400/80 font-bold">Done</span>
            </div>
          </div>

          {/* Card 5: Rata-rata Progres Konstruksi */}
          <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-800/30 space-y-1 col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-blue-300 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              Rata-rata Progres
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-blue-300">{summary.avgProgress}%</span>
              <span className="text-[10px] text-blue-400/80 font-bold">Civil Work</span>
            </div>
          </div>
        </div>

        {/* 2. Quick Filters & Timeline Settings Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 pt-1 border-t border-slate-800/80">
          {/* Search */}
          <div className="md:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari Project ID, Vendor, Deskripsi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Year Range Tabs */}
          <div className="md:col-span-3 flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setYearFilter('all')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                yearFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Semua (25-26)
            </button>
            <button
              onClick={() => setYearFilter('2025')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                yearFilter === '2025'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              2025
            </button>
            <button
              onClick={() => setYearFilter('2026')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                yearFilter === '2026'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              2026
            </button>
          </div>

          {/* Area Filter */}
          <div className="md:col-span-2">
            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="">Semua Area</option>
              <option value="Jabo 1">Jabo 1</option>
              <option value="Jabo 2">Jabo 2</option>
              <option value="Jabo 3">Jabo 3</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-semibold"
            >
              <option value="">Semua Prioritas</option>
              <option value="P1">🔴 P1 - Kritis</option>
              <option value="P2">🟡 P2 - Sedang</option>
              <option value="P3">🟢 P3 - Normal</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="date">Urutkan: Dateline</option>
              <option value="progress">Urutkan: Progress %</option>
              <option value="priority">Urutkan: Prioritas</option>
              <option value="id">Urutkan: Project ID</option>
            </select>
          </div>
        </div>

        {/* Legend / Panduan Status Gantt Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-300">Panduan Warna:</span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-r from-rose-600 to-rose-400 border border-rose-500" />
              <span>Overdue / Prioritas P1 (Merah)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-r from-amber-500 to-yellow-400 border border-amber-500" />
              <span>Sedang Berjalan / P2 (Kuning)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-r from-emerald-500 to-teal-400 border border-emerald-500" />
              <span>Selesai 100% / Closed (Hijau)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-r from-blue-600 to-cyan-400 border border-indigo-500" />
              <span>Terjadwal / On Plan (Biru)</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-300">
              <input
                type="checkbox"
                checked={showTodayMarker}
                onChange={(e) => setShowTodayMarker(e.target.checked)}
                className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer"
              />
              <span>Tandai Garis "Hari Ini"</span>
            </label>
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE GANTT CHART MAIN CONTAINER */}
      <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
        {projectSpans.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <AlertTriangle className="w-10 h-10 text-amber-500/60 mx-auto" />
            <p className="text-sm font-medium text-slate-300">
              Tidak ada proyek yang sesuai dengan filter timeline saat ini.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setAreaFilter('');
                setPriorityFilter('');
                setVendorFilter('');
                setStatusFilter('');
                setYearFilter('all');
              }}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs rounded-xl text-slate-200 font-semibold transition"
            >
              Reset Semua Filter Timeline
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row overflow-x-auto">
            {/* ============================================================ */}
            {/* COLUMN A (LEFT): FIXED PROJECT LIST (Y-AXIS METADATA)         */}
            {/* ============================================================ */}
            <div className="w-full lg:w-[340px] xl:w-[380px] flex-shrink-0 bg-slate-950/80 border-r border-slate-800 divide-y divide-slate-800/80 z-20">
              {/* Header */}
              <div className="h-16 px-4 flex items-center justify-between bg-slate-950 font-bold text-xs text-slate-400 uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-indigo-400" />
                  <span>Daftar Proyek ({projectSpans.length})</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Progress (%)</span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-slate-800/60">
                {projectSpans.map((span) => {
                  const p = span.project;
                  const isHovered = hoveredProjectId === p.id;
                  const isQuickEdit = quickEditId === p.id;

                  return (
                    <div
                      key={p.id}
                      onMouseEnter={() => setHoveredProjectId(p.id)}
                      onMouseLeave={() => setHoveredProjectId(null)}
                      className={`h-20 px-3.5 py-2 flex flex-col justify-between transition-colors ${
                        isHovered ? 'bg-slate-800/60' : 'hover:bg-slate-900/50'
                      }`}
                    >
                      {/* Top row: Project ID & Priority */}
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          <button
                            onClick={() => onViewDetail(p)}
                            className="font-mono font-bold text-blue-400 hover:underline truncate text-xs text-left"
                            title={`${p.projectDefinition} - Klik untuk detail lengkap`}
                          >
                            {p.projectDefinition}
                          </button>
                          <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold flex-shrink-0">
                            {p.area}
                          </span>
                        </div>

                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold flex-shrink-0 flex items-center gap-1 ${span.priorityInfo.badgeClass}`}
                          title={`Prioritas ${span.priorityInfo.level}: ${span.priorityInfo.reason}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${span.priorityInfo.dotClass}`} />
                          <span>{span.priorityInfo.level}</span>
                        </span>
                      </div>

                      {/* Middle row: Vendor & Dateline String */}
                      <div className="flex items-center justify-between text-[11px] text-slate-400 gap-1">
                        <span
                          className="truncate max-w-[170px] text-slate-300 font-medium"
                          title={`Vendor: ${p.vendorName || '-'}`}
                        >
                          {p.vendorName || '-'}
                        </span>
                        <span
                          className="text-[10px] font-mono text-slate-400 flex-shrink-0"
                          title={`Dateline: ${span.datelineInfo.fullDateString}`}
                        >
                          {span.datelineInfo.dateString}
                        </span>
                      </div>

                      {/* Bottom row: Interactive Progress Slider / Fast Adjuster */}
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex-1 flex items-center gap-1.5">
                          <span className={`font-mono text-[10px] font-bold ${span.progressStyle.textClass}`}>
                            {span.progress}%
                          </span>
                          <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${span.progressStyle.gradientClass}`}
                              style={{ width: `${span.progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Quick Action Buttons */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {onUpdateProgress && (
                            <div className="flex items-center gap-0.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextProg = Math.max(0, span.progress - 10);
                                  onUpdateProgress(p.id, nextProg);
                                }}
                                title="Kurangi Progress (-10%)"
                                className="px-1 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-[9px] font-mono font-bold"
                              >
                                -10
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextProg = Math.min(100, span.progress + 10);
                                  onUpdateProgress(p.id, nextProg);
                                }}
                                title="Tambah Progress (+10%)"
                                className="px-1 py-0.5 rounded bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 text-[9px] font-mono font-bold"
                              >
                                +10
                              </button>
                            </div>
                          )}

                          <button
                            onClick={() => onViewDetail(p)}
                            title="Lihat Detail"
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                          >
                            <Eye className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => onEditProject(p)}
                            title="Edit Project"
                            className="p-1 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-300"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ============================================================ */}
            {/* COLUMN B (RIGHT): HORIZONTALLY SCROLLABLE GANTT CANVAS       */}
            {/* ============================================================ */}
            <div className="flex-1 overflow-x-auto relative">
              <div className={`${timelineCanvasWidthClass} relative min-h-full select-none`}>
                {/* 1. Sticky Top Time Axis Header (Months + Weeks) */}
                <div className="sticky top-0 z-30 bg-slate-950 border-b border-slate-800 shadow-md">
                  {/* Month Tier */}
                  <div className="h-9 flex border-b border-slate-800/80">
                    {timelineData.months.map((m) => (
                      <div
                        key={m.key}
                        className="flex-1 px-2 flex items-center justify-center font-bold text-xs text-slate-300 border-r border-slate-800/80 bg-slate-900/60"
                      >
                        <span className="truncate">{m.shortName}</span>
                      </div>
                    ))}
                  </div>

                  {/* Week / Sub-tier */}
                  <div className="h-7 flex text-[10px] text-slate-400 bg-slate-950 font-mono">
                    {timelineData.months.map((m) => (
                      <div key={`weeks-${m.key}`} className="flex-1 flex border-r border-slate-800/60">
                        {m.weeks.map((w) => (
                          <div
                            key={w.key}
                            className="flex-1 flex items-center justify-center border-r border-slate-800/40 text-[9px] text-slate-500"
                          >
                            {w.label}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Background Vertical Grid Lines */}
                <div className="absolute inset-0 top-16 pointer-events-none flex">
                  {timelineData.months.map((m) => (
                    <div
                      key={`grid-${m.key}`}
                      className="flex-1 border-r border-slate-800/40 flex"
                    >
                      {m.weeks.map((w) => (
                        <div
                          key={`subgrid-${w.key}`}
                          className="flex-1 border-r border-slate-800/20"
                        />
                      ))}
                    </div>
                  ))}
                </div>

                {/* 3. Today Vertical Indicator Marker */}
                {showTodayMarker && todayMarkerPercent !== null && (
                  <div
                    className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
                    style={{ left: `${todayMarkerPercent}%` }}
                  >
                    <div className="sticky top-14 bg-indigo-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded shadow-lg shadow-indigo-600/50 flex items-center gap-1 z-30 uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      <span>Hari Ini</span>
                    </div>
                    <div className="w-0.5 h-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.8)]" />
                  </div>
                )}

                {/* 4. Gantt Timeline Project Rows */}
                <div className="divide-y divide-slate-800/60 relative z-10">
                  {projectSpans.map((span) => {
                    const p = span.project;
                    const coords = getBarCoordinates(
                      span.startDate,
                      span.endDate,
                      timelineData.minDate,
                      timelineData.maxDate
                    );
                    const isHovered = hoveredProjectId === p.id;

                    return (
                      <div
                        key={`bar-row-${p.id}`}
                        onMouseEnter={() => setHoveredProjectId(p.id)}
                        onMouseLeave={() => setHoveredProjectId(null)}
                        className={`h-20 relative flex items-center px-2 transition-colors ${
                          isHovered ? 'bg-slate-800/40' : 'hover:bg-slate-850/30'
                        }`}
                      >
                        {/* THE DUAL-LAYER GANTT BAR */}
                        <div
                          onClick={() => onViewDetail(p)}
                          className={`absolute h-10 rounded-xl border cursor-pointer transition-all duration-200 overflow-hidden group shadow-lg ${
                            span.barColorClass
                          } ${span.barBorderClass} ${
                            isHovered ? 'ring-2 ring-blue-400 scale-[1.01] z-20' : ''
                          }`}
                          style={{
                            left: `${coords.leftPercent}%`,
                            width: `${coords.widthPercent}%`
                          }}
                        >
                          {/* Inner Progress Fill Bar */}
                          <div
                            className={`absolute top-0 bottom-0 left-0 rounded-l-xl transition-all duration-300 bg-gradient-to-r ${span.fillGradientClass} opacity-85`}
                            style={{ width: `${span.progress}%` }}
                          />

                          {/* Top Highlight Sheen */}
                          <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/10 pointer-events-none" />

                          {/* Content Inside Bar */}
                          <div className="absolute inset-0 px-2.5 flex items-center justify-between text-xs text-white z-10">
                            <div className="flex items-center gap-1.5 overflow-hidden">
                              <span className="font-mono font-black truncate drop-shadow-md text-[11px]">
                                {p.projectDefinition}
                              </span>
                              <span className="text-[10px] text-slate-200 opacity-90 hidden sm:inline truncate">
                                • {p.vendorName || p.area}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 flex-shrink-0 font-mono text-[11px] font-black drop-shadow">
                              <span className="px-1.5 py-0.5 rounded bg-black/40 border border-white/20">
                                {span.progress}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Hover Tooltip for Quick Details */}
                        {isHovered && (
                          <div
                            className="absolute z-50 pointer-events-none bg-slate-950/95 backdrop-blur-md p-3 rounded-xl border border-slate-700 shadow-2xl text-xs space-y-1.5 w-72 animate-in fade-in zoom-in-95 duration-150"
                            style={{
                              left: `${Math.min(80, Math.max(10, coords.leftPercent + coords.widthPercent / 2))}%`,
                              top: '-70px'
                            }}
                          >
                            <div className="flex items-center justify-between gap-1 pb-1 border-b border-slate-800">
                              <span className="font-mono font-bold text-blue-300">
                                {p.projectDefinition}
                              </span>
                              <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${span.priorityInfo.badgeClass}`}>
                                {span.priorityInfo.level} ({span.priorityInfo.reason})
                              </span>
                            </div>

                            <div className="text-slate-300 font-medium text-[11px] truncate">
                              {p.projectDescription || 'Tidak ada deskripsi'}
                            </div>

                            <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 font-mono pt-1">
                              <div>
                                <span>Mulai:</span>{' '}
                                <strong className="text-slate-200">{span.startFormatted}</strong>
                              </div>
                              <div>
                                <span>Dateline:</span>{' '}
                                <strong className="text-amber-300">{span.endFormatted}</strong>
                              </div>
                              <div>
                                <span>Status SAP:</span>{' '}
                                <strong className={p.sap === 'Approval Release' || p.sap === 'UP' ? 'text-emerald-300' : p.sap === 'Submit' ? 'text-blue-300' : 'text-amber-300'}>
                                  {p.sap || 'Not Yet'}
                                </strong>
                              </div>
                              <div>
                                <span>PO Status:</span>{' '}
                                <strong className={p.poStatus === 'Release' || p.poStatus === 'RELEASED' ? 'text-emerald-300' : p.poStatus === 'Approval' ? 'text-purple-300' : p.poStatus === 'Submit' ? 'text-blue-300' : 'text-slate-300'}>
                                  {p.poStatus || 'Not Yet'}
                                </strong>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
