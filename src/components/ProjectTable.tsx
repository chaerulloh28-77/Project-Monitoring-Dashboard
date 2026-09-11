import React, { FC, useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Eye,
  Download,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Package,
  Copy,
  SlidersHorizontal,
  AlertTriangle,
  Flame,
  Calendar,
  TrendingUp,
  LayoutGrid,
  List,
  FileText,
  Building2,
  Ruler,
  Maximize2,
  Minimize2,
  ExternalLink
} from 'lucide-react';
import { ProjectItem, FilterState } from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  formatCableLength,
  getTotalHH,
  getTotalHB,
  getTotalMH,
  getTotalChambers
} from '../utils/materialUtils';
import { calculateProjectPriority } from '../utils/priorityUtils';
import { getProjectDatelineInfo, parseProjectDate, formatDisplayDate } from '../utils/dateUtils';
import { getProgressConstruction, getProgressColorStyles } from '../utils/constructionUtils';

interface ProjectTableProps {
  projects: ProjectItem[];
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onResetFilters: () => void;
  onAddNew: () => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (id: string) => void;
  onViewDetail: (project: ProjectItem) => void;
  onOpenMaterialModal: (project: ProjectItem) => void;
  onOpenExportModal: () => void;
  onDuplicate: (project: ProjectItem) => void;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onBulkDelete: () => void;
}

export const ProjectTable: FC<ProjectTableProps> = ({
  projects,
  filters,
  onFilterChange,
  onResetFilters,
  onAddNew,
  onEdit,
  onDelete,
  onViewDetail,
  onOpenMaterialModal,
  onOpenExportModal,
  onDuplicate,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onBulkDelete
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [sortField, setSortField] = useState<string>('projectDefinition');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // UI Display Controls: Table vs Card Grid view, and Expanded Rows Set
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(new Set());
  const [isCompactDensity, setIsCompactDensity] = useState(true);

  // Toggle single row expansion
  const toggleRowExpansion = (id: string) => {
    setExpandedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Expand or collapse all currently visible rows
  const handleToggleExpandAll = () => {
    if (expandedRowIds.size > 0) {
      setExpandedRowIds(new Set());
    } else {
      const allCurrentIds = new Set(currentRecords.map((p) => p.id));
      setExpandedRowIds(allCurrentIds);
    }
  };

  // Calculate priority counts for quick filter buttons
  const prioritySummary = useMemo(() => {
    let p1 = 0;
    let p2 = 0;
    let p3 = 0;
    projects.forEach((p) => {
      const prio = calculateProjectPriority(p);
      if (prio.level === 'P1') p1++;
      else if (prio.level === 'P2') p2++;
      else p3++;
    });
    return { p1, p2, p3, total: projects.length };
  }, [projects]);

  // Extract unique vendors for filtering
  const vendorList = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.vendorName) set.add(p.vendorName);
    });
    return Array.from(set).sort();
  }, [projects]);

  // Filter projects based on current filter states
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      // Search term
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchId = p.id?.toLowerCase().includes(q);
        const matchDef = p.projectDefinition?.toLowerCase().includes(q);
        const matchDesc = p.projectDescription?.toLowerCase().includes(q);
        const matchVendor = p.vendorName?.toLowerCase().includes(q);
        const matchRemarks = p.updateRemarks?.toLowerCase().includes(q);
        if (!matchId && !matchDef && !matchDesc && !matchVendor && !matchRemarks) {
          return false;
        }
      }

      // Priority filter
      if (filters.priority) {
        const prio = calculateProjectPriority(p);
        if (prio.level !== filters.priority) return false;
      }

      // Area filter
      if (filters.area && p.area !== filters.area) return false;

      // SAP filter
      if (filters.sap) {
        if (filters.sap === 'Approval Release' || filters.sap === 'UP') {
          if (p.sap !== 'Approval Release' && p.sap !== 'UP') return false;
        } else if (filters.sap === 'Not Yet' || filters.sap === 'NY') {
          if (p.sap !== 'Not Yet' && p.sap !== 'NY') return false;
        } else if (p.sap !== filters.sap) {
          return false;
        }
      }

      // PO Status filter
      if (filters.poStatus) {
        if (filters.poStatus === 'Release' || filters.poStatus === 'RELEASED') {
          if (p.poStatus !== 'Release' && p.poStatus !== 'RELEASED') return false;
        } else if (filters.poStatus === 'Not Yet' || filters.poStatus === 'N/A') {
          if (p.poStatus !== 'Not Yet' && p.poStatus !== 'N/A') return false;
        } else if (p.poStatus !== filters.poStatus) {
          return false;
        }
      }

      // Year filter
      if (filters.year && String(p.years) !== filters.year) return false;

      // Project status
      if (filters.projectStatus && p.projectStatus !== filters.projectStatus) return false;

      // CO activity
      if (filters.coActivity && p.coActivity !== filters.coActivity) return false;

      // CO type
      if (filters.coType) {
        if (filters.coType === 'FO' && p.coType !== 'FO') return false;
        if (filters.coType === 'Coax' && p.coType !== 'Coax') return false;
        if (filters.coType === 'Fo & Coax' && p.coType !== 'Fo & Coax') return false;
        if (filters.coType === 'On Plan' && p.coType !== 'On Plan') return false;
      }

      // Vendor filter
      if (filters.vendor && p.vendorName !== filters.vendor) return false;

      // Civil work filter
      if (filters.civilWork && p.civilWork !== filters.civilWork) return false;

      // Cable pull filter
      if (filters.cablePull && p.cablePull !== filters.cablePull) return false;

      return true;
    });
  }, [projects, filters]);

  // Sort projects
  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((a, b) => {
      if (sortField === 'priority') {
        const prioA = calculateProjectPriority(a).level;
        const prioB = calculateProjectPriority(b).level;
        const weight: Record<string, number> = { P1: 1, P2: 2, P3: 3 };
        const valA = weight[prioA] || 99;
        const valB = weight[prioB] || 99;
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }

      if (sortField === 'progressConstruction') {
        const progA = getProgressConstruction(a);
        const progB = getProgressConstruction(b);
        return sortOrder === 'asc' ? progA - progB : progB - progA;
      }

      if (sortField === 'terminationDate') {
        const dateA = parseProjectDate(a);
        const dateB = parseProjectDate(b);
        const scoreA = dateA.year * 10000 + (dateA.monthIndex ?? 0) * 100 + (dateA.day ?? 0);
        const scoreB = dateB.year * 10000 + (dateB.monthIndex ?? 0) * 100 + (dateB.day ?? 0);
        return sortOrder === 'asc' ? scoreA - scoreB : scoreB - scoreA;
      }

      const valA = (a as any)[sortField] ?? '';
      const valB = (b as any)[sortField] ?? '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      return sortOrder === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });
  }, [filteredProjects, sortField, sortOrder]);

  // Pagination calculation
  const totalPages = Math.ceil(sortedProjects.length / itemsPerPage) || 1;
  const currentRecords = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedProjects.slice(start, start + itemsPerPage);
  }, [sortedProjects, currentPage, itemsPerPage]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const isAllCurrentSelected =
    currentRecords.length > 0 && currentRecords.every((p) => selectedIds.includes(p.id));

  return (
    <div
      id="project-table-container"
      className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Header & Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <span>Project Monitoring Master Ledger</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold">
              {filteredProjects.length} filtered / {projects.length} total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Tampilan tabel terpadu satu layar tanpa scroll horizontal dengan sistem accordion detail & text tooltips.
          </p>
        </div>

        {/* Action & View Mode Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Switcher: Table vs Cards */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('table')}
              title="Tampilan Tabel Compact (Fit 1 Layar)"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tabel Compact</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              title="Tampilan Grid Card Responsif"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'cards'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Card Grid</span>
            </button>
          </div>

          {/* Density & Expand All Toggles (Only in table mode) */}
          {viewMode === 'table' && (
            <>
              <button
                onClick={() => setIsCompactDensity(!isCompactDensity)}
                title={isCompactDensity ? 'Ganti ke Jarak Standar' : 'Ganti ke Jarak Padat (Compact)'}
                className={`flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-semibold transition ${
                  isCompactDensity
                    ? 'bg-slate-800 border-slate-700 text-blue-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-[11px] font-mono font-bold">
                  {isCompactDensity ? 'Density: Padat' : 'Density: Standar'}
                </span>
              </button>

              <button
                onClick={handleToggleExpandAll}
                title={expandedRowIds.size > 0 ? 'Tutup Semua Detail Row' : 'Buka Semua Detail Row'}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                {expandedRowIds.size > 0 ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Tutup Semua</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="hidden sm:inline">Buka Semua</span>
                  </>
                )}
              </button>
            </>
          )}

          {selectedIds.length > 0 && (
            <button
              id="btn-bulk-delete"
              onClick={onBulkDelete}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-950/40 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus ({selectedIds.length})</span>
            </button>
          )}

          <button
            id="btn-toggle-advanced-filter"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
              showAdvancedFilters
                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
          </button>

          <button
            id="btn-open-export"
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            id="btn-add-new-project"
            onClick={onAddNew}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Input Proyek</span>
          </button>
        </div>
      </div>

      {/* Priority Summary Quick Filter Chips */}
      <div className="flex flex-wrap items-center gap-2 pt-1 pb-1 border-t border-b border-slate-800/80">
        <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 mr-1">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>Filter Prioritas:</span>
        </span>

        <button
          onClick={() => onFilterChange('priority', '')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
            !filters.priority
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-900/50'
              : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <span>Semua ({prioritySummary.total})</span>
        </button>

        <button
          onClick={() => onFilterChange('priority', filters.priority === 'P1' ? '' : 'P1')}
          title="P1: Status SAP = NY dan bulan target adalah bulan ini"
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
            filters.priority === 'P1'
              ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
              : 'bg-rose-950/30 text-rose-300 border-rose-800/50 hover:bg-rose-900/40 hover:border-rose-600'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span>P1 (Merah)</span>
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-rose-900/80 text-rose-200 border border-rose-700/60">
            {prioritySummary.p1}
          </span>
        </button>

        <button
          onClick={() => onFilterChange('priority', filters.priority === 'P2' ? '' : 'P2')}
          title="P2: Civil = Progress dan CO Activity = On Going"
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
            filters.priority === 'P2'
              ? 'bg-amber-600 text-slate-950 border-amber-400 shadow-md shadow-amber-950/60'
              : 'bg-amber-950/30 text-amber-300 border-amber-800/50 hover:bg-amber-900/40 hover:border-amber-600'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>P2 (Kuning)</span>
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-amber-900/80 text-amber-200 border border-amber-700/60">
            {prioritySummary.p2}
          </span>
        </button>

        <button
          onClick={() => onFilterChange('priority', filters.priority === 'P3' ? '' : 'P3')}
          title="P3: PO = N/A atau bulan target masih tahun depan / reguler"
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
            filters.priority === 'P3'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-950/60'
              : 'bg-emerald-950/30 text-emerald-300 border-emerald-800/50 hover:bg-emerald-900/40 hover:border-emerald-600'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>P3 (Hijau)</span>
          <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-emerald-900/80 text-emerald-200 border border-emerald-700/60">
            {prioritySummary.p3}
          </span>
        </button>
      </div>

      {/* Search and Quick Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        {/* Search input with clean tooltip hint */}
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-table-search"
            type="text"
            placeholder="Cari Project ID, Deskripsi, Vendor, Remarks..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950/70 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
          />
        </div>

        {/* Priority Filter */}
        <div className="md:col-span-2">
          <select
            id="select-filter-priority"
            value={filters.priority || ''}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-semibold"
          >
            <option value="">Semua Prioritas</option>
            <option value="P1">🔴 P1 - Tinggi (Merah)</option>
            <option value="P2">🟡 P2 - Sedang (Kuning)</option>
            <option value="P3">🟢 P3 - Normal (Hijau)</option>
          </select>
        </div>

        {/* Quick Area Filter */}
        <div className="md:col-span-2">
          <select
            id="select-filter-area"
            value={filters.area}
            onChange={(e) => onFilterChange('area', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Area (Jabo 1-3)</option>
            <option value="Jabo 1">Jabo 1</option>
            <option value="Jabo 2">Jabo 2</option>
            <option value="Jabo 3">Jabo 3</option>
          </select>
        </div>

        {/* Quick SAP Filter */}
        <div className="md:col-span-2">
          <select
            id="select-filter-sap"
            value={filters.sap}
            onChange={(e) => onFilterChange('sap', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="">All SAP Status</option>
            <option value="Not Yet">Not Yet</option>
            <option value="Submit">Submit</option>
            <option value="Approval Release">Approval Release</option>
          </select>
        </div>

        {/* Quick Status Filter */}
        <div className="md:col-span-2">
          <select
            id="select-filter-status"
            value={filters.projectStatus}
            onChange={(e) => onFilterChange('projectStatus', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Status Proyek</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Advanced Filter Collapsible Bar */}
      {showAdvancedFilters && (
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 animate-in fade-in duration-200">
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">PO Status</label>
            <select
              id="select-filter-po-status"
              value={filters.poStatus || ''}
              onChange={(e) => onFilterChange('poStatus', e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="">All PO Status</option>
              <option value="Not Yet">Not Yet</option>
              <option value="Submit">Submit</option>
              <option value="Approval">Approval</option>
              <option value="Release">Release</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">CO Activity</label>
            <select
              id="select-filter-co-activity"
              value={filters.coActivity}
              onChange={(e) => onFilterChange('coActivity', e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="">All CO Activity</option>
              <option value="Done">Done</option>
              <option value="On Going">On Going</option>
              <option value="Not Yet">Not Yet</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">CO Type</label>
            <select
              id="select-filter-co-type"
              value={filters.coType}
              onChange={(e) => onFilterChange('coType', e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="">All CO Types</option>
              <option value="FO">FO Only</option>
              <option value="Coax">Coax Only</option>
              <option value="Fo & Coax">FO & Coax</option>
              <option value="On Plan">On Plan</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Vendor Partner</label>
            <select
              id="select-filter-vendor"
              value={filters.vendor}
              onChange={(e) => onFilterChange('vendor', e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="">All Vendors</option>
              {vendorList.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              id="btn-reset-advanced-filter"
              onClick={onResetFilters}
              className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition border border-slate-700"
            >
              Reset Semua Filter
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 1: COMPACT TABLE (FIT 100% SCREEN - ZERO HORIZONTAL SCROLL)           */}
      {/* ========================================================================= */}
      {viewMode === 'table' && (
        <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950/40">
          <table className="w-full table-fixed text-left text-xs text-slate-300">
            <thead className="bg-slate-950/90 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[11px]">
              <tr>
                {/* 1. Checkbox & Expand Toggle (w-12) */}
                <th className="py-2.5 px-2 w-12 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <input
                      type="checkbox"
                      checked={isAllCurrentSelected}
                      onChange={() => {
                        const pageIds = currentRecords.map((p) => p.id);
                        onSelectAll(pageIds);
                      }}
                      className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 cursor-pointer"
                    />
                  </div>
                </th>

                {/* 2. Priority & Dateline (w-24 / 96px) */}
                <th
                  className="py-2.5 px-2 w-24 text-center cursor-pointer hover:text-slate-200"
                  onClick={() => handleSort('priority')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Priority</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>

                {/* 3. Project Definition & Area (w-36 / 144px) */}
                <th
                  className="py-2.5 px-2 w-36 cursor-pointer hover:text-slate-200"
                  onClick={() => handleSort('projectDefinition')}
                >
                  <div className="flex items-center gap-1">
                    <span>Project Def</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>

                {/* 4. Vendor Partner (w-48 / 192px) with Text Truncation */}
                <th
                  className="py-2.5 px-2 w-48 cursor-pointer hover:text-slate-200"
                  onClick={() => handleSort('vendorName')}
                >
                  <div className="flex items-center gap-1">
                    <span>Vendor Partner</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>

                {/* 5. Progress Construction (%) Bar (w-52 / 208px) */}
                <th
                  className="py-2.5 px-2 w-52 text-center cursor-pointer hover:text-slate-200"
                  onClick={() => handleSort('progressConstruction')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <TrendingUp className="w-3 h-3 text-amber-400" />
                    <span>Progress Constr.</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>

                {/* 6. SAP & PO Status (w-24 / 96px) */}
                <th
                  className="py-2.5 px-2 w-24 text-center cursor-pointer hover:text-slate-200"
                  onClick={() => handleSort('sap')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>SAP / PO</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>

                {/* 7. Status Proyek (w-20 / 80px) */}
                <th
                  className="py-2.5 px-2 w-20 text-center cursor-pointer hover:text-slate-200"
                  onClick={() => handleSort('projectStatus')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>

                {/* 8. CRUD Actions (w-28 / 112px) */}
                <th className="py-2.5 px-2 w-28 text-right">
                  <span>Aksi</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {currentRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertTriangle className="w-8 h-8 text-amber-500/60" />
                      <span className="text-sm font-medium">Tidak ada project yang sesuai dengan filter.</span>
                      <button
                        onClick={onResetFilters}
                        className="mt-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg text-slate-300 font-semibold"
                      >
                        Reset Filter
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                currentRecords.map((p) => {
                  const isSelected = selectedIds.includes(p.id);
                  const isExpanded = expandedRowIds.has(p.id);
                  const priorityInfo = calculateProjectPriority(p);
                  const datelineInfo = getProjectDatelineInfo(p);
                  const progress = getProgressConstruction(p);
                  const styleInfo = getProgressColorStyles(progress);
                  const panjang = getPanjangRelokasi(p);
                  const fo = getKebutuhanKabelFO(p);
                  const coax = getKebutuhanKabelCoax(p);

                  // Density padding classes
                  const cellPadding = isCompactDensity ? 'py-1.5 px-2' : 'py-2.5 px-2.5';

                  return (
                    <React.Fragment key={p.id}>
                      {/* PRIMARY COMPACT ROW */}
                      <tr
                        className={`hover:bg-slate-800/50 transition-colors duration-150 cursor-pointer ${
                          isSelected ? 'bg-blue-950/25' : ''
                        } ${isExpanded ? 'bg-slate-850/60 border-l-2 border-l-blue-500' : ''}`}
                        onClick={(e) => {
                          // Prevent toggling row if user clicked directly on an input or button
                          const target = e.target as HTMLElement;
                          if (target.closest('button') || target.closest('input') || target.closest('a')) {
                            return;
                          }
                          toggleRowExpansion(p.id);
                        }}
                      >
                        {/* 1. Selection Checkbox & Accordion Toggle Icon */}
                        <td className={`${cellPadding} text-center`}>
                          <div className="flex items-center justify-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                e.stopPropagation();
                                onToggleSelect(p.id);
                              }}
                              className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 cursor-pointer"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRowExpansion(p.id);
                              }}
                              title={isExpanded ? 'Tutup Detail Akordion' : 'Buka Detail Akordion'}
                              className="text-slate-400 hover:text-blue-400 transition p-0.5"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-blue-400" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* 2. Priority & Dateline Status Pill */}
                        <td className={`${cellPadding} text-center`}>
                          <div className="flex flex-col items-center gap-0.5">
                            <span
                              title={`Prioritas ${priorityInfo.level}: ${priorityInfo.reason} | Dateline: ${datelineInfo.dateString} (${datelineInfo.statusLabel})`}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black transition-all ${priorityInfo.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dotClass} ${
                                  priorityInfo.level === 'P1' ? 'animate-pulse' : ''
                                }`}
                              />
                              <span>{priorityInfo.level}</span>
                            </span>
                            <span
                              className="text-[9px] font-mono font-bold truncate max-w-[85px] text-slate-300"
                              title={`Dateline: ${datelineInfo.dateString} - ${datelineInfo.statusLabel}`}
                            >
                              {datelineInfo.dateString}
                            </span>
                          </div>
                        </td>

                        {/* 3. Project Definition & Area */}
                        <td className={`${cellPadding} overflow-hidden`}>
                          <div className="flex items-center gap-1 truncate">
                            <span
                              className="font-mono font-bold text-blue-400 hover:underline truncate cursor-pointer text-xs"
                              title={`${p.projectDefinition} - Klik baris untuk detail`}
                            >
                              {p.projectDefinition}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 truncate mt-0.5">
                            <span className="font-semibold text-slate-300">{p.area}</span>
                            <span>•</span>
                            <span className="text-slate-500 font-mono">{p.years}</span>
                            {p.months && <span className="text-slate-500 truncate">• {p.months}</span>}
                          </div>
                        </td>

                        {/* 4. Vendor Partner (Truncated with Tooltip) */}
                        <td className={`${cellPadding} overflow-hidden`}>
                          <div
                            className="font-semibold text-slate-200 truncate whitespace-nowrap overflow-hidden text-ellipsis text-xs"
                            title={`Vendor: ${p.vendorName || '-'} | CO Type: ${p.coType}`}
                          >
                            {p.vendorName || '-'}
                          </div>
                          <div
                            className="text-[10px] text-purple-400 flex items-center gap-1 truncate mt-0.5"
                            title={`CO Type: ${p.coType} ${p.material?.nomorMR ? '| MR: ' + p.material.nomorMR : ''}`}
                          >
                            <span className="truncate">{p.coType}</span>
                            {p.material?.nomorMR && (
                              <span className="text-slate-500 font-mono text-[9px] truncate">
                                (MR: {p.material.nomorMR})
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 5. Progress Construction (%) Bar */}
                        <td className={`${cellPadding} overflow-hidden`}>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className={`font-mono text-[11px] font-bold ${styleInfo.textClass}`}>
                                {progress}%
                              </span>
                              <span
                                className={`px-1 py-0.2 rounded text-[9px] font-bold truncate max-w-[70px] ${styleInfo.badgeClass}`}
                                title={`Civil Work: ${p.civilWork || 'Not Yet'}`}
                              >
                                {p.civilWork || (progress === 100 ? 'Done' : progress > 0 ? 'Progress' : 'Not Yet')}
                              </span>
                            </div>
                            <div
                              className={`w-full h-1.5 rounded-full ${styleInfo.trackClass} overflow-hidden p-0.2 border border-slate-800`}
                              title={`Progress Construction: ${progress}%`}
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${styleInfo.gradientClass}`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* 6. SAP & PO Status */}
                        <td className={`${cellPadding} text-center overflow-hidden`}>
                          <div className="flex flex-col items-center gap-0.5">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                p.sap === 'Approval Release' || p.sap === 'UP'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : p.sap === 'Submit'
                                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              }`}
                              title={`SAP: ${p.sap || 'Not Yet'}${p.sapSubmitDate ? ` | Submit: ${formatDisplayDate(p.sapSubmitDate)}` : ''}${p.sapReleaseDate ? ` | Release: ${formatDisplayDate(p.sapReleaseDate)}` : ''}`}
                            >
                              {p.sap === 'Approval Release' ? 'App Release' : p.sap || 'Not Yet'}
                            </span>
                            <span
                              className={`text-[9px] font-mono truncate max-w-[80px] ${
                                p.poStatus === 'Release' || p.poStatus === 'RELEASED'
                                  ? 'text-emerald-300 font-semibold'
                                  : p.poStatus === 'Approval'
                                  ? 'text-purple-300 font-semibold'
                                  : p.poStatus === 'Submit'
                                  ? 'text-blue-300 font-semibold'
                                  : 'text-slate-500'
                              }`}
                              title={`PO: ${p.poStatus || 'Not Yet'}${p.poReleaseDate ? ` | Release: ${formatDisplayDate(p.poReleaseDate)}` : ''}`}
                            >
                              PO: {p.poStatus || 'Not Yet'}
                            </span>
                          </div>
                        </td>

                        {/* 7. Status Proyek */}
                        <td className={`${cellPadding} text-center`}>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                              p.projectStatus === 'Closed'
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                            }`}
                          >
                            {p.projectStatus}
                          </span>
                        </td>

                        {/* 8. CRUD Actions */}
                        <td className={`${cellPadding} text-right`}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              id={`btn-view-${p.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewDetail(p);
                              }}
                              title="Lihat Detail Lengkap (Modal)"
                              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`btn-material-${p.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenMaterialModal(p);
                              }}
                              title="Kelola Material & Kabel"
                              className="p-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 transition border border-purple-500/30"
                            >
                              <Package className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`btn-edit-${p.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onEdit(p);
                              }}
                              title="Edit Project"
                              className="p-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 transition border border-blue-500/30"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`btn-duplicate-${p.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDuplicate(p);
                              }}
                              title="Duplikasi Project"
                              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition hidden sm:inline-flex"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`btn-delete-${p.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(p.id);
                              }}
                              title="Hapus Project"
                              className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition border border-rose-500/30"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* EXPANDABLE ACCORDION ROW (DETAIL DRAWER) */}
                      {isExpanded && (
                        <tr className="bg-slate-950/95 border-y border-blue-500/30 animate-in fade-in duration-200">
                          <td colSpan={8} className="p-4">
                            <div className="space-y-3.5 text-xs">
                              {/* Top Bar: Title & Quick Badges */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-sm text-blue-300">
                                    {p.projectDefinition}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold text-[11px]">
                                    Area: {p.area} ({p.years})
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${priorityInfo.badgeClass}`}>
                                    Prioritas {priorityInfo.level} ({priorityInfo.reason})
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${datelineInfo.badgeClass}`}>
                                    Dateline: {datelineInfo.dateString} ({datelineInfo.statusLabel})
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => onViewDetail(p)}
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition shadow"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Buka Modal Lengkap</span>
                                  </button>
                                </div>
                              </div>

                              {/* 3-Column Detail Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {/* Card 1: Deskripsi & Remarks */}
                                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                                  <div className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                                    <FileText className="w-3.5 h-3.5 text-blue-400" />
                                    <span>Deskripsi & Catatan Lapangan</span>
                                  </div>
                                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                                    <p className="text-slate-200 leading-relaxed text-xs">
                                      {p.projectDescription || <span className="italic text-slate-500">Tidak ada deskripsi.</span>}
                                    </p>
                                  </div>
                                  {p.updateRemarks && (
                                    <div className="text-[11px] text-amber-300/90 bg-amber-950/30 p-2 rounded-lg border border-amber-800/40">
                                      <strong>Remarks:</strong> {p.updateRemarks}
                                    </div>
                                  )}
                                  <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                                    <span>Network Activity:</span>
                                    <span className="font-semibold text-slate-200">{p.networkActivityStatus || '-'}</span>
                                  </div>
                                </div>

                                {/* Card 2: Material & Panjang Relokasi */}
                                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                                      <Ruler className="w-3.5 h-3.5 text-purple-400" />
                                      <span>Spesifikasi Material & Kabel</span>
                                    </div>
                                    <button
                                      onClick={() => onOpenMaterialModal(p)}
                                      className="text-[10px] text-purple-300 hover:underline flex items-center gap-0.5"
                                    >
                                      <Package className="w-3 h-3" />
                                      <span>Edit Material</span>
                                    </button>
                                  </div>

                                  <div className="space-y-1.5 font-mono text-[11px]">
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400 font-sans">Panjang Relokasi:</span>
                                      <span className="font-bold text-indigo-300">{formatCableLength(panjang)}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400 font-sans">Kabel Fiber Optic (FO):</span>
                                      <span className="font-bold text-blue-300">{formatCableLength(fo)}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400 font-sans">Kabel Coaxial:</span>
                                      <span className="font-bold text-purple-300">{formatCableLength(coax)}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400 font-sans">Chamber (HH / HB / MH):</span>
                                      <span className="font-bold text-cyan-300">
                                        {getTotalHH(p)} HH · {getTotalHB(p)} HB · {getTotalMH(p)} MH
                                      </span>
                                    </div>
                                    <div className="flex justify-between pt-0.5">
                                      <span className="text-slate-400 font-sans">Nomor Material Request:</span>
                                      <span className="text-slate-200">{p.material?.nomorMR || '-'}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Card 3: Progres Lapangan, SAP & PO */}
                                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                                  <div className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                                    <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Status Lapangan, SAP & PO</span>
                                  </div>

                                  <div className="space-y-1.5 text-[11px]">
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400">Civil Work:</span>
                                      <span className="font-semibold text-slate-200">{p.civilWork || 'Not Yet'}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400">Cable Pull:</span>
                                      <span className="font-semibold text-slate-200">{p.cablePull || 'Not Yet'}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400">CO Activity:</span>
                                      <span className="font-semibold text-slate-200">{p.coActivity || 'Not Yet'}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400">PO Status:</span>
                                      <span className="font-semibold text-blue-300">
                                        {p.poStatus || 'Not Yet'}{p.poReleaseDate ? ` (Rel: ${formatDisplayDate(p.poReleaseDate)})` : ''}
                                      </span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-slate-800">
                                      <span className="text-slate-400">SAP Status:</span>
                                      <span className="font-semibold text-emerald-300">
                                        {p.sap || 'Not Yet'}{p.sapReleaseDate ? ` (Rel: ${formatDisplayDate(p.sapReleaseDate)})` : p.sapSubmitDate ? ` (Sub: ${formatDisplayDate(p.sapSubmitDate)})` : ''}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center pt-0.5">
                                      <span className="text-slate-400">Phase FO:</span>
                                      <span className="font-mono text-emerald-300 font-bold">
                                        {p.phaseCompletedFO || 0} / {p.planPhaseFO || 0} Phase
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: RESPONSIVE CARD / GRID VIEW (TABLET & MOBILE OPTIMIZED)            */}
      {/* ========================================================================= */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {currentRecords.length === 0 ? (
            <div className="col-span-full p-8 text-center text-slate-500 bg-slate-950/40 rounded-xl border border-slate-800">
              <AlertTriangle className="w-8 h-8 text-amber-500/60 mx-auto mb-2" />
              <p className="text-sm font-medium">Tidak ada project yang sesuai dengan filter.</p>
              <button
                onClick={onResetFilters}
                className="mt-2 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg text-slate-300 font-semibold"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            currentRecords.map((p) => {
              const isSelected = selectedIds.includes(p.id);
              const isExpanded = expandedRowIds.has(p.id);
              const priorityInfo = calculateProjectPriority(p);
              const datelineInfo = getProjectDatelineInfo(p);
              const progress = getProgressConstruction(p);
              const styleInfo = getProgressColorStyles(progress);
              const panjang = getPanjangRelokasi(p);
              const fo = getKebutuhanKabelFO(p);
              const coax = getKebutuhanKabelCoax(p);

              return (
                <div
                  key={p.id}
                  className={`rounded-xl border transition-all duration-200 bg-slate-900/90 p-4 space-y-3 shadow-lg flex flex-col justify-between ${
                    isSelected
                      ? 'border-blue-500 ring-1 ring-blue-500/50 bg-blue-950/20'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Card Header */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(p.id)}
                          className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 cursor-pointer mt-0.5"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-sm text-blue-400">
                              {p.projectDefinition}
                            </span>
                            <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-400 font-mono border border-slate-700">
                              {p.years}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {p.area} {p.months ? `• ${p.months}` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Priority Pill */}
                      <span
                        title={priorityInfo.reason}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black ${priorityInfo.badgeClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dotClass}`} />
                        <span>{priorityInfo.level}</span>
                      </span>
                    </div>

                    {/* Description (Truncated) */}
                    <p
                      className="text-xs text-slate-200 font-medium line-clamp-2"
                      title={p.projectDescription}
                    >
                      {p.projectDescription || '-'}
                    </p>
                  </div>

                  {/* Card Mid: Vendor, Progress, Dateline */}
                  <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
                    {/* Vendor */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Vendor:</span>
                      <span
                        className="font-semibold text-slate-200 truncate max-w-[170px]"
                        title={p.vendorName}
                      >
                        {p.vendorName || '-'}
                      </span>
                    </div>

                    {/* Progress Construction */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-amber-400" />
                          <span>Progress:</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={`font-mono font-bold ${styleInfo.textClass}`}>{progress}%</span>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${styleInfo.badgeClass}`}>
                            {p.civilWork || (progress === 100 ? 'Done' : progress > 0 ? 'Progress' : 'Not Yet')}
                          </span>
                        </div>
                      </div>
                      <div className={`w-full h-1.5 rounded-full ${styleInfo.trackClass} overflow-hidden p-0.2 border border-slate-800`}>
                        <div
                          className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${styleInfo.gradientClass}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Dateline & SAP Tag */}
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <div className="flex items-center gap-1 font-mono text-slate-300">
                        <Calendar className="w-3 h-3 text-indigo-400" />
                        <span>{datelineInfo.dateString}</span>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap justify-end">
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            p.sap === 'Approval Release' || p.sap === 'UP'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : p.sap === 'Submit'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          SAP: {p.sap || 'Not Yet'}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            p.poStatus === 'Release' || p.poStatus === 'RELEASED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : p.poStatus === 'Approval'
                              ? 'bg-purple-500/20 text-purple-300'
                              : p.poStatus === 'Submit'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          PO: {p.poStatus || 'Not Yet'}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            p.projectStatus === 'Closed'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-blue-500/20 text-blue-300'
                          }`}
                        >
                          {p.projectStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Accordion Drawer inside Card */}
                  {isExpanded && (
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs animate-in fade-in duration-150">
                      <div className="flex justify-between py-0.5 border-b border-slate-800 text-[11px]">
                        <span className="text-slate-400">Panjang Relokasi:</span>
                        <span className="font-mono text-indigo-300 font-bold">{formatCableLength(panjang)}</span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-800 text-[11px]">
                        <span className="text-slate-400">Kabel FO:</span>
                        <span className="font-mono text-blue-300">{formatCableLength(fo)}</span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-800 text-[11px]">
                        <span className="text-slate-400">CO Activity:</span>
                        <span className="text-slate-200">{p.coActivity}</span>
                      </div>
                      {p.updateRemarks && (
                        <div className="text-[10px] text-amber-300 italic pt-1">
                          Remarks: {p.updateRemarks}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Card Footer Actions */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <button
                      onClick={() => toggleRowExpansion(p.id)}
                      className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Tutup Detail</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>Buka Detail</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onViewDetail(p)}
                        title="Lihat Detail"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onOpenMaterialModal(p)}
                        title="Kelola Material"
                        className="p-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30"
                      >
                        <Package className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEdit(p)}
                        title="Edit Project"
                        className="p-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(p.id)}
                        title="Hapus Project"
                        className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Pagination & Rows Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Menampilkan{' '}
            <strong>{sortedProjects.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</strong>-
            <strong>{Math.min(currentPage * itemsPerPage, sortedProjects.length)}</strong> dari{' '}
            <strong>{sortedProjects.length}</strong> project
          </span>

          <div className="flex items-center gap-1.5">
            <span>Per halaman:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {/* Pagination Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 font-semibold text-slate-200">
            Halaman {currentPage} / {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
