import { useState, useEffect, useMemo } from 'react';
import { Navbar, MainViewType } from './components/Navbar';
import { ExecutivePulseBanner } from './components/ExecutivePulseBanner';
import { HeaderSummaryBar } from './components/HeaderSummaryBar';
import { ChartSection } from './components/ChartSection';
import { ProjectTable } from './components/ProjectTable';
import { ProjectCalendarView } from './components/ProjectCalendarView';
import { MaterialHubView } from './components/MaterialHubView';
import { ProjectModal } from './components/ProjectModal';
import { MaterialModal } from './components/MaterialModal';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ExportModal } from './components/ExportModal';
import { INITIAL_PROJECTS } from './data/initialData';
import {
  ProjectItem,
  FilterState,
  ProjectMaterial
} from './types';
import {
  calculateHeader1Metrics,
  calculateHeader2Metrics,
  calculateHeader3Metrics,
  calculateHeader4Metrics
} from './utils/metricUtils';
import { CheckCircle2, AlertCircle, LayoutDashboard, Calendar, Package } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'PROJECT_MONITORING_DASHBOARD_DATA_V2';

export function App() {
  // Main view navigation: 'dashboard' | 'calendar' | 'material'
  const [mainView, setMainView] = useState<MainViewType>('dashboard');

  // Load persistent or seed projects
  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved projects from localStorage:', e);
    }
    return INITIAL_PROJECTS;
  });

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
      console.error('Error saving projects to localStorage:', e);
    }
  }, [projects]);

  // Active Tab for category drilldown (0: All, 1: Overview & Area, 2: SAP & Progres, 3: CO Activity, 4: Material & Tipe)
  const [activeHeaderTab, setActiveHeaderTab] = useState<number>(0);

  // Filters
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    area: '',
    sap: '',
    year: '',
    projectStatus: '',
    coActivity: '',
    coType: '',
    vendor: '',
    civilWork: '',
    cablePull: '',
    priority: ''
  });

  // Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [materialProject, setMaterialProject] = useState<ProjectItem | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailProject, setDetailProject] = useState<ProjectItem | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Dynamic KPI Calculations connected reactively across all 4 headers
  const header1Metrics = useMemo(() => calculateHeader1Metrics(projects), [projects]);
  const header2Metrics = useMemo(() => calculateHeader2Metrics(projects), [projects]);
  const header3Metrics = useMemo(() => calculateHeader3Metrics(projects), [projects]);
  const header4Metrics = useMemo(() => calculateHeader4Metrics(projects), [projects]);

  // Filter change handlers
  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      area: '',
      sap: '',
      year: '',
      projectStatus: '',
      coActivity: '',
      coType: '',
      vendor: '',
      civilWork: '',
      cablePull: '',
      priority: ''
    });
    showToast('Filter telah direset ke seluruh data.', 'info');
  };

  // CRUD Operations
  const handleAddNewProject = () => {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  };

  const handleEditProject = (project: ProjectItem) => {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = (savedProject: ProjectItem) => {
    const existingIndex = projects.findIndex((p) => p.id === savedProject.id);

    if (existingIndex >= 0) {
      // Update
      const updated = [...projects];
      updated[existingIndex] = savedProject;
      setProjects(updated);
      showToast(`Data project ${savedProject.projectDefinition} berhasil diperbarui!`, 'success');
    } else {
      // Create new
      setProjects([savedProject, ...projects]);
      showToast(`Project baru ${savedProject.projectDefinition} berhasil disimpan!`, 'success');
    }
  };

  const handleDeleteProject = (id: string) => {
    const target = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setSelectedIds((prev) => prev.filter((selId) => selId !== id));
    showToast(`Project ${target?.projectDefinition || id} berhasil dihapus.`, 'info');
  };

  const handleDuplicateProject = (project: ProjectItem) => {
    const newId = `GOV${Math.floor(1000000 + Math.random() * 900000)}`;
    const cloned: ProjectItem = {
      ...project,
      id: newId,
      projectDefinition: newId,
      projectDescription: `${project.projectDescription} (Copy)`
    };
    setProjects([cloned, ...projects]);
    showToast(`Project berhasil diduplikasi menjadi ${newId}.`, 'success');
  };

  const handleSaveMaterial = (projectId: string, material: ProjectMaterial) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, material } : p))
    );
    showToast('Spesifikasi alokasi material berhasil disimpan!', 'success');
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Yakin ingin menghapus ${selectedIds.length} project terpilih?`)) {
      setProjects((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      showToast(`${selectedIds.length} project berhasil dihapus.`, 'info');
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (ids: string[]) => {
    const allSelected = ids.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      const merged = new Set([...selectedIds, ...ids]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleResetToDefault = () => {
    if (confirm('Apakah Anda yakin ingin me-reset seluruh data ke data awal bawaan?')) {
      setProjects(INITIAL_PROJECTS);
      setSelectedIds([]);
      handleResetFilters();
      showToast('Data dashboard telah direset ke kondisi awal.', 'info');
    }
  };

  const handleImportData = (importedProjects: ProjectItem[]) => {
    setProjects(importedProjects);
    showToast(`Berhasil mengimpor ${importedProjects.length} data project!`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          id="global-toast"
          className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md animate-in slide-in-from-top-4 duration-200 ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40 shadow-emerald-950/50'
              : toast.type === 'info'
              ? 'bg-blue-950/90 text-blue-300 border-blue-500/40 shadow-blue-950/50'
              : 'bg-rose-950/90 text-rose-300 border-rose-500/40 shadow-rose-950/50'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 text-blue-400" />
          )}
          <span className="text-xs font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Navigation Topbar with integrated Menu switcher */}
      <Navbar
        h1={header1Metrics}
        h2={header2Metrics}
        currentView={mainView}
        onViewChange={setMainView}
        onAddNew={handleAddNewProject}
        onOpenExport={() => setIsExportModalOpen(true)}
        onResetToDefault={handleResetToDefault}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Executive Pulse Banner */}
        <ExecutivePulseBanner
          h1={header1Metrics}
          h2={header2Metrics}
          h3={header3Metrics}
          h4={header4Metrics}
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />

        {/* VIEW 1: DASHBOARD & TABEL MASTER */}
        {mainView === 'dashboard' && (
          <div className="space-y-6">
            {/* 4 Connected Interactive Headers */}
            <section aria-label="KPI Headers">
              <HeaderSummaryBar
                h1={header1Metrics}
                h2={header2Metrics}
                h3={header3Metrics}
                h4={header4Metrics}
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
                activeHeaderTab={activeHeaderTab}
                setActiveHeaderTab={setActiveHeaderTab}
              />
            </section>

            {/* Visual Analytics Suite: Pie, Line, Curva (S-Curve), Bar */}
            <section aria-label="Visual Analytics Charts">
              <ChartSection
                projects={projects}
                h1={header1Metrics}
                h2={header2Metrics}
                h3={header3Metrics}
                h4={header4Metrics}
                activeHeaderTab={activeHeaderTab}
              />
            </section>

            {/* CRUD Master Table */}
            <section aria-label="Master Project Table">
              <ProjectTable
                projects={projects}
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
                onAddNew={handleAddNewProject}
                onEdit={handleEditProject}
                onDelete={handleDeleteProject}
                onViewDetail={(p) => {
                  setDetailProject(p);
                  setIsDetailModalOpen(true);
                }}
                onOpenMaterialModal={(p) => {
                  setMaterialProject(p);
                  setIsMaterialModalOpen(true);
                }}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                onDuplicate={handleDuplicateProject}
                selectedIds={selectedIds}
                onToggleSelect={handleToggleSelect}
                onSelectAll={handleSelectAll}
                onBulkDelete={handleBulkDelete}
              />
            </section>
          </div>
        )}

        {/* VIEW 2: KALENDER & JADWAL PROYEK */}
        {mainView === 'calendar' && (
          <ProjectCalendarView
            projects={projects}
            onViewDetail={(p) => {
              setDetailProject(p);
              setIsDetailModalOpen(true);
            }}
            onEditProject={handleEditProject}
            onAddNewProject={handleAddNewProject}
          />
        )}

        {/* VIEW 3: MATERIAL & LOGISTIK */}
        {mainView === 'material' && (
          <MaterialHubView
            projects={projects}
            onOpenMaterialModal={(p) => {
              setMaterialProject(p);
              setIsMaterialModalOpen(true);
            }}
            onOpenExportModal={() => setIsExportModalOpen(true)}
          />
        )}
      </main>

      {/* Modals */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProject}
        initialProject={editingProject}
      />

      <MaterialModal
        isOpen={isMaterialModalOpen}
        onClose={() => setIsMaterialModalOpen(false)}
        project={materialProject}
        onSaveMaterial={handleSaveMaterial}
      />

      <ProjectDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        project={detailProject}
        onEdit={handleEditProject}
        onDelete={handleDeleteProject}
        onOpenMaterialModal={(p) => {
          setMaterialProject(p);
          setIsMaterialModalOpen(true);
        }}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        projects={projects}
        onImportData={handleImportData}
      />

      {/* Footer */}
      <footer className="mt-12 bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Project Monitoring System &copy; {new Date().getFullYear()} • Relokasi Jaringan Fiber Optic & Coax
          </span>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Dashboard & Analytics</span>
            <span>•</span>
            <span>Kalender & Jadwal</span>
            <span>•</span>
            <span>Material & Logistik</span>
            <span>•</span>
            <span>Excel 4 Sheets</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
