import { FC, useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Eye,
  Download,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Package,
  Layers,
  Copy,
  SlidersHorizontal,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileSpreadsheet,
  Flame,
  AlertCircle,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { ProjectItem, FilterState } from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  formatCableLength
} from '../utils/materialUtils';
import { calculateProjectPriority } from '../utils/priorityUtils';
import { getProjectDatelineInfo, parseProjectDate } from '../utils/dateUtils';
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
    projects.forEach(p => {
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
      if (filters.sap && p.sap !== filters.sap) return false;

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

  const isAllCurrentSelected = currentRecords.length > 0 && currentRecords.every(p => selectedIds.includes(p.id));

  return (
    <div id="project-table-container" className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl p-5 space-y-4">
      {/* Header & Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100">
              Project Monitoring Master Ledger
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold">
              {filteredProjects.length} filtered / {projects.length} total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time interconnected CRUD operations for telecom network fiber & coax relocation.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              id="btn-bulk-delete"
              onClick={onBulkDelete}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-950/40 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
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
            <span>Filters</span>
          </button>

          <button
            id="btn-open-export"
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download / Export</span>
          </button>

          <button
            id="btn-add-new-project"
            onClick={onAddNew}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Input Project Baru</span>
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
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search input */}
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-table-search"
            type="text"
            placeholder="Cari Project ID, Definition, Nama Vendor, Lokasi, atau Remarks..."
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
            className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All SAP Status</option>
            <option value="UP">SAP UP</option>
            <option value="NY">SAP NY (Not Yet)</option>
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
            <option value="">All Project Status</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Advanced Filter Collapsible Bar */}
      {showAdvancedFilters && (
        <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 animate-in fade-in duration-200">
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
              {vendorList.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              id="btn-reset-advanced-filter"
              onClick={onResetFilters}
              className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition border border-slate-700"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      )}

      {/* Main Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/90 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3 w-10 text-center">
                <input
                  type="checkbox"
                  checked={isAllCurrentSelected}
                  onChange={() => {
                    const pageIds = currentRecords.map(p => p.id);
                    onSelectAll(pageIds);
                  }}
                  className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 cursor-pointer"
                />
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200 min-w-[95px]" onClick={() => handleSort('priority')}>
                <div className="flex items-center justify-center gap-1">
                  <span>Priority</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort('projectDefinition')}>
                <div className="flex items-center gap-1">
                  <span>Project Def & Area</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort('projectDescription')}>
                <div className="flex items-center gap-1">
                  <span>Deskripsi Pekerjaan</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200 min-w-[125px]" onClick={() => handleSort('terminationDate')}>
                <div className="flex items-center justify-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Dateline Pemutusan</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort('vendorName')}>
                <div className="flex items-center gap-1">
                  <span>Vendor Partner</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-left cursor-pointer hover:text-slate-200">
                <div className="flex items-center gap-1">
                  <span>Panjang & Kabel</span>
                </div>
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200" onClick={() => handleSort('sap')}>
                <div className="flex items-center justify-center gap-1">
                  <span>SAP</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200 min-w-[155px]" onClick={() => handleSort('progressConstruction')}>
                <div className="flex items-center justify-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                  <span>Progress Construction</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200" onClick={() => handleSort('coActivity')}>
                <div className="flex items-center justify-center gap-1">
                  <span>CO Activity</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200" onClick={() => handleSort('phaseCompletedFO')}>
                <div className="flex items-center justify-center gap-1">
                  <span>Phase FO</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-center cursor-pointer hover:text-slate-200" onClick={() => handleSort('projectStatus')}>
                <div className="flex items-center justify-center gap-1">
                  <span>Status</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3 text-right">Aksi CRUD</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
            {currentRecords.length === 0 ? (
              <tr>
                <td colSpan={13} className="p-8 text-center text-slate-500">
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
                const priorityInfo = calculateProjectPriority(p);
                const datelineInfo = getProjectDatelineInfo(p);

                return (
                  <tr
                    key={p.id}
                    className={`hover:bg-slate-800/40 transition duration-150 ${
                      isSelected ? 'bg-blue-950/20' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(p.id)}
                        className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 cursor-pointer"
                      />
                    </td>

                    {/* Priority Indicator (P1=Red, P2=Yellow, P3=Green) */}
                    <td className="p-3 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span
                          title={`Prioritas ${priorityInfo.level}: ${priorityInfo.reason}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all duration-150 ${priorityInfo.badgeClass}`}
                        >
                          <span className={`w-2 h-2 rounded-full ${priorityInfo.dotClass} ${priorityInfo.level === 'P1' ? 'animate-pulse' : ''}`} />
                          <span>{priorityInfo.level}</span>
                        </span>
                        <span
                          className="text-[9px] text-slate-400 mt-0.5 truncate max-w-[85px] leading-tight"
                          title={priorityInfo.reason}
                        >
                          {priorityInfo.reason}
                        </span>
                      </div>
                    </td>

                    {/* Project Def & Area */}
                    <td className="p-3">
                      <div className="font-mono font-bold text-blue-400 flex items-center gap-1.5">
                        <span>{p.projectDefinition}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                          {p.years}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <span className="font-semibold text-slate-300">{p.area}</span>
                        {p.months && <span>• {p.months}</span>}
                      </div>
                    </td>

                    {/* Description & Remarks */}
                    <td className="p-3 max-w-xs">
                      <div className="font-medium text-slate-200 truncate" title={p.projectDescription}>
                        {p.projectDescription}
                      </div>
                      {p.updateRemarks && (
                        <div className="text-[10px] text-slate-400 truncate mt-0.5 italic" title={p.updateRemarks}>
                          Remarks: {p.updateRemarks}
                        </div>
                      )}
                    </td>

                    {/* Dateline / Tanggal Pemutusan */}
                    <td className="p-3 text-center min-w-[120px]">
                      <div className="inline-flex flex-col items-center gap-1">
                        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-100">
                          <Calendar className={`w-3.5 h-3.5 ${datelineInfo.iconColor}`} />
                          <span>{datelineInfo.dateString}</span>
                        </div>
                        <span
                          title={datelineInfo.fullDateString}
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${datelineInfo.badgeClass}`}
                        >
                          {datelineInfo.statusLabel}
                        </span>
                      </div>
                    </td>

                    {/* Vendor Name */}
                    <td className="p-3 max-w-[180px]">
                      <div className="font-semibold text-slate-300 truncate" title={p.vendorName}>
                        {p.vendorName || '-'}
                      </div>
                      <div className="text-[10px] text-purple-400 flex items-center gap-1">
                        <span>{p.coType}</span>
                        {p.material?.nomorMR && <span>(MR: {p.material.nomorMR})</span>}
                      </div>
                    </td>

                    {/* Panjang Relokasi & Kabel FO/Coax */}
                    <td className="p-3 min-w-[140px]">
                      {(() => {
                        const panjang = getPanjangRelokasi(p);
                        const fo = getKebutuhanKabelFO(p);
                        const coax = getKebutuhanKabelCoax(p);
                        return (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1 font-mono font-bold text-slate-200">
                              <span className="text-indigo-400">{formatCableLength(panjang)}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] font-mono">
                              {fo > 0 && (
                                <span className="px-1.5 py-0.2 rounded bg-blue-950/80 text-blue-300 border border-blue-800/60">
                                  FO: {formatCableLength(fo)}
                                </span>
                              )}
                              {coax > 0 && (
                                <span className="px-1.5 py-0.2 rounded bg-purple-950/80 text-purple-300 border border-purple-800/60">
                                  Coax: {formatCableLength(coax)}
                                </span>
                              )}
                              {fo === 0 && coax === 0 && (
                                <span className="text-slate-500 italic">Belum diinput</span>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </td>

                    {/* SAP Status */}
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.sap === 'UP'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {p.sap === 'UP' ? 'UP' : 'NY'}
                      </span>
                    </td>

                    {/* Progress Construction (%) & Civil Work */}
                    <td className="p-3 min-w-[155px]">
                      {(() => {
                        const progress = getProgressConstruction(p);
                        const styleInfo = getProgressColorStyles(progress);
                        return (
                          <div className="space-y-1.5 min-w-[140px]">
                            <div className="flex items-center justify-between gap-1">
                              <span className={`font-mono text-xs font-bold ${styleInfo.textClass}`}>
                                {progress}%
                              </span>
                              <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${styleInfo.badgeClass}`}>
                                {p.civilWork || (progress === 100 ? 'Done' : progress > 0 ? 'Progress' : 'Not Yet')}
                              </span>
                            </div>
                            <div className={`w-full h-2 rounded-full ${styleInfo.trackClass} overflow-hidden p-0.5 border border-slate-800`}>
                              <div
                                className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${styleInfo.gradientClass}`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                              <span className="truncate">PO: {p.poStatus || 'N/A'}</span>
                              <span className="font-semibold text-slate-400">
                                {progress === 100 ? '100% Done' : progress > 0 ? 'On Progress' : '0% NY'}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </td>

                    {/* CO Activity */}
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          p.coActivity === 'Done'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : p.coActivity === 'On Going'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {p.coActivity === 'Done' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : p.coActivity === 'On Going' ? (
                          <Clock className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        <span>{p.coActivity}</span>
                      </span>
                    </td>

                    {/* Phase Completed FO */}
                    <td className="p-3 text-center">
                      <div className="font-mono text-slate-200">
                        <span className="font-bold text-emerald-400">{p.phaseCompletedFO || 0}</span>
                        <span className="text-slate-500 text-[10px]"> / {p.planPhaseFO || 0}</span>
                      </div>
                      <div className="w-16 bg-slate-800 h-1 rounded-full mx-auto mt-1 overflow-hidden">
                        <div
                          className="bg-emerald-400 h-full rounded-full"
                          style={{
                            width: `${p.planPhaseFO ? Math.min(100, ((p.phaseCompletedFO || 0) / p.planPhaseFO) * 100) : 0}%`
                          }}
                        />
                      </div>
                    </td>

                    {/* Project Status */}
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.projectStatus === 'Closed'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        }`}
                      >
                        {p.projectStatus}
                      </span>
                    </td>

                    {/* CRUD Actions */}
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          id={`btn-view-${p.id}`}
                          onClick={() => onViewDetail(p)}
                          title="Lihat Detail Lengkap"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          id={`btn-material-${p.id}`}
                          onClick={() => onOpenMaterialModal(p)}
                          title="Detail Material & Kabel"
                          className="p-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 transition border border-purple-500/30"
                        >
                          <Package className="w-3.5 h-3.5" />
                        </button>

                        <button
                          id={`btn-edit-${p.id}`}
                          onClick={() => onEdit(p)}
                          title="Edit Project"
                          className="p-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 transition border border-blue-500/30"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          id={`btn-duplicate-${p.id}`}
                          onClick={() => onDuplicate(p)}
                          title="Duplikasi Project"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          id={`btn-delete-${p.id}`}
                          onClick={() => onDelete(p.id)}
                          title="Hapus Project"
                          className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition border border-rose-500/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination & Rows Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Menampilkan <strong>{sortedProjects.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</strong>-
            <strong>{Math.min(currentPage * itemsPerPage, sortedProjects.length)}</strong> dari <strong>{sortedProjects.length}</strong> project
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
