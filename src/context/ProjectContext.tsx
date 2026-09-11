import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { INITIAL_PROJECTS } from '../data/initialData';
import {
  ProjectItem,
  FilterState,
  ProjectMaterial,
  Header1Metrics,
  Header2Metrics,
  Header3Metrics,
  Header4Metrics
} from '../types';
import {
  calculateHeader1Metrics,
  calculateHeader2Metrics,
  calculateHeader3Metrics,
  calculateHeader4Metrics,
  calculateMaterialDetailedMetrics,
  getVendorPerformance,
  getAreaTrendData
} from '../utils/metricUtils';
import { getProgressConstruction, getConstructionStatusFromProgress } from '../utils/constructionUtils';

export const LOCAL_STORAGE_KEY = 'PROJECT_MONITORING_DASHBOARD_DATA_V2';

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export interface ProjectContextType {
  // Central State
  projects: ProjectItem[];
  filters: FilterState;
  activeHeaderTab: number;
  selectedIds: string[];
  toast: ToastNotification | null;

  // Derived Metrics (Computed reactively via useMemo)
  h1: Header1Metrics;
  h2: Header2Metrics;
  h3: Header3Metrics;
  h4: Header4Metrics;
  materialMetrics: ReturnType<typeof calculateMaterialDetailedMetrics>;
  vendorPerformance: ReturnType<typeof getVendorPerformance>;
  areaTrends: ReturnType<typeof getAreaTrendData>;

  // Filter Actions
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  handleFilterChange: (key: keyof FilterState, value: string) => void;
  handleResetFilters: () => void;
  setActiveHeaderTab: (tab: number) => void;

  // Selection Actions
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  handleToggleSelect: (id: string) => void;
  handleSelectAll: (ids: string[]) => void;
  clearSelection: () => void;

  // CRUD & Mutation Actions
  saveProject: (project: ProjectItem) => void;
  deleteProject: (id: string) => void;
  bulkDelete: (ids?: string[]) => void;
  duplicateProject: (project: ProjectItem) => void;
  saveMaterial: (projectId: string, material: ProjectMaterial) => void;
  updateProjectProgress: (id: string, progressPercent: number) => void;
  updateProjectStatus: (id: string, field: 'projectStatus' | 'sap' | 'civilWork' | 'cablePull' | 'coActivity' | 'poStatus', value: string) => void;
  resetToDefault: () => void;
  importProjects: (newProjects: ProjectItem[]) => void;

  // Feedback Notification
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

// Helper to migrate legacy SAP and PO status values
function normalizeProjectItem(p: ProjectItem): ProjectItem {
  let sap = p.sap;
  if (sap === 'UP') sap = 'Approval Release';
  else if (sap === 'NY') sap = 'Not Yet';

  let poStatus = p.poStatus;
  if (poStatus === 'RELEASED') poStatus = 'Release';
  else if (poStatus === 'N/A') poStatus = 'Not Yet';
  else if (poStatus === 'Pending') poStatus = 'Submit';

  return {
    ...p,
    sap: (sap as any) || 'Not Yet',
    poStatus: (poStatus as any) || 'Not Yet',
    sapSubmitDate: p.sapSubmitDate || '',
    sapReleaseDate: p.sapReleaseDate || '',
    poReleaseDate: p.poReleaseDate || ''
  };
}

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Single Source of Truth: Central projects state
  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(normalizeProjectItem);
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved projects from localStorage:', e);
    }
    return INITIAL_PROJECTS.map(normalizeProjectItem);
  });

  // Automatically synchronize with local storage on any state change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
      console.error('Error saving projects to localStorage:', e);
    }
  }, [projects]);

  // 2. Active Tab state (0: All, 1: Overview & Area, 2: SAP & Progres, 3: CO Activity, 4: Material)
  const [activeHeaderTab, setActiveHeaderTab] = useState<number>(0);

  // 3. Central Filters state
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
    priority: '',
    poStatus: ''
  });

  // 4. Selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // 5. Toast Feedback state
  const [toast, setToast] = useState<ToastNotification | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const toastId = Math.random().toString(36).substring(7);
    setToast({ id: toastId, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 4000);
  };

  // 6. DERIVED STATE (useMemo for reactive instant calculations)
  const h1 = useMemo(() => calculateHeader1Metrics(projects), [projects]);
  const h2 = useMemo(() => calculateHeader2Metrics(projects), [projects]);
  const h3 = useMemo(() => calculateHeader3Metrics(projects), [projects]);
  const h4 = useMemo(() => calculateHeader4Metrics(projects), [projects]);
  const materialMetrics = useMemo(() => calculateMaterialDetailedMetrics(projects), [projects]);
  const vendorPerformance = useMemo(() => getVendorPerformance(projects), [projects]);
  const areaTrends = useMemo(() => getAreaTrendData(projects), [projects]);

  // 7. Filter Handlers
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
    showToast('Filter telah direset ke seluruh data proyek.', 'info');
  };

  // 8. Selection Handlers
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (ids: string[]) => {
    const allSelected = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      const merged = new Set([...selectedIds, ...ids]);
      setSelectedIds(Array.from(merged));
    }
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  // 9. Central CRUD & Mutation Handlers
  const saveProject = (savedProject: ProjectItem) => {
    setProjects((prevProjects) => {
      const existingIndex = prevProjects.findIndex((p) => p.id === savedProject.id);
      if (existingIndex >= 0) {
        const updated = [...prevProjects];
        updated[existingIndex] = savedProject;
        return updated;
      } else {
        return [savedProject, ...prevProjects];
      }
    });

    const isUpdate = projects.some((p) => p.id === savedProject.id);
    if (isUpdate) {
      showToast(`Data proyek ${savedProject.projectDefinition} berhasil diperbarui!`, 'success');
    } else {
      showToast(`Proyek baru ${savedProject.projectDefinition} berhasil ditambahkan!`, 'success');
    }
  };

  const deleteProject = (id: string) => {
    const target = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setSelectedIds((prev) => prev.filter((selId) => selId !== id));
    showToast(`Proyek ${target?.projectDefinition || id} berhasil dihapus.`, 'info');
  };

  const bulkDelete = (idsToDelete?: string[]) => {
    const targetIds = idsToDelete || selectedIds;
    if (targetIds.length === 0) return;

    setProjects((prev) => prev.filter((p) => !targetIds.includes(p.id)));
    setSelectedIds((prev) => prev.filter((id) => !targetIds.includes(id)));
    showToast(`${targetIds.length} proyek berhasil dihapus secara massal.`, 'info');
  };

  const duplicateProject = (project: ProjectItem) => {
    const newId = `GOV${Math.floor(1000000 + Math.random() * 900000)}`;
    const cloned: ProjectItem = {
      ...project,
      id: newId,
      projectDefinition: newId,
      projectDescription: `${project.projectDescription} (Salinan)`
    };
    setProjects((prev) => [cloned, ...prev]);
    showToast(`Proyek berhasil diduplikasi menjadi ID ${newId}.`, 'success');
  };

  const saveMaterial = (projectId: string, material: ProjectMaterial) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, material } : p))
    );
    showToast('Spesifikasi alokasi material berhasil disimpan dan disinkronkan!', 'success');
  };

  const updateProjectProgress = (id: string, progressPercent: number) => {
    const safeProgress = Math.min(100, Math.max(0, Math.round(progressPercent)));
    const autoCivil = getConstructionStatusFromProgress(safeProgress);

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          progressConstruction: safeProgress,
          civilWork: autoCivil
        };
      })
    );
    showToast(`Progress proyek diperbarui menjadi ${safeProgress}% (${autoCivil})`, 'success');
  };

  const updateProjectStatus = (
    id: string,
    field: 'projectStatus' | 'sap' | 'civilWork' | 'cablePull' | 'coActivity' | 'poStatus',
    value: string
  ) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, [field]: value };
        // If civilWork changed, also sync progressConstruction if needed
        if (field === 'civilWork') {
          if (value === 'Done') updated.progressConstruction = 100;
          else if (value === 'Not Yet') updated.progressConstruction = 0;
          else if (value === 'Progress' && (p.progressConstruction === 0 || p.progressConstruction === 100)) {
            updated.progressConstruction = 50;
          }
        }
        return updated;
      })
    );
    showToast(`Status ${field} berhasil diperbarui!`, 'success');
  };

  const resetToDefault = () => {
    setProjects(INITIAL_PROJECTS);
    setSelectedIds([]);
    handleResetFilters();
    showToast('Seluruh data proyek telah direset ke data awal bawaan.', 'info');
  };

  const importProjects = (newProjects: ProjectItem[]) => {
    setProjects(newProjects);
    setSelectedIds([]);
    showToast(`Berhasil mengimpor ${newProjects.length} data proyek ke dalam dashboard!`, 'success');
  };

  const contextValue: ProjectContextType = {
    projects,
    filters,
    activeHeaderTab,
    selectedIds,
    toast,
    h1,
    h2,
    h3,
    h4,
    materialMetrics,
    vendorPerformance,
    areaTrends,
    setFilters,
    handleFilterChange,
    handleResetFilters,
    setActiveHeaderTab,
    setSelectedIds,
    handleToggleSelect,
    handleSelectAll,
    clearSelection,
    saveProject,
    deleteProject,
    bulkDelete,
    duplicateProject,
    saveMaterial,
    updateProjectProgress,
    updateProjectStatus,
    resetToDefault,
    importProjects,
    showToast
  };

  return (
    <ProjectContext.Provider value={contextValue}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = (): ProjectContextType => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};
