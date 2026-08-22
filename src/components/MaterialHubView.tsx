import { FC, useState, useMemo } from 'react';
import {
  Package,
  Layers,
  Search,
  CheckCircle2,
  AlertTriangle,
  Edit,
  FileSpreadsheet,
  Download,
  Filter,
  BarChart3,
  Box,
  Truck
} from 'lucide-react';
import { ProjectItem } from '../types';
import { calculateMaterialDetailedMetrics } from '../utils/metricUtils';

interface MaterialHubViewProps {
  projects: ProjectItem[];
  onOpenMaterialModal: (project: ProjectItem) => void;
  onOpenExportModal: () => void;
}

export const MaterialHubView: FC<MaterialHubViewProps> = ({
  projects,
  onOpenMaterialModal,
  onOpenExportModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  const metrics = useMemo(() => calculateMaterialDetailedMetrics(projects), [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (selectedArea !== 'all' && p.area !== selectedArea) return false;
      if (selectedType !== 'all') {
        const t = (p.coType || '').toLowerCase();
        if (selectedType === 'fo' && !t.includes('fo')) return false;
        if (selectedType === 'coax' && !t.includes('coax')) return false;
      }
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const mDef = p.projectDefinition?.toLowerCase().includes(q);
        const mDesc = p.projectDescription?.toLowerCase().includes(q);
        const mVendor = p.vendorName?.toLowerCase().includes(q);
        const mMR = p.material?.nomorMR?.toLowerCase().includes(q);
        const mAlloc = p.material?.materialAllocation?.toLowerCase().includes(q);
        if (!mDef && !mDesc && !mVendor && !mMR && !mAlloc) return false;
      }
      return true;
    });
  }, [projects, searchTerm, selectedArea, selectedType]);

  return (
    <div id="material-hub-view" className="space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Logistik & Alokasi Material Kabel
            </h2>
            <p className="text-xs text-slate-400">
              Monitoring alokasi kabel Fiber Optic, Coaxial, Nomor MR, Drum Allocation, dan Joint Closure
            </p>
          </div>
        </div>

        <button
          onClick={onOpenExportModal}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Data Material (Excel)</span>
        </button>
      </div>

      {/* 4 Main Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Kabel FO */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-purple-900/40 hover:border-purple-600/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
              Total Kabel Fiber Optic
            </span>
            <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white">
              {metrics.totalFO.toLocaleString()}
              <span className="text-xs font-normal text-slate-400 ml-1">Meter</span>
            </span>
            <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] text-slate-400">
              <span>96F: <b className="text-purple-300">{metrics.fo96F}m</b></span>
              <span>144C: <b className="text-purple-300">{metrics.fo144C}m</b></span>
              <span>48C: <b className="text-purple-300">{metrics.fo48C}m</b></span>
            </div>
          </div>
        </div>

        {/* Total Kabel Coaxial */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-blue-900/40 hover:border-blue-600/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              Total Kabel Coaxial
            </span>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Box className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white">
              {metrics.totalCoax.toLocaleString()}
              <span className="text-xs font-normal text-slate-400 ml-1">Meter</span>
            </span>
            <div className="mt-2 flex items-center gap-4 text-[10px] text-slate-400">
              <span>Coax 800: <b className="text-blue-300">{metrics.coax800}m</b></span>
              <span>Coax 500: <b className="text-blue-300">{metrics.coax500}m</b></span>
            </div>
          </div>
        </div>

        {/* Total Closure Joints */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-900/40 hover:border-emerald-600/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              Total Aksesoris Closure
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white">
              {metrics.totalClosures.toLocaleString()}
              <span className="text-xs font-normal text-slate-400 ml-1">Unit</span>
            </span>
            <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] text-slate-400">
              <span>288: <b className="text-emerald-300">{metrics.closure288}</b></span>
              <span>144: <b className="text-emerald-300">{metrics.closure144}</b></span>
              <span>96: <b className="text-emerald-300">{metrics.closure96}</b></span>
            </div>
          </div>
        </div>

        {/* Drum & Proyek Alokasi */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-900/40 hover:border-amber-600/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Alokasi Drum Terdaftar
            </span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Truck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white">
              {metrics.totalDrums}
              <span className="text-xs font-normal text-slate-400 ml-1">Drum / Paket</span>
            </span>
            <p className="text-[11px] text-slate-400 mt-2">
              Panjang Relokasi: <b className="text-amber-300">{metrics.totalMeters.toLocaleString()} meter</b>
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari Project Definition, MR, Alokasi Drum, Vendor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          >
            <option value="all">Semua Area</option>
            <option value="Jabo 1">Jabo 1</option>
            <option value="Jabo 2">Jabo 2</option>
            <option value="Jabo 3">Jabo 3</option>
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          >
            <option value="all">Semua Tipe</option>
            <option value="fo">Fiber Optic (FO)</option>
            <option value="coax">Coaxial</option>
          </select>
        </div>
      </div>

      {/* Material Allocation Projects Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">Project ID & Definisi</th>
                <th className="py-3.5 px-3">Area & Vendor</th>
                <th className="py-3.5 px-3">Tipe Jaringan</th>
                <th className="py-3.5 px-3">Nomor MR</th>
                <th className="py-3.5 px-3">Alokasi Material / Drum</th>
                <th className="py-3.5 px-3">Panjang Relokasi</th>
                <th className="py-3.5 px-3">Breakdown Kabel Utama</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Tidak ada data alokasi material yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p) => {
                  const mat = p.material;
                  return (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{p.projectDefinition}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">
                          {p.projectDescription}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="font-semibold text-slate-200 block">{p.area}</span>
                        <span className="text-[11px] text-slate-400">{p.vendorName || '-'}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold">
                          {p.coType || 'FO'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-slate-300">
                        {mat?.nomorMR || <span className="text-slate-600">-</span>}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-slate-200 font-medium">
                          {mat?.materialAllocation || <span className="text-slate-600">Belum Dialokasi</span>}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-emerald-400">
                        {mat?.panjangRelokasi ? `${mat.panjangRelokasi.toLocaleString()} m` : '0 m'}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5 text-[11px]">
                          {mat?.bcaf00001Fo96F ? <div>96F: <b className="text-purple-300">{mat.bcaf00001Fo96F}m</b></div> : null}
                          {mat?.bcaf00013Fo144Core ? <div>144C: <b className="text-purple-300">{mat.bcaf00013Fo144Core}m</b></div> : null}
                          {mat?.bcaf00022Fo48Core ? <div>48C: <b className="text-purple-300">{mat.bcaf00022Fo48Core}m</b></div> : null}
                          {mat?.bcac0001Coax800 ? <div>Coax 800: <b className="text-blue-300">{mat.bcac0001Coax800}m</b></div> : null}
                          {!mat?.bcaf00001Fo96F && !mat?.bcaf00013Fo144Core && !mat?.bcaf00022Fo48Core && !mat?.bcac0001Coax800 && (
                            <span className="text-slate-500 italic">Standar alokasi</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onOpenMaterialModal(p)}
                          className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-semibold transition"
                        >
                          Kelola Material
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
