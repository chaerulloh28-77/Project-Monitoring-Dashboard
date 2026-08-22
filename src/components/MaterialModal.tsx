import { FC, useState, useEffect, FormEvent } from 'react';
import { X, Save, Layers, Package, CheckCircle2 } from 'lucide-react';
import { ProjectItem, ProjectMaterial } from '../types';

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
    bcac0001Coax800: 0,
    bcac0002Coax500: 0,
    bcaf00001Fo96F: 0,
    bcaf00010Fo12Core: 0,
    bcaf00013Fo144Core: 0,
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
    if (project && project.material) {
      setMaterial(project.material);
    } else {
      setMaterial({
        statusApproval: 'Approved',
        nomorMR: '',
        materialAllocation: 'WH CKT',
        panjangRelokasi: 0,
        bcac0001Coax800: 0,
        bcac0002Coax500: 0,
        bcaf00001Fo96F: 0,
        bcaf00010Fo12Core: 0,
        bcaf00013Fo144Core: 0,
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
  }, [project, isOpen]);

  if (!isOpen || !project) return null;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onSaveMaterial(project.id, material);
    onClose();
  };

  const calculateTotalFO = () => {
    return (
      (material.bcaf00001Fo96F || 0) +
      (material.bcaf00010Fo12Core || 0) +
      (material.bcaf00013Fo144Core || 0) +
      (material.bcaf00017Fo24Core || 0) +
      (material.bcaf00020Fo288Core || 0) +
      (material.bcaf00022Fo48Core || 0) +
      (material.bcaf00024Fo96Core || 0)
    );
  };

  const calculateTotalCoax = () => {
    return (material.bcac0001Coax800 || 0) + (material.bcac0002Coax500 || 0);
  };

  const calculateTotalClosures = () => {
    return (
      (material.bfocl0001Closure288 || 0) +
      (material.bfocl0020Closure12 || 0) +
      (material.bfocl0021Closure144 || 0) +
      (material.bfocl0022Closure24 || 0) +
      (material.bfocl0024Closure48 || 0) +
      (material.bfocl0026Closure96 || 0)
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <Package className="w-4 h-4" />
              Alokasi Material & Kabel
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
          {/* Summary Badges */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl">
              <span className="text-[10px] text-purple-400 font-semibold block uppercase">Total Kabel FO</span>
              <span className="text-lg font-bold text-white">{calculateTotalFO()} m</span>
            </div>
            <div className="p-3 bg-pink-950/30 border border-pink-800/40 rounded-xl">
              <span className="text-[10px] text-pink-400 font-semibold block uppercase">Total Kabel Coax</span>
              <span className="text-lg font-bold text-white">{calculateTotalCoax()} m</span>
            </div>
            <div className="p-3 bg-blue-950/30 border border-blue-800/40 rounded-xl">
              <span className="text-[10px] text-blue-400 font-semibold block uppercase">Total Closures</span>
              <span className="text-lg font-bold text-white">{calculateTotalClosures()} pcs</span>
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
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Panjang Relokasi (m)</label>
              <input
                type="number"
                min="0"
                value={material.panjangRelokasi || 0}
                onChange={(e) => setMaterial({ ...material, panjangRelokasi: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-bold"
              />
            </div>
          </div>

          {/* Fiber Optic Cables */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">
              Kabel Fiber Optic (Panjang Meter)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 12 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00010Fo12Core || 0}
                  onChange={(e) => setMaterial({ ...material, bcaf00010Fo12Core: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 24 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00017Fo24Core || 0}
                  onChange={(e) => setMaterial({ ...material, bcaf00017Fo24Core: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 48 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00022Fo48Core || 0}
                  onChange={(e) => setMaterial({ ...material, bcaf00022Fo48Core: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 96 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00024Fo96Core || 0}
                  onChange={(e) => setMaterial({ ...material, bcaf00024Fo96Core: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 144 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00013Fo144Core || 0}
                  onChange={(e) => setMaterial({ ...material, bcaf00013Fo144Core: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">FO 288 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcaf00020Fo288Core || 0}
                  onChange={(e) => setMaterial({ ...material, bcaf00020Fo288Core: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Coax 800</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcac0001Coax800 || 0}
                  onChange={(e) => setMaterial({ ...material, bcac0001Coax800: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Coax 500</label>
                <input
                  type="number"
                  min="0"
                  value={material.bcac0002Coax500 || 0}
                  onChange={(e) => setMaterial({ ...material, bcac0002Coax500: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Closures */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
              Optical Closures (Unit Pcs)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 12 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0020Closure12 || 0}
                  onChange={(e) => setMaterial({ ...material, bfocl0020Closure12: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 24 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0022Closure24 || 0}
                  onChange={(e) => setMaterial({ ...material, bfocl0022Closure24: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 48 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0024Closure48 || 0}
                  onChange={(e) => setMaterial({ ...material, bfocl0024Closure48: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 96 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0026Closure96 || 0}
                  onChange={(e) => setMaterial({ ...material, bfocl0026Closure96: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 144 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0021Closure144 || 0}
                  onChange={(e) => setMaterial({ ...material, bfocl0021Closure144: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Closure 288 Core</label>
                <input
                  type="number"
                  min="0"
                  value={material.bfocl0001Closure288 || 0}
                  onChange={(e) => setMaterial({ ...material, bfocl0001Closure288: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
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
