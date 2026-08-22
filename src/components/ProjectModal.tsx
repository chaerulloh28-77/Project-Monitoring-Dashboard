import { FC, useState, useEffect, FormEvent } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { ProjectItem, SAPStatus, AreaType, NetworkStatus, POStatus, WorkStatus, COActivityStatus, COType, ProjectStatus } from '../types';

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
    sap: 'UP',
    area: 'Jabo 1',
    networkActivityStatus: 'In Progress',
    poStatus: 'RELEASED',
    labourStatusSAP: 'Done',
    materialStatusSAP: 'Done',
    civilWork: 'Progress',
    cablePull: 'Progress',
    years: 2026,
    months: 'Aug',
    terminationDate: '',
    coActivity: 'On Going',
    planPhaseFO: 4,
    phaseCompletedFO: 1,
    coType: 'FO',
    projectStatus: 'Open',
    updateRemarks: ''
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialProject) {
      setFormData(initialProject);
    } else {
      const generatedId = `GOV${Math.floor(1000000 + Math.random() * 900000)}`;
      setFormData({
        id: generatedId,
        projectDefinition: generatedId,
        projectDescription: '',
        vendorName: '',
        sap: 'UP',
        area: 'Jabo 1',
        networkActivityStatus: 'In Progress',
        poStatus: 'RELEASED',
        labourStatusSAP: 'Done',
        materialStatusSAP: 'Done',
        civilWork: 'Progress',
        cablePull: 'Progress',
        years: 2026,
        months: 'Aug',
        terminationDate: '',
        coActivity: 'On Going',
        planPhaseFO: 4,
        phaseCompletedFO: 0,
        coType: 'FO',
        projectStatus: 'Open',
        updateRemarks: ''
      });
    }
    setError('');
  }, [initialProject, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.projectDefinition || !formData.projectDescription) {
      setError('Project Definition dan Deskripsi wajib diisi!');
      return;
    }

    const payload: ProjectItem = {
      id: formData.id || formData.projectDefinition,
      projectDefinition: formData.projectDefinition,
      projectDescription: formData.projectDescription,
      vendorName: formData.vendorName || 'Unknown Vendor',
      sap: (formData.sap as SAPStatus) || 'UP',
      area: (formData.area as AreaType) || 'Jabo 1',
      networkActivityStatus: (formData.networkActivityStatus as NetworkStatus) || 'In Progress',
      poStatus: (formData.poStatus as POStatus) || 'RELEASED',
      labourStatusSAP: (formData.labourStatusSAP as WorkStatus) || 'Done',
      materialStatusSAP: (formData.materialStatusSAP as WorkStatus) || 'Done',
      civilWork: (formData.civilWork as WorkStatus) || 'Progress',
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
      material: formData.material || initialProject?.material,
      updatedAt: new Date().toISOString()
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              {initialProject ? 'Edit Data Project' : 'Input Project Baru'}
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
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Core Identifiers */}
          <div>
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">
              1. Identitas Proyek & Area
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Project Definition *
                </label>
                <input
                  type="text"
                  required
                  value={formData.projectDefinition || ''}
                  onChange={(e) => setFormData({ ...formData, projectDefinition: e.target.value })}
                  placeholder="e.g. GOV0000850"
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

          {/* Section 3: SAP Status & Phase FO */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">
              2. SAP Status & Phase Relokasi
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  SAP Status
                </label>
                <select
                  value={formData.sap || 'UP'}
                  onChange={(e) => setFormData({ ...formData, sap: e.target.value as SAPStatus })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="UP">UP (Uploaded / Approved)</option>
                  <option value="NY">NY (Not Yet)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Project Status
                </label>
                <select
                  value={formData.projectStatus || 'Open'}
                  onChange={(e) => setFormData({ ...formData, projectStatus: e.target.value as ProjectStatus })}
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
                  onChange={(e) => setFormData({ ...formData, planPhaseFO: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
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
                  onChange={(e) => setFormData({ ...formData, phaseCompletedFO: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: CO Activity & Progress */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
              3. CO Activity & Progres Lapangan
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  CO Activity
                </label>
                <select
                  value={formData.coActivity || 'On Going'}
                  onChange={(e) => setFormData({ ...formData, coActivity: e.target.value as COActivityStatus })}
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
                  onChange={(e) => setFormData({ ...formData, civilWork: e.target.value as WorkStatus })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Done">Done</option>
                  <option value="Progress">Progress</option>
                  <option value="Not Yet">Not Yet</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Cable Pulling
                </label>
                <select
                  value={formData.cablePull || 'Progress'}
                  onChange={(e) => setFormData({ ...formData, cablePull: e.target.value as WorkStatus })}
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
                  value={formData.poStatus || 'RELEASED'}
                  onChange={(e) => setFormData({ ...formData, poStatus: e.target.value as POStatus })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="RELEASED">RELEASED</option>
                  <option value="N/A">N/A</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 5: CO Type & Remarks */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3">
              4. Tipe CO & Catatan Pembaruan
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
                <input
                  type="text"
                  value={formData.months || ''}
                  onChange={(e) => setFormData({ ...formData, months: e.target.value })}
                  placeholder="e.g. Aug, Sep, Oct"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Target Termination Date
                </label>
                <input
                  type="text"
                  value={formData.terminationDate || ''}
                  onChange={(e) => setFormData({ ...formData, terminationDate: e.target.value })}
                  placeholder="e.g. 25/09/2026"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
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
