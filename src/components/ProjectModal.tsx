import { FC, useState, useEffect, FormEvent } from 'react';
import {
  X,
  Save,
  AlertCircle,
  Calendar,
  Layers,
  Zap,
  CheckCircle2,
  Package,
  Activity,
  ChevronDown,
  ChevronUp,
  Ruler,
  TrendingUp,
  Box
} from 'lucide-react';
import {
  ProjectItem,
  SAPStatus,
  AreaType,
  NetworkStatus,
  POStatus,
  WorkStatus,
  COActivityStatus,
  COType,
  ProjectStatus,
  ProjectMaterial
} from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  calculateFOCoresBreakdown,
  calculateCoaxBreakdown,
  HH_ITEMS,
  HB_ITEMS,
  MH_ITEMS,
  getTotalHH,
  getTotalHB,
  getTotalMH,
  getTotalChambers
} from '../utils/materialUtils';
import {
  getProgressConstruction,
  getConstructionStatusFromProgress,
  getProgressFromConstructionStatus,
  getProgressColorStyles
} from '../utils/constructionUtils';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: ProjectItem) => void;
  initialProject: ProjectItem | null;
}

export const ProjectModal: FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProject
}) => {
  const [formData, setFormData] = useState<Partial<ProjectItem>>({
    projectDefinition: '',
    projectDescription: '',
    vendorName: '',
    sap: 'Not Yet',
    sapSubmitDate: '',
    sapReleaseDate: '',
    area: 'Jabo 1',
    networkActivityStatus: 'In Progress',
    poStatus: 'Not Yet',
    poReleaseDate: '',
    labourStatusSAP: 'Done',
    materialStatusSAP: 'Done',
    civilWork: 'Progress',
    progressConstruction: 50,
    cablePull: 'Progress',
    years: 2026,
    months: 'Aug',
    terminationDate: '',
    coActivity: 'On Going',
    planPhaseFO: 4,
    phaseCompletedFO: 1,
    coType: 'FO',
    projectStatus: 'Open',
    updateRemarks: '',
    panjangRelokasi: 0,
    kebutuhanKabelFO: 0,
    kebutuhanKabelCoax: 0,
    // Handhole (HH)
    hh60x60: 0,
    hh80x80: 0,
    hh100x100: 0,
    hh110x110: 0,
    hh120x120: 0,
    // Handbox (HB)
    hb60x60: 0,
    hb80x80: 0,
    hb100x100: 0,
    hb110x110: 0,
    hb120x120: 0,
    // Manhole (MH)
    mh60x60: 0,
    mh80x80: 0,
    mh100x100: 0,
    mh110x110: 0,
    mh120x120: 0
  });

  // State for material breakdown details
  const [materialData, setMaterialData] = useState<ProjectMaterial>({
    statusApproval: 'Approved',
    nomorMR: '',
    materialAllocation: 'WH CKT',
    panjangRelokasi: 0,
    kebutuhanKabelFO: 0,
    kebutuhanKabelCoax: 0,
    hh60x60: 0,
    hh80x80: 0,
    hh100x100: 0,
    hh110x110: 0,
    hh120x120: 0,
    hb60x60: 0,
    hb80x80: 0,
    hb100x100: 0,
    hb110x110: 0,
    hb120x120: 0,
    mh60x60: 0,
    mh80x80: 0,
    mh100x100: 0,
    mh110x110: 0,
    mh120x120: 0,
    bcac0001Coax800: 0,
    bcac0002Coax500: 0,
    bcaf00001Fo96F: 0,
    bcaf00010Fo12Core: 0,
    bcaf00013Fo144Core: 0,
    bcaf00014Fo2CoreFlat: 0,
    bcaf00017Fo24Core: 0,
    bcaf00020Fo288Core: 0,
    bcaf00022Fo48Core: 0,
    bcaf00024Fo96Core: 0,
    bfocl0001Closure288: 0,
    bfocl0020Closure12: 0,
    bfocl0021Closure144: 0,
    bfocl0022Closure24: 0,
    bfocl0024Closure48: 0,
    bfocl0026Closure96: 0
  });

  // Toggle advanced core breakdown accordion
  const [showCoreBreakdown, setShowCoreBreakdown] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialProject) {
      const pPanjang = getPanjangRelokasi(initialProject);
      const pFO = getKebutuhanKabelFO(initialProject);
      const pCoax = getKebutuhanKabelCoax(initialProject);
      const pProgress = getProgressConstruction(initialProject);

      const pHH = {
        hh60x60: initialProject.hh60x60 ?? initialProject.material?.hh60x60 ?? 0,
        hh80x80: initialProject.hh80x80 ?? initialProject.material?.hh80x80 ?? 0,
        hh100x100: initialProject.hh100x100 ?? initialProject.material?.hh100x100 ?? 0,
        hh110x110: initialProject.hh110x110 ?? initialProject.material?.hh110x110 ?? 0,
        hh120x120: initialProject.hh120x120 ?? initialProject.material?.hh120x120 ?? 0,
      };

      const pHB = {
        hb60x60: initialProject.hb60x60 ?? initialProject.material?.hb60x60 ?? 0,
        hb80x80: initialProject.hb80x80 ?? initialProject.material?.hb80x80 ?? 0,
        hb100x100: initialProject.hb100x100 ?? initialProject.material?.hb100x100 ?? 0,
        hb110x110: initialProject.hb110x110 ?? initialProject.material?.hb110x110 ?? 0,
        hb120x120: initialProject.hb120x120 ?? initialProject.material?.hb120x120 ?? 0,
      };

      const pMH = {
        mh60x60: initialProject.mh60x60 ?? initialProject.material?.mh60x60 ?? 0,
        mh80x80: initialProject.mh80x80 ?? initialProject.material?.mh80x80 ?? 0,
        mh100x100: initialProject.mh100x100 ?? initialProject.material?.mh100x100 ?? 0,
        mh110x110: initialProject.mh110x110 ?? initialProject.material?.mh110x110 ?? 0,
        mh120x120: initialProject.mh120x120 ?? initialProject.material?.mh120x120 ?? 0,
      };

      setFormData({
        ...initialProject,
        sap: initialProject.sap || 'Not Yet',
        sapSubmitDate: initialProject.sapSubmitDate || '',
        sapReleaseDate: initialProject.sapReleaseDate || '',
        poStatus: initialProject.poStatus || 'Not Yet',
        poReleaseDate: initialProject.poReleaseDate || '',
        progressConstruction: pProgress,
        civilWork: initialProject.civilWork || getConstructionStatusFromProgress(pProgress),
        panjangRelokasi: pPanjang,
        kebutuhanKabelFO: pFO,
        kebutuhanKabelCoax: pCoax,
        ...pHH,
        ...pHB,
        ...pMH
      });

      if (initialProject.material) {
        setMaterialData({
          ...initialProject.material,
          panjangRelokasi: pPanjang,
          kebutuhanKabelFO: pFO,
          kebutuhanKabelCoax: pCoax,
          ...pHH,
          ...pHB,
          ...pMH
        });
      } else {
        setMaterialData({
          statusApproval: 'Approved',
          nomorMR: '',
          materialAllocation: 'WH CKT',
          panjangRelokasi: pPanjang,
          kebutuhanKabelFO: pFO,
          kebutuhanKabelCoax: pCoax,
          ...pHH,
          ...pHB,
          ...pMH
        });
      }
    } else {
      setFormData({
        id: '',
        projectDefinition: '',
        projectDescription: '',
        vendorName: '',
        sap: 'Not Yet',
        sapSubmitDate: '',
        sapReleaseDate: '',
        area: 'Jabo 1',
        networkActivityStatus: 'In Progress',
        poStatus: 'Not Yet',
        poReleaseDate: '',
        labourStatusSAP: 'Done',
        materialStatusSAP: 'Done',
        civilWork: 'Progress',
        progressConstruction: 50,
        cablePull: 'Progress',
        years: 2026,
        months: 'Aug',
        terminationDate: '',
        coActivity: 'On Going',
        planPhaseFO: 4,
        phaseCompletedFO: 0,
        coType: 'FO',
        projectStatus: 'Open',
        updateRemarks: '',
        panjangRelokasi: 0,
        kebutuhanKabelFO: 0,
        kebutuhanKabelCoax: 0,
        hh60x60: 0,
        hh80x80: 0,
        hh100x100: 0,
        hh110x110: 0,
        hh120x120: 0,
        hb60x60: 0,
        hb80x80: 0,
        hb100x100: 0,
        hb110x110: 0,
        hb120x120: 0,
        mh60x60: 0,
        mh80x80: 0,
        mh100x100: 0,
        mh110x110: 0,
        mh120x120: 0
      });

      setMaterialData({
        statusApproval: 'Approved',
        nomorMR: '',
        materialAllocation: 'WH CKT',
        panjangRelokasi: 0,
        kebutuhanKabelFO: 0,
        kebutuhanKabelCoax: 0,
        hh60x60: 0,
        hh80x80: 0,
        hh100x100: 0,
        hh110x110: 0,
        hh120x120: 0,
        hb60x60: 0,
        hb80x80: 0,
        hb100x100: 0,
        hb110x110: 0,
        hb120x120: 0,
        mh60x60: 0,
        mh80x80: 0,
        mh100x100: 0,
        mh110x110: 0,
        mh120x120: 0
      });
    }
    setError('');
  }, [initialProject, isOpen]);

  if (!isOpen) return null;

  // Handlers for Progress Construction (%) & Civil Work sync
  const handleProgressConstructionChange = (val: number) => {
    const safeVal = Math.min(100, Math.max(0, isNaN(val) ? 0 : Math.round(val)));
    const newCivilStatus = getConstructionStatusFromProgress(safeVal);
    setFormData((prev) => ({
      ...prev,
      progressConstruction: safeVal,
      civilWork: newCivilStatus
    }));
  };

  const handleCivilWorkChange = (newStatus: WorkStatus) => {
    const currentProg = formData.progressConstruction !== undefined ? Number(formData.progressConstruction) : 50;
    const newProgress = getProgressFromConstructionStatus(newStatus, currentProg);
    setFormData((prev) => ({
      ...prev,
      civilWork: newStatus,
      progressConstruction: newProgress
    }));
  };

  // Handlers for manual cable & relocation inputs
  const handlePanjangRelokasiChange = (val: number) => {
    const safeVal = Math.max(0, val);
    setFormData((prev) => ({ ...prev, panjangRelokasi: safeVal }));
    setMaterialData((prev) => ({ ...prev, panjangRelokasi: safeVal }));
  };

  const handleKabelFOChange = (val: number) => {
    const safeVal = Math.max(0, val);
    setFormData((prev) => ({ ...prev, kebutuhanKabelFO: safeVal }));
    setMaterialData((prev) => ({ ...prev, kebutuhanKabelFO: safeVal }));
  };

  const handleKabelCoaxChange = (val: number) => {
    const safeVal = Math.max(0, val);
    setFormData((prev) => ({ ...prev, kebutuhanKabelCoax: safeVal }));
    setMaterialData((prev) => ({ ...prev, kebutuhanKabelCoax: safeVal }));
  };

  const handleChamberChange = (key: string, val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : Math.round(val));
    setFormData((prev) => ({ ...prev, [key]: safeVal }));
    setMaterialData((prev) => ({ ...prev, [key]: safeVal }));
  };

  const handleCoreChange = (key: keyof ProjectMaterial, val: number) => {
    const safeVal = Math.max(0, val);
    const updated = { ...materialData, [key]: safeVal };
    setMaterialData(updated);

    // Auto-update total FO if user edits cores
    const newFOTotal = calculateFOCoresBreakdown(updated);
    if (newFOTotal > 0) {
      setFormData((prev) => ({ ...prev, kebutuhanKabelFO: newFOTotal }));
      updated.kebutuhanKabelFO = newFOTotal;
    }

    // Auto-update total Coax if user edits coax items
    const newCoaxTotal = calculateCoaxBreakdown(updated);
    if (newCoaxTotal > 0) {
      setFormData((prev) => ({ ...prev, kebutuhanKabelCoax: newCoaxTotal }));
      updated.kebutuhanKabelCoax = newCoaxTotal;
    }
  };

  const handleGenerateDefinition = () => {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    setFormData((prev) => ({
      ...prev,
      projectDefinition: `PRJ${randomNum}`
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // Project Definition is optional: auto-generate if empty or whitespace
    const finalDef = formData.projectDefinition?.trim() || `PRJ${Math.floor(100000 + Math.random() * 900000)}`;
    const finalId = formData.id || `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const finalDescription = formData.projectDescription?.trim() || `Proyek Relokasi (${formData.area || 'Jabo'})`;

    const finalPanjang = Number(formData.panjangRelokasi) || 0;
    const finalFO = Number(formData.kebutuhanKabelFO) || 0;
    const finalCoax = Number(formData.kebutuhanKabelCoax) || 0;
    const finalProgress = getProgressConstruction(formData);
    const finalCivilWork = (formData.civilWork as WorkStatus) || getConstructionStatusFromProgress(finalProgress);

    const chamberValues = {
      hh60x60: Number(formData.hh60x60) || 0,
      hh80x80: Number(formData.hh80x80) || 0,
      hh100x100: Number(formData.hh100x100) || 0,
      hh110x110: Number(formData.hh110x110) || 0,
      hh120x120: Number(formData.hh120x120) || 0,

      hb60x60: Number(formData.hb60x60) || 0,
      hb80x80: Number(formData.hb80x80) || 0,
      hb100x100: Number(formData.hb100x100) || 0,
      hb110x110: Number(formData.hb110x110) || 0,
      hb120x120: Number(formData.hb120x120) || 0,

      mh60x60: Number(formData.mh60x60) || 0,
      mh80x80: Number(formData.mh80x80) || 0,
      mh100x100: Number(formData.mh100x100) || 0,
      mh110x110: Number(formData.mh110x110) || 0,
      mh120x120: Number(formData.mh120x120) || 0
    };

    const mergedMaterial: ProjectMaterial = {
      ...materialData,
      panjangRelokasi: finalPanjang,
      kebutuhanKabelFO: finalFO,
      kebutuhanKabelCoax: finalCoax,
      ...chamberValues
    };

    const payload: ProjectItem = {
      id: finalId,
      projectDefinition: finalDef,
      projectDescription: finalDescription,
      vendorName: formData.vendorName || 'Unknown Vendor',
      sap: (formData.sap as SAPStatus) || 'Not Yet',
      sapSubmitDate: formData.sapSubmitDate || undefined,
      sapReleaseDate: formData.sapReleaseDate || undefined,
      area: (formData.area as AreaType) || 'Jabo 1',
      networkActivityStatus: (formData.networkActivityStatus as NetworkStatus) || 'In Progress',
      poStatus: (formData.poStatus as POStatus) || 'Not Yet',
      poReleaseDate: formData.poReleaseDate || undefined,
      labourStatusSAP: (formData.labourStatusSAP as WorkStatus) || 'Done',
      materialStatusSAP: (formData.materialStatusSAP as WorkStatus) || 'Done',
      civilWork: finalCivilWork,
      progressConstruction: finalProgress,
      cablePull: (formData.cablePull as WorkStatus) || 'Progress',
      years: Number(formData.years) || 2026,
      months: formData.months || 'Aug',
      terminationDate: formData.terminationDate || '',
      coActivity: (formData.coActivity as COActivityStatus) || 'On Going',
      planPhaseFO: Number(formData.planPhaseFO) || 0,
      phaseCompletedFO: Number(formData.phaseCompletedFO) || 0,
      coType: (formData.coType as COType) || 'FO',
      projectStatus: (formData.projectStatus as ProjectStatus) || 'Open',
      updateRemarks: formData.updateRemarks || '',
      panjangRelokasi: finalPanjang,
      kebutuhanKabelFO: finalFO,
      kebutuhanKabelCoax: finalCoax,
      ...chamberValues,
      material: mergedMaterial,
      updatedAt: new Date().toISOString()
    };

    onSave(payload);
    onClose();
  };

  const currentPanjang = Number(formData.panjangRelokasi) || 0;
  const currentFO = Number(formData.kebutuhanKabelFO) || 0;
  const currentCoax = Number(formData.kebutuhanKabelCoax) || 0;
  const currentTotalCable = currentFO + currentCoax;
  const totalHH = getTotalHH(formData);
  const totalHB = getTotalHB(formData);
  const totalMH = getTotalMH(formData);
  const totalAllChambers = getTotalChambers(formData);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              {initialProject ? 'Edit Data Project & Material' : 'Input Project & Kebutuhan Kabel Baru'}
            </span>
            <h3 className="text-lg font-bold text-slate-100">
              {initialProject ? `Perbarui ${initialProject.projectDefinition}` : 'Tambah Project Monitoring Relokasi'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Core Identifiers */}
          <div>
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              1. Identitas Proyek & Area
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Project Definition <span className="text-[10px] text-slate-400 font-normal">(Opsional)</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateDefinition}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 underline"
                  >
                    Auto ID
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.projectDefinition || ''}
                  onChange={(e) => setFormData({ ...formData, projectDefinition: e.target.value })}
                  placeholder="e.g. GOV0000850 (kosongkan untuk auto)"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Area *
                </label>
                <select
                  value={formData.area || 'Jabo 1'}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value as AreaType })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Jabo 1">Jabo 1 (Jakarta Barat/Pusat/Selatan)</option>
                  <option value="Jabo 2">Jabo 2 (Tangerang/Depok/Bogor/Banten)</option>
                  <option value="Jabo 3">Jabo 3 (Jakarta Timur/Utara/Bekasi)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Years Project *
                </label>
                <select
                  value={formData.years || 2026}
                  onChange={(e) => setFormData({ ...formData, years: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Description & Vendor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Deskripsi Pekerjaan *
              </label>
              <input
                type="text"
                required
                value={formData.projectDescription || ''}
                onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                placeholder="e.g. [Z1-GOV] Relokasi JL Sudirman"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Nama Vendor Partner
              </label>
              <input
                type="text"
                value={formData.vendorName || ''}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                placeholder="e.g. PT OPTICOM GLOBAL CEMERLANG"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Section 3: PANJANG RELOKASI, KEBUTUHAN KABEL FO & COAX (MANUAL INPUT) */}
          <div className="pt-3 border-t border-slate-800 bg-slate-950/60 p-4 rounded-2xl border border-indigo-500/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  <Ruler className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-indigo-300 uppercase tracking-wider">
                    2. Panjang Relokasi & Kebutuhan Kabel (Input Manual)
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Masukkan panjang jalur relokasi, total kabel, serta kebutuhan Handhole (HH), Handbox (HB), dan Manhole (MH)
                  </p>
                </div>
              </div>

              {/* Total Summary Quick Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400">Total Kabel:</span>
                  <span className="text-xs font-black text-indigo-400 font-mono">
                    {currentTotalCable.toLocaleString()} m
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-xl border border-blue-900/50">
                  <span className="text-[10px] text-blue-300">Total HH:</span>
                  <span className="text-xs font-bold text-blue-400 font-mono">{totalHH} unit</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-xl border border-amber-900/50">
                  <span className="text-[10px] text-amber-300">Total HB:</span>
                  <span className="text-xs font-bold text-amber-400 font-mono">{totalHB} unit</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-xl border border-emerald-900/50">
                  <span className="text-[10px] text-emerald-300">Total MH:</span>
                  <span className="text-xs font-bold text-emerald-400 font-mono">{totalMH} unit</span>
                </div>
              </div>
            </div>

            {/* 3 Manual Input Fields: Panjang Relokasi, Kabel FO, Kabel Coax */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Field 1: Panjang Relokasi */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-indigo-500/30 focus-within:border-indigo-400 transition">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-indigo-300 flex items-center gap-1">
                    <span>Panjang Relokasi</span>
                  </label>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">
                    Meter (m)
                  </span>
                </div>
                <div className="relative mt-1">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.panjangRelokasi ?? 0}
                    onChange={(e) => handlePanjangRelokasiChange(Number(e.target.value))}
                    placeholder="0"
                    className="w-full pr-8 pl-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">
                    m
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {currentPanjang >= 1000
                    ? `Setara ${(currentPanjang / 1000).toFixed(2)} Kilometer (KM)`
                    : 'Panjang jalur rute penarikan'}
                </span>
              </div>

              {/* Field 2: Kebutuhan Kabel FO */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-blue-500/30 focus-within:border-blue-400 transition">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-blue-300 flex items-center gap-1">
                    <span>Kebutuhan Kabel FO</span>
                  </label>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 font-mono">
                    Meter (m)
                  </span>
                </div>
                <div className="relative mt-1">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.kebutuhanKabelFO ?? 0}
                    onChange={(e) => handleKabelFOChange(Number(e.target.value))}
                    placeholder="0"
                    className="w-full pr-8 pl-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">
                    m
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Total kabel Fiber Optic yang dibutuhkan
                </span>
              </div>

              {/* Field 3: Kebutuhan Kabel Coax */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-purple-500/30 focus-within:border-purple-400 transition">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-purple-300 flex items-center gap-1">
                    <span>Kebutuhan Kabel Coax</span>
                  </label>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-mono">
                    Meter (m)
                  </span>
                </div>
                <div className="relative mt-1">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.kebutuhanKabelCoax ?? 0}
                    onChange={(e) => handleKabelCoaxChange(Number(e.target.value))}
                    placeholder="0"
                    className="w-full pr-8 pl-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-purple-500 font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">
                    m
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Total kabel Coaxial (jika ada pekerjaan Coax)
                </span>
              </div>
            </div>

            {/* KEBUTUHAN PIT & CHAMBER (HANDHOLE, HANDBOX, MANHOLE) */}
            <div className="pt-3 border-t border-slate-800/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Box className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-200">
                      Kebutuhan Handhole (HH), Handbox (HB) & Manhole (MH)
                    </h5>
                    <p className="text-[10px] text-slate-400">
                      Input kebutuhan bak kontrol, chamber rute, dan manhole relokasi (satuan: unit)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]">
                    Total Pit/Chamber: <strong className="text-cyan-300">{totalAllChambers}</strong> unit
                  </span>
                </div>
              </div>

              {/* 3 Categories: HH, HB, MH */}
              <div className="space-y-3">
                {/* 1. Kebutuhan Handhole (HH) */}
                <div className="p-3 bg-slate-900/80 rounded-xl border border-blue-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                      Kebutuhan Handhole (HH)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Subtotal HH: <b className="text-blue-300">{totalHH}</b> unit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {HH_ITEMS.map((item) => (
                      <div
                        key={item.key}
                        className="p-2 bg-slate-950/90 rounded-lg border border-slate-800 focus-within:border-blue-500 transition"
                      >
                        <label className="text-[10px] font-semibold text-slate-300 block truncate" title={item.label}>
                          {item.label}
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={(formData as any)[item.key] ?? 0}
                            onChange={(e) => handleChamberChange(item.key, Number(e.target.value))}
                            placeholder="0"
                            className="w-full pr-7 pl-2 py-1 bg-slate-900 border border-slate-700/80 rounded-md text-xs font-bold text-white focus:outline-none focus:border-blue-400 font-mono text-center sm:text-left"
                          />
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-normal">
                            unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Kebutuhan Handbox (HB) */}
                <div className="p-3 bg-slate-900/80 rounded-xl border border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      Kebutuhan Handbox (HB)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Subtotal HB: <b className="text-amber-300">{totalHB}</b> unit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {HB_ITEMS.map((item) => (
                      <div
                        key={item.key}
                        className="p-2 bg-slate-950/90 rounded-lg border border-slate-800 focus-within:border-amber-500 transition"
                      >
                        <label className="text-[10px] font-semibold text-slate-300 block truncate" title={item.label}>
                          {item.label}
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={(formData as any)[item.key] ?? 0}
                            onChange={(e) => handleChamberChange(item.key, Number(e.target.value))}
                            placeholder="0"
                            className="w-full pr-7 pl-2 py-1 bg-slate-900 border border-slate-700/80 rounded-md text-xs font-bold text-white focus:outline-none focus:border-amber-400 font-mono text-center sm:text-left"
                          />
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-normal">
                            unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Kebutuhan Manhole (MH) */}
                <div className="p-3 bg-slate-900/80 rounded-xl border border-emerald-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      Kebutuhan Manhole (MH)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Subtotal MH: <b className="text-emerald-300">{totalMH}</b> unit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {MH_ITEMS.map((item) => (
                      <div
                        key={item.key}
                        className="p-2 bg-slate-950/90 rounded-lg border border-slate-800 focus-within:border-emerald-500 transition"
                      >
                        <label className="text-[10px] font-semibold text-slate-300 block truncate" title={item.label}>
                          {item.label}
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={(formData as any)[item.key] ?? 0}
                            onChange={(e) => handleChamberChange(item.key, Number(e.target.value))}
                            placeholder="0"
                            className="w-full pr-7 pl-2 py-1 bg-slate-900 border border-slate-700/80 rounded-md text-xs font-bold text-white focus:outline-none focus:border-emerald-400 font-mono text-center sm:text-left"
                          />
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-normal">
                            unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Optional Logistics / MR / Core Breakdown Expander */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowCoreBreakdown(!showCoreBreakdown)}
                className="flex items-center justify-between w-full py-2 px-3 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800 text-xs font-semibold text-slate-300 transition"
              >
                <div className="flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Rincian Spesifik Core FO & Tipe Coax (Opsional / Breakdown)</span>
                </div>
                {showCoreBreakdown ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {showCoreBreakdown && (
                <div className="mt-3 p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-4 animate-in fade-in duration-200">
                  {/* Nomor MR & Lokasi Gudang */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-800">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Nomor MR (Material Request)
                      </label>
                      <input
                        type="text"
                        value={materialData.nomorMR || ''}
                        onChange={(e) =>
                          setMaterialData({ ...materialData, nomorMR: e.target.value })
                        }
                        placeholder="e.g. 92805"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Alokasi Gudang / Drum Material
                      </label>
                      <input
                        type="text"
                        value={materialData.materialAllocation || ''}
                        onChange={(e) =>
                          setMaterialData({ ...materialData, materialAllocation: e.target.value })
                        }
                        placeholder="e.g. WH CKT / Drum 04"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Core FO Breakdown */}
                  <div>
                    <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block mb-2">
                      Rincian Core Fiber Optic (Meter):
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">FO 96 Core (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcaf00024Fo96Core ?? materialData.bcaf00001Fo96F ?? 0}
                          onChange={(e) => handleCoreChange('bcaf00024Fo96Core', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">FO 144 Core (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcaf00013Fo144Core ?? 0}
                          onChange={(e) => handleCoreChange('bcaf00013Fo144Core', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">FO 48 Core (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcaf00022Fo48Core ?? 0}
                          onChange={(e) => handleCoreChange('bcaf00022Fo48Core', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">FO 24 Core (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcaf00017Fo24Core ?? 0}
                          onChange={(e) => handleCoreChange('bcaf00017Fo24Core', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">FO 12 Core (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcaf00010Fo12Core ?? 0}
                          onChange={(e) => handleCoreChange('bcaf00010Fo12Core', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">FO 288 Core (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcaf00020Fo288Core ?? 0}
                          onChange={(e) => handleCoreChange('bcaf00020Fo288Core', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Coax 800 (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcac0001Coax800 ?? 0}
                          onChange={(e) => handleCoreChange('bcac0001Coax800', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Coax 500 (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={materialData.bcac0002Coax500 ?? 0}
                          onChange={(e) => handleCoreChange('bcac0002Coax500', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 4: SAP Status & Phase FO */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">
              3. SAP Status, Kalender SAP & Phase Relokasi
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  SAP Status
                </label>
                <select
                  value={formData.sap || 'Not Yet'}
                  onChange={(e) => setFormData({ ...formData, sap: e.target.value as SAPStatus })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-medium"
                >
                  <option value="Not Yet">Not Yet</option>
                  <option value="Submit">Submit</option>
                  <option value="Approval Release">Approval Release</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  Submit SAP
                </label>
                <input
                  type="date"
                  value={formData.sapSubmitDate || ''}
                  onChange={(e) => setFormData({ ...formData, sapSubmitDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  Release SAP
                </label>
                <input
                  type="date"
                  value={formData.sapReleaseDate || ''}
                  onChange={(e) => setFormData({ ...formData, sapReleaseDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Project Status
                </label>
                <select
                  value={formData.projectStatus || 'Open'}
                  onChange={(e) =>
                    setFormData({ ...formData, projectStatus: e.target.value as ProjectStatus })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed / Tecodone</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Plan Phase FO
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.planPhaseFO ?? 0}
                  onChange={(e) =>
                    setFormData({ ...formData, planPhaseFO: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Phase Completed FO
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.phaseCompletedFO ?? 0}
                  onChange={(e) =>
                    setFormData({ ...formData, phaseCompletedFO: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 4: CO Activity & Progres Lapangan with Progress Construction (%) */}
          <div className="pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                <span>4. Progres Lapangan & Progress Construction</span>
              </h4>
              <span className="text-[11px] font-semibold text-slate-400">
                Auto-sync status Civil
              </span>
            </div>

            {/* Featured Progress Construction (%) Card */}
            {(() => {
              const currentProgress = getProgressConstruction(formData);
              const styleInfo = getProgressColorStyles(currentProgress);

              return (
                <div className={`mb-4 p-4 rounded-xl border ${styleInfo.borderClass} bg-slate-950/80 shadow-lg space-y-3`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-200">
                          Progress Construction (%)
                        </label>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${styleInfo.badgeClass}`}>
                          {styleInfo.progress}% • Civil Work: {formData.civilWork}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Nilai persentase ini otomatis mengubah status Civil Work (<span className="text-emerald-400 font-semibold">100% = Done</span>, <span className="text-amber-400 font-semibold">1-99% = On Progress</span>, <span className="text-rose-400 font-semibold">0% = Not Yet</span>).
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative w-24">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="1"
                          value={currentProgress}
                          onChange={(e) => handleProgressConstructionChange(Number(e.target.value))}
                          className={`w-full pr-7 pl-3 py-1.5 bg-slate-900 border ${styleInfo.borderClass} rounded-xl text-right font-mono text-sm font-bold ${styleInfo.textClass} focus:outline-none focus:ring-1 focus:ring-blue-500`}
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                          %
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="space-y-1.5">
                    <div className={`w-full h-3 rounded-full ${styleInfo.trackClass} overflow-hidden p-0.5 border border-slate-800`}>
                      <div
                        className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${styleInfo.gradientClass}`}
                        style={{ width: `${currentProgress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span className="text-rose-400 font-medium">0% (Not Yet)</span>
                      <span className="text-amber-400 font-medium">31% - 70%</span>
                      <span className="text-blue-400 font-medium">71% - 99%</span>
                      <span className="text-emerald-400 font-medium">100% (Done)</span>
                    </div>
                  </div>

                  {/* Range Slider & Quick Preset Buttons */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={currentProgress}
                      onChange={(e) => handleProgressConstructionChange(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      {[0, 25, 50, 75, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleProgressConstructionChange(preset)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition border ${
                            currentProgress === preset
                              ? 'bg-blue-600 border-blue-400 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {preset === 0 ? '0% NY' : preset === 100 ? '100% Done' : `${preset}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  CO Activity
                </label>
                <select
                  value={formData.coActivity || 'On Going'}
                  onChange={(e) =>
                    setFormData({ ...formData, coActivity: e.target.value as COActivityStatus })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Done">Done</option>
                  <option value="On Going">On Going</option>
                  <option value="Not Yet">Not Yet</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Civil Work
                </label>
                <select
                  value={formData.civilWork || 'Progress'}
                  onChange={(e) => handleCivilWorkChange(e.target.value as WorkStatus)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Done">Done (100%)</option>
                  <option value="Progress">Progress (1-99%)</option>
                  <option value="Not Yet">Not Yet (0%)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Cable Pulling
                </label>
                <select
                  value={formData.cablePull || 'Progress'}
                  onChange={(e) =>
                    setFormData({ ...formData, cablePull: e.target.value as WorkStatus })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Done">Done</option>
                  <option value="Progress">Progress</option>
                  <option value="Not Yet">Not Yet</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  PO Status
                </label>
                <select
                  value={formData.poStatus || 'Not Yet'}
                  onChange={(e) =>
                    setFormData({ ...formData, poStatus: e.target.value as POStatus })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-medium"
                >
                  <option value="Not Yet">Not Yet</option>
                  <option value="Submit">Submit</option>
                  <option value="Approval">Approval</option>
                  <option value="Release">Release</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  Release PO (Kalender)
                </label>
                <input
                  type="date"
                  value={formData.poReleaseDate || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, poReleaseDate: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 6: CO Type & Dates */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3">
              5. Tipe CO & Tanggal Pelaksanaan
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  CO Type
                </label>
                <select
                  value={formData.coType || 'FO'}
                  onChange={(e) => setFormData({ ...formData, coType: e.target.value as COType })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="FO">FO</option>
                  <option value="Coax">Coax</option>
                  <option value="Fo & Coax">Fo & Coax</option>
                  <option value="On Plan">On Plan</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Bulan Pelaksanaan
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={formData.months || ''}
                    onChange={(e) => setFormData({ ...formData, months: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Pilih Bulan...</option>
                    <option value="Jan">Januari (Jan)</option>
                    <option value="Feb">Februari (Feb)</option>
                    <option value="Mar">Maret (Mar)</option>
                    <option value="Apr">April (Apr)</option>
                    <option value="Mei">Mei (May)</option>
                    <option value="Jun">Juni (Jun)</option>
                    <option value="Jul">Juli (Jul)</option>
                    <option value="Ags">Agustus (Aug)</option>
                    <option value="Sep">September (Sep)</option>
                    <option value="Okt">Oktober (Oct)</option>
                    <option value="Nov">November (Nov)</option>
                    <option value="Des">Desember (Dec)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-indigo-300 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Dateline / Tanggal Pemutusan</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">DD/MM/YYYY</span>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={formData.terminationDate || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, terminationDate: e.target.value })
                    }
                    placeholder="e.g. 25/09/2026"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono font-medium"
                  />
                  <input
                    type="date"
                    title="Pilih dari Kalender"
                    onChange={(e) => {
                      if (e.target.value) {
                        const [y, m, d] = e.target.value.split('-');
                        const formatted = `${d}/${m}/${y}`;
                        const monthNames = [
                          'Jan',
                          'Feb',
                          'Mar',
                          'Apr',
                          'Mei',
                          'Jun',
                          'Jul',
                          'Ags',
                          'Sep',
                          'Okt',
                          'Nov',
                          'Des'
                        ];
                        const monthIdx = parseInt(m, 10) - 1;
                        setFormData({
                          ...formData,
                          terminationDate: formatted,
                          months: monthNames[monthIdx] || formData.months,
                          years: parseInt(y, 10) || formData.years
                        });
                      }
                    }}
                    className="px-2 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Batas tanggal target pemutusan jaringan / cutover relokasi
                </span>
              </div>
            </div>

            <div className="mt-3">
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Catatan & Progres Terkini (Update Remarks)
              </label>
              <textarea
                rows={2}
                value={formData.updateRemarks || ''}
                onChange={(e) => setFormData({ ...formData, updateRemarks: e.target.value })}
                placeholder="e.g. On progres pulling cable, target naik SAP 28/08/2026..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Data Project</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
