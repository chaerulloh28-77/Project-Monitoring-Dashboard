import { FC, useState, useEffect, FormEvent } from 'react';
import { X, Save, Layers, Package, CheckCircle2, Ruler, Box } from 'lucide-react';
import { ProjectItem, ProjectMaterial } from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  calculateFOCoresBreakdown,
  calculateCoaxBreakdown,
  getTotalClosures,
  HH_ITEMS,
  HB_ITEMS,
  MH_ITEMS,
  getTotalHH,
  getTotalHB,
  getTotalMH,
  getTotalChambers
} from '../utils/materialUtils';

interface MaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectItem | null;
  onSaveMaterial: (projectId: string, material: ProjectMaterial) => void;
}

export const MaterialModal: FC<MaterialModalProps> = ({
  isOpen,
  onClose,
  project,
  onSaveMaterial
}) => {
  const [material, setMaterial] = useState<ProjectMaterial>({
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

  useEffect(() => {
    if (project) {
      const pPanjang = getPanjangRelokasi(project);
      const pFO = getKebutuhanKabelFO(project);
      const pCoax = getKebutuhanKabelCoax(project);

      const pHH = {
        hh60x60: project.hh60x60 ?? project.material?.hh60x60 ?? 0,
        hh80x80: project.hh80x80 ?? project.material?.hh80x80 ?? 0,
        hh100x100: project.hh100x100 ?? project.material?.hh100x100 ?? 0,
        hh110x110: project.hh110x110 ?? project.material?.hh110x110 ?? 0,
        hh120x120: project.hh120x120 ?? project.material?.hh120x120 ?? 0,
      };

      const pHB = {
        hb60x60: project.hb60x60 ?? project.material?.hb60x60 ?? 0,
        hb80x80: project.hb80x80 ?? project.material?.hb80x80 ?? 0,
        hb100x100: project.hb100x100 ?? project.material?.hb100x100 ?? 0,
        hb110x110: project.hb110x110 ?? project.material?.hb110x110 ?? 0,
        hb120x120: project.hb120x120 ?? project.material?.hb120x120 ?? 0,
      };

      const pMH = {
        mh60x60: project.mh60x60 ?? project.material?.mh60x60 ?? 0,
        mh80x80: project.mh80x80 ?? project.material?.mh80x80 ?? 0,
        mh100x100: project.mh100x100 ?? project.material?.mh100x100 ?? 0,
        mh110x110: project.mh110x110 ?? project.material?.mh110x110 ?? 0,
        mh120x120: project.mh120x120 ?? project.material?.mh120x120 ?? 0,
      };

      if (project.material) {
        setMaterial({
          ...project.material,
          panjangRelokasi: pPanjang,
          kebutuhanKabelFO: pFO,
          kebutuhanKabelCoax: pCoax,
          ...pHH,
          ...pHB,
          ...pMH
        });
      } else {
        setMaterial({
          statusApproval: 'Approved',
          nomorMR: '',
          materialAllocation: 'WH CKT',
          panjangRelokasi: pPanjang,
          kebutuhanKabelFO: pFO,
          kebutuhanKabelCoax: pCoax,
          ...pHH,
          ...pHB,
          ...pMH,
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
      }
    }
  }, [project, isOpen]);

  if (!isOpen || !project) return null;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onSaveMaterial(project.id, material);
    onClose();
  };

  const handleChamberChange = (key: string, val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : Math.round(val));
    setMaterial((prev) => ({ ...prev, [key]: safeVal }));
  };

  const handleCoreChange = (key: keyof ProjectMaterial, val: number) => {
    const safeVal = Math.max(0, val);
    const updated = { ...material, [key]: safeVal };
    
    // Auto-update FO total if core breakdown items changed
    const newFO = calculateFOCoresBreakdown(updated);
    if (newFO > 0) {
      updated.kebutuhanKabelFO = newFO;
    }

    // Auto-update Coax total if coax items changed
    const newCoax = calculateCoaxBreakdown(updated);
    if (newCoax > 0) {
      updated.kebutuhanKabelCoax = newCoax;
    }

    setMaterial(updated);
  };

  const totalFO = material.kebutuhanKabelFO || calculateFOCoresBreakdown(material) || 0;
  const totalCoax = material.kebutuhanKabelCoax || calculateCoaxBreakdown(material) || 0;
  const totalClosures = getTotalClosures(material);
  const totalCables = totalFO + totalCoax;
  const totalHH = getTotalHH(material);
  const totalHB = getTotalHB(material);
  const totalMH = getTotalMH(material);
  const totalAllChambers = getTotalChambers(material);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <Package className="w-4 h-4" />
              Alokasi Material, Panjang Relokasi & Kabel
            </span>
            <h3 className="text-lg font-bold text-slate-100">
              {project.projectDefinition} - {project.projectDescription}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Summary KPI Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="p-2.5 bg-indigo-950/40 border border-indigo-800/40 rounded-xl">
              <span className="text-[10px] text-indigo-400 font-semibold block uppercase">Panjang Relokasi</span>
              <span className="text-sm font-bold text-white font-mono">
                {(material.panjangRelokasi || 0).toLocaleString()} m
              </span>
            </div>
            <div className="p-2.5 bg-blue-950/40 border border-blue-800/40 rounded-xl">
              <span className="text-[10px] text-blue-400 font-semibold block uppercase">Kabel FO</span>
              <span className="text-sm font-bold text-white font-mono">
                {totalFO.toLocaleString()} m
              </span>
            </div>
            <div className="p-2.5 bg-purple-950/40 border border-purple-800/40 rounded-xl">
              <span className="text-[10px] text-purple-400 font-semibold block uppercase">Kabel Coax</span>
              <span className="text-sm font-bold text-white font-mono">
                {totalCoax.toLocaleString()} m
              </span>
            </div>
            <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded-xl">
              <span className="text-[10px] text-emerald-400 font-semibold block uppercase">Total Kabel</span>
              <span className="text-sm font-bold text-emerald-300 font-mono">
                {totalCables.toLocaleString()} m
              </span>
            </div>
            <div className="p-2.5 bg-cyan-950/40 border border-cyan-800/40 rounded-xl col-span-2 sm:col-span-1">
              <span className="text-[10px] text-cyan-400 font-semibold block uppercase">Total Pit/Chamber</span>
              <span className="text-sm font-bold text-cyan-300 font-mono">
                {totalAllChambers} unit
              </span>
            </div>
          </div>

          {/* Section: Manual Input Primary Fields */}
          <div className="p-4 bg-slate-950 rounded-xl border border-indigo-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-indigo-400" />
                Input Manual Panjang Relokasi, Kabel & Chamber Pit
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Panjang Relokasi (Meter) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={material.panjangRelokasi || 0}
                    onChange={(e) => setMaterial({ ...material, panjangRelokasi: Number(e.target.value) })}
                    className="w-full pl-3 pr-8 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">m</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Kebutuhan Kabel FO (Meter) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={material.kebutuhanKabelFO || 0}
                    onChange={(e) => setMaterial({ ...material, kebutuhanKabelFO: Number(e.target.value) })}
                    className="w-full pl-3 pr-8 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">m</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Kebutuhan Kabel Coaxial (Meter)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={material.kebutuhanKabelCoax || 0}
                    onChange={(e) => setMaterial({ ...material, kebutuhanKabelCoax: Number(e.target.value) })}
                    className="w-full pl-3 pr-8 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-purple-500 font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">m</span>
                </div>
              </div>
            </div>

            {/* Pit & Chamber Inputs (HH, HB, MH) */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Box className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Kebutuhan Handhole (HH), Handbox (HB) & Manhole (MH)</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  Total: <b className="text-cyan-300">{totalAllChambers}</b> unit
                </div>
              </div>

              <div className="space-y-3">
                {/* HH */}
                <div className="p-3 bg-slate-900/80 rounded-xl border border-blue-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                      Kebutuhan Handhole (HH)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Subtotal: <b className="text-blue-300">{totalHH}</b> unit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {HH_ITEMS.map((item) => (
                      <div key={item.key} className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                        <label className="text-[10px] font-semibold text-slate-300 block truncate" title={item.label}>
                          {item.label}
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={(material as any)[item.key] ?? 0}
                            onChange={(e) => handleChamberChange(item.key, Number(e.target.value))}
                            className="w-full pr-7 pl-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs font-bold text-white focus:outline-none focus:border-blue-400 font-mono"
                          />
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                            unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* HB */}
                <div className="p-3 bg-slate-900/80 rounded-xl border border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      Kebutuhan Handbox (HB)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Subtotal: <b className="text-amber-300">{totalHB}</b> unit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {HB_ITEMS.map((item) => (
                      <div key={item.key} className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                        <label className="text-[10px] font-semibold text-slate-300 block truncate" title={item.label}>
                          {item.label}
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={(material as any)[item.key] ?? 0}
                            onChange={(e) => handleChamberChange(item.key, Number(e.target.value))}
                            className="w-full pr-7 pl-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs font-bold text-white focus:outline-none focus:border-amber-400 font-mono"
                          />
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                            unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MH */}
                <div className="p-3 bg-slate-900/80 rounded-xl border border-emerald-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      Kebutuhan Manhole (MH)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Subtotal: <b className="text-emerald-300">{totalMH}</b> unit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {MH_ITEMS.map((item) => (
                      <div key={item.key} className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                        <label className="text-[10px] font-semibold text-slate-300 block truncate" title={item.label}>
                          {item.label}
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={(material as any)[item.key] ?? 0}
                            onChange={(e) => handleChamberChange(item.key, Number(e.target.value))}
                            className="w-full pr-7 pl-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs font-bold text-white focus:outline-none focus:border-emerald-400 font-mono"
                          />
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                            unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Allocation & MR section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Nomor MR</label>
              <input
                type="text"
                value={material.nomorMR || ''}
                onChange={(e) => setMaterial({ ...material, nomorMR: e.target.value })}
                placeholder="e.g. 98393"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Material Allocation</label>
              <select
                value={material.materialAllocation || 'WH CKT'}
                onChange={(e) => setMaterial({ ...material, materialAllocation: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="WH CKT">WH CKT (Warehouse Cengkareng)</option>
                <option value="WH Vendor">WH Vendor</option>
                <option value="WH LN">WH LN (Lintasarta/Logistic)</option>
                <option value="NY">NY (Not Yet Allocated)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Status Approval</label>
              <select
                value={material.statusApproval || 'Approved'}
                onChange={(e) => setMaterial({ ...material, statusApproval: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="Approved">Approved</option>
                <option value="Waiting Approval">Waiting Approval</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Fiber Optic Cables Detail */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
              Rincian Kabel Fiber Optic Berdasarkan Core (Meter)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 12 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00010Fo12Core || 0}
                  onChange={(e) => handleCoreChange('bcaf00010Fo12Core', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 24 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00017Fo24Core || 0}
                  onChange={(e) => handleCoreChange('bcaf00017Fo24Core', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 48 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00022Fo48Core || 0}
                  onChange={(e) => handleCoreChange('bcaf00022Fo48Core', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 96 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00024Fo96Core || material.bcaf00001Fo96F || 0}
                  onChange={(e) => handleCoreChange('bcaf00024Fo96Core', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 144 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00013Fo144Core || 0}
                  onChange={(e) => handleCoreChange('bcaf00013Fo144Core', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 288 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00020Fo288Core || 0}
                  onChange={(e) => handleCoreChange('bcaf00020Fo288Core', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Coax 800</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcac0001Coax800 || 0}
                  onChange={(e) => handleCoreChange('bcac0001Coax800', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Coax 500</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcac0002Coax500 || 0}
                  onChange={(e) => handleCoreChange('bcac0002Coax500', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Closures */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
              Optical Closures (Unit Pcs)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 12 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0020Closure12 || 0}
                  onChange={(e) => handleCoreChange('bfocl0020Closure12', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 24 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0022Closure24 || 0}
                  onChange={(e) => handleCoreChange('bfocl0022Closure24', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 48 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0024Closure48 || 0}
                  onChange={(e) => handleCoreChange('bfocl0024Closure48', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 96 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0026Closure96 || 0}
                  onChange={(e) => handleCoreChange('bfocl0026Closure96', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 144 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0021Closure144 || 0}
                  onChange={(e) => handleCoreChange('bfocl0021Closure144', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 288 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0001Closure288 || 0}
                  onChange={(e) => handleCoreChange('bfocl0001Closure288', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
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
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Alokasi Material</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
