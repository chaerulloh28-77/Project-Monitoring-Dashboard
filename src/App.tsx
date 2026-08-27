import { useState, useMemo } from 'react';
import { ProjectProvider, useProjects } from './context/ProjectContext';
import { Navbar, MainViewType } from './components/Navbar';
import { ExecutivePulseBanner } from './components/ExecutivePulseBanner';
import { HeaderSummaryBar } from './components/HeaderSummaryBar';
import { ChartSection } from './components/ChartSection';
import { ProjectTable } from './components/ProjectTable';
import { TimelineScheduleView } from './components/TimelineScheduleView';
import { ProjectCalendarView } from './components/ProjectCalendarView';
import { MaterialHubView } from './components/MaterialHubView';
import { ProjectModal } from './components/ProjectModal';
import { MaterialModal } from './components/MaterialModal';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ExportModal } from './components/ExportModal';
import { ProjectItem, ProjectMaterial } from './types';
import { CheckCircle2, AlertCircle } from 'lucide-react';

function DashboardLayout() {
  // Main view navigation: 'dashboard' | 'calendar' | 'material'
  const [mainView, setMainView] = useState<MainViewType>('dashboard');

  // Consume Centralized Single Source of Truth & Reactive Derived States
  const {
    projects,
    filters,
    activeHeaderTab,
    selectedIds,
    toast,
    h1,
    h2,
    h3,
    h4,
    handleFilterChange,
    handleResetFilters,
    setActiveHeaderTab,
    handleToggleSelect,
    handleSelectAll,
    saveProject,
    deleteProject,
    bulkDelete,
    duplicateProject,
    saveMaterial,
    updateProjectProgress,
    resetToDefault,
    importProjects
  } = useProjects();

  // Modal states
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [materialProjectId, setMaterialProjectId] = useState<string | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailProjectId, setDetailProjectId] = useState<string | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Derive live project objects directly from central projects array so modals reflect real-time updates
  const currentEditingProject = useMemo(() => {
    return editingProjectId ? projects.find((p) => p.id === editingProjectId) || null : null;
  }, [editingProjectId, projects]);

  const currentMaterialProject = useMemo(() => {
    return materialProjectId ? projects.find((p) => p.id === materialProjectId) || null : null;
  }, [materialProjectId, projects]);

  const currentDetailProject = useMemo(() => {
    return detailProjectId ? projects.find((p) => p.id === detailProjectId) || null : null;
  }, [detailProjectId, projects]);

  // Modal Handlers
  const handleAddNewProject = () => {
    setEditingProjectId(null);
    setIsProjectModalOpen(true);
  };

  const handleEditProject = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setIsProjectModalOpen(true);
  };

  const handleOpenMaterialModal = (project: ProjectItem) => {
    setMaterialProjectId(project.id);
    setIsMaterialModalOpen(true);
  };

  const handleViewDetail = (project: ProjectItem) => {
    setDetailProjectId(project.id);
    setIsDetailModalOpen(true);
  };

  const handleSaveProjectModal = (project: ProjectItem) => {
    saveProject(project);
    setIsProjectModalOpen(false);
  };

  const handleSaveMaterialModal = (projectId: string, material: ProjectMaterial) => {
    saveMaterial(projectId, material);
    setIsMaterialModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Central Toast Notification */}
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
        h1={h1}
        h2={h2}
        currentView={mainView}
        onViewChange={setMainView}
        onAddNew={handleAddNewProject}
        onOpenExport={() => setIsExportModalOpen(true)}
        onResetToDefault={resetToDefault}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Executive Pulse Banner (Derived State in Real-Time) */}
        <ExecutivePulseBanner
          h1={h1}
          h2={h2}
          h3={h3}
          h4={h4}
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
                h1={h1}
                h2={h2}
                h3={h3}
                h4={h4}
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
                h1={h1}
                h2={h2}
                h3={h3}
                h4={h4}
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
                onDelete={deleteProject}
                onViewDetail={handleViewDetail}
                onOpenMaterialModal={handleOpenMaterialModal}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                onDuplicate={duplicateProject}
                selectedIds={selectedIds}
                onToggleSelect={handleToggleSelect}
                onSelectAll={handleSelectAll}
                onBulkDelete={() => bulkDelete()}
              />
            </section>
          </div>
        )}

        {/* VIEW 2: TIMELINE SCHEDULE (GANTT CHART VIEW) */}
        {mainView === 'timeline' && (
          <TimelineScheduleView
            projects={projects}
            onViewDetail={handleViewDetail}
            onEditProject={handleEditProject}
            onAddNewProject={handleAddNewProject}
            onUpdateProgress={updateProjectProgress}
          />
        )}

        {/* VIEW 3: KALENDER & JADWAL PROYEK */}
        {mainView === 'calendar' && (
          <ProjectCalendarView
            projects={projects}
            onViewDetail={handleViewDetail}
            onEditProject={handleEditProject}
            onAddNewProject={handleAddNewProject}
          />
        )}

        {/* VIEW 4: MATERIAL & LOGISTIK */}
        {mainView === 'material' && (
          <MaterialHubView
            projects={projects}
            onOpenMaterialModal={handleOpenMaterialModal}
            onOpenExportModal={() => setIsExportModalOpen(true)}
          />
        )}
      </main>

      {/* Modals */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProjectModal}
        initialProject={currentEditingProject}
      />

      <MaterialModal
        isOpen={isMaterialModalOpen}
        onClose={() => setIsMaterialModalOpen(false)}
        project={currentMaterialProject}
        onSaveMaterial={handleSaveMaterialModal}
      />

      <ProjectDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        project={currentDetailProject}
        onEdit={handleEditProject}
        onDelete={(id) => {
          deleteProject(id);
          setIsDetailModalOpen(false);
        }}
        onOpenMaterialModal={handleOpenMaterialModal}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        projects={projects}
        onImportData={importProjects}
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

export function App() {
  return (
    <ProjectProvider>
      <DashboardLayout />
    </ProjectProvider>
  );
}

export default App;
