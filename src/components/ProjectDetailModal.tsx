import { FC } from 'react';
import {
  X,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Building,
  Package,
  Layers,
  FileSpreadsheet,
  Clock,
  Edit,
  Trash2,
  Ruler,
  Zap,
  Flame,
  TrendingUp,
  Box
} from 'lucide-react';
import { ProjectItem } from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  getTotalKebutuhanKabel,
  getTotalClosures,
  formatCableLength,
  getTotalHH,
  getTotalHB,
  getTotalMH,
  getTotalChambers,
  HH_ITEMS,
  HB_ITEMS,
  MH_ITEMS,
  getChamberQuantity
} from '../utils/materialUtils';
import { calculateProjectPriority } from '../utils/priorityUtils';
import { getProjectDatelineInfo, formatDisplayDate } from '../utils/dateUtils';
import { getProgressConstruction, getProgressColorStyles } from '../utils/constructionUtils';

interface ProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectItem | null;
  onEdit: (project: ProjectItem) => void;
  onDelete: (id: string) => void;
  onOpenMaterialModal: (project: ProjectItem) => void;
}

export const ProjectDetailModal: FC<ProjectDetailModalProps> = ({
  isOpen,
  onClose,
  project,
  onEdit,
  onDelete,
  onOpenMaterialModal
}) => {
  if (!isOpen || !project) return null;

  const foCompletionRate = project.planPhaseFO
    ? Math.min(100, Math.round(((project.phaseCompletedFO || 0) / project.planPhaseFO) * 100))
    : 0;

  const priorityInfo = calculateProjectPriority(project);
  const datelineInfo = getProjectDatelineInfo(project);
  const panjangRelokasi = getPanjangRelokasi(project);
  const kabelFO = getKebutuhanKabelFO(project);
  const kabelCoax = getKebutuhanKabelCoax(project);
  const totalKabel = getTotalKebutuhanKabel(project);
  const totalClosures = getTotalClosures(project.material);
  const totalHH = getTotalHH(project);
  const totalHB = getTotalHB(project);
  const totalMH = getTotalMH(project);
  const totalAllChambers = getTotalChambers(project);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono font-bold">
              {project.projectDefinition}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100">
                  {project.projectDescription}
                </h3>
                <span
                  title={priorityInfo.reason}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${priorityInfo.badgeClass}`}
                >
                  <span className={`w-2 h-2 rounded-full ${priorityInfo.dotClass} ${priorityInfo.level === 'P1' ? 'animate-pulse' : ''}`} />
                  <span>Prioritas {priorityInfo.level}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span className="flex items-center gap-1 text-slate-300">
                  <MapPin className="w-3 h-3 text-indigo-400" />
                  {project.area}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  Tahun {project.years} {project.months ? `(${project.months})` : ''}
                </span>
                <span>•</span>
                <span className="text-slate-400">
                  Kriteria: <strong className="text-slate-300">{priorityInfo.reason}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(project);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold transition"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Top 4 KPI Blocks for this project */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Area & Periode info */}
            <div className="p-3 bg-slate-950/80 rounded-xl border border-indigo-900/40">
              <span className="text-[10px] text-indigo-400 font-semibold block uppercase">Area & Periode</span>
              <span className="text-sm font-bold text-white block mt-1">{project.area}</span>
              <span className="text-[11px] text-slate-400">Tahun {project.years}</span>
            </div>

            {/* SAP & Status info */}
            <div className="p-3 bg-slate-950/80 rounded-xl border border-emerald-900/40">
              <span className="text-[10px] text-emerald-400 font-semibold block uppercase">SAP & Status</span>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                    project.sap === 'Approval Release' || project.sap === 'UP'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : project.sap === 'Submit'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  SAP: {project.sap || 'Not Yet'}
                </span>
                <span className="text-xs text-slate-300 font-medium">({project.projectStatus})</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                FO: {project.phaseCompletedFO || 0}/{project.planPhaseFO || 0} Phase ({foCompletionRate}%)
              </span>
            </div>

            {/* CO Activity info */}
            <div className="p-3 bg-slate-950/80 rounded-xl border border-amber-900/40">
              <span className="text-[10px] text-amber-400 font-semibold block uppercase">CO Activity</span>
              <span
                className={`text-xs font-bold block mt-1 ${
                  project.coActivity === 'Done'
                    ? 'text-emerald-400'
                    : project.coActivity === 'On Going'
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {project.coActivity}
              </span>
              <span className="text-[11px] text-slate-400">Civil: {project.civilWork}</span>
            </div>

            {/* CO Type & Cable info */}
            <div className="p-3 bg-slate-950/80 rounded-xl border border-purple-900/40">
              <span className="text-[10px] text-purple-400 font-semibold block uppercase">Tipe CO & Kabel</span>
              <span className="text-sm font-bold text-white block mt-1">{project.coType}</span>
              <span className="text-[11px] text-purple-300">
                {panjangRelokasi > 0 ? `${formatCableLength(panjangRelokasi)} relokasi` : 'Panjang belum diisi'}
              </span>
            </div>
          </div>

          {/* Featured Progress Construction (%) Card */}
          {(() => {
            const progress = getProgressConstruction(project);
            const styleInfo = getProgressColorStyles(progress);
            return (
              <div className={`p-4 rounded-xl border ${styleInfo.borderClass} bg-slate-950/90 shadow-xl space-y-3`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-400 shadow-inner">
                      <TrendingUp className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-100">
                          Progress Construction (%)
                        </h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${styleInfo.badgeClass}`}>
                          {progress}% • Civil Work: {project.civilWork || (progress === 100 ? 'Done' : progress > 0 ? 'Progress' : 'Not Yet')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Indikator progres konstruksi fisik & status pekerjaan lapangan (Otomatis: 100% Done / 1-99% Progress / 0% Not Yet)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className={`px-3.5 py-1.5 rounded-xl border ${styleInfo.borderClass} bg-slate-900 font-mono text-base font-black ${styleInfo.textClass}`}>
                      {progress}%
                    </div>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="space-y-1.5">
                  <div className={`w-full h-3.5 rounded-full ${styleInfo.trackClass} overflow-hidden p-0.5 border border-slate-800`}>
                    <div
                      className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${styleInfo.gradientClass}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-500">
                    <span className={progress === 0 ? 'text-rose-400 font-bold' : ''}>0% (Not Yet)</span>
                    <span className={progress >= 1 && progress <= 30 ? 'text-rose-400 font-bold' : ''}>0 - 30%</span>
                    <span className={progress >= 31 && progress <= 70 ? 'text-amber-400 font-bold' : ''}>31 - 70%</span>
                    <span className={progress >= 71 && progress <= 99 ? 'text-blue-400 font-bold' : ''}>71 - 99%</span>
                    <span className={progress === 100 ? 'text-emerald-400 font-bold' : ''}>100% (Done)</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Section: PANJANG RELOKASI, KEBUTUHAN KABEL FO & COAX HIGHLIGHT */}
          <div className="p-4 bg-slate-950 rounded-xl border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-indigo-400" />
                Spesifikasi Panjang Relokasi & Kebutuhan Kabel
              </h4>
              <button
                onClick={() => {
                  onClose();
                  onOpenMaterialModal(project);
                }}
                className="text-xs text-indigo-400 hover:text-indigo-300 underline font-semibold"
              >
                Kelola Detail Logistik
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* Panjang Relokasi */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-indigo-800/40">
                <span className="text-[10px] text-indigo-400 font-semibold uppercase block">
                  Panjang Relokasi
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-black text-white font-mono">
                    {panjangRelokasi.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400">m</span>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {panjangRelokasi >= 1000 ? `(${(panjangRelokasi / 1000).toFixed(2)} km)` : 'Jalur lapangan'}
                </span>
              </div>

              {/* Kebutuhan Kabel FO */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-blue-800/40">
                <span className="text-[10px] text-blue-400 font-semibold uppercase block">
                  Kebutuhan Kabel FO
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-black text-blue-300 font-mono">
                    {kabelFO.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400">m</span>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {kabelFO >= 1000 ? `(${(kabelFO / 1000).toFixed(2)} km)` : 'Fiber Optic'}
                </span>
              </div>

              {/* Kebutuhan Kabel Coax */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-purple-800/40">
                <span className="text-[10px] text-purple-400 font-semibold uppercase block">
                  Kebutuhan Kabel Coax
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-black text-purple-300 font-mono">
                    {kabelCoax.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400">m</span>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {kabelCoax > 0 ? 'Coaxial Cable' : 'Tidak ada Coax'}
                </span>
              </div>

              {/* Total Kabel */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-emerald-800/40">
                <span className="text-[10px] text-emerald-400 font-semibold uppercase block">
                  Total Estimasi Kabel
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-black text-emerald-300 font-mono">
                    {totalKabel.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400">m</span>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {totalClosures > 0 ? `${totalClosures} Closures` : 'FO + Coax'}
                </span>
              </div>
            </div>

            {/* Chamber & Pit Requirements (HH, HB, MH) */}
            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Box className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Kebutuhan Handhole (HH), Handbox (HB) & Manhole (MH)</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  Total Pit/Chamber: <b className="text-cyan-300">{totalAllChambers}</b> unit
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {/* HH */}
                <div className="p-2.5 bg-slate-900/80 rounded-xl border border-blue-500/20">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-blue-300">Handhole (HH)</span>
                    <span className="text-[10px] font-mono text-blue-400 font-bold">{totalHH} unit</span>
                  </div>
                  <div className="space-y-1 text-[10px] font-mono">
                    {HH_ITEMS.map((item) => {
                      const qty = getChamberQuantity(project, item.key);
                      return (
                        <div key={item.key} className="flex justify-between py-0.5 border-b border-slate-800/60 last:border-0">
                          <span className="text-slate-400 font-sans">{item.label}</span>
                          <span className={qty > 0 ? 'text-white font-bold' : 'text-slate-600'}>
                            {qty} unit
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* HB */}
                <div className="p-2.5 bg-slate-900/80 rounded-xl border border-amber-500/20">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-amber-300">Handbox (HB)</span>
                    <span className="text-[10px] font-mono text-amber-400 font-bold">{totalHB} unit</span>
                  </div>
                  <div className="space-y-1 text-[10px] font-mono">
                    {HB_ITEMS.map((item) => {
                      const qty = getChamberQuantity(project, item.key);
                      return (
                        <div key={item.key} className="flex justify-between py-0.5 border-b border-slate-800/60 last:border-0">
                          <span className="text-slate-400 font-sans">{item.label}</span>
                          <span className={qty > 0 ? 'text-white font-bold' : 'text-slate-600'}>
                            {qty} unit
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* MH */}
                <div className="p-2.5 bg-slate-900/80 rounded-xl border border-emerald-500/20">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-emerald-300">Manhole (MH)</span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">{totalMH} unit</span>
                  </div>
                  <div className="space-y-1 text-[10px] font-mono">
                    {MH_ITEMS.map((item) => {
                      const qty = getChamberQuantity(project, item.key);
                      return (
                        <div key={item.key} className="flex justify-between py-0.5 border-b border-slate-800/60 last:border-0">
                          <span className="text-slate-400 font-sans">{item.label}</span>
                          <span className={qty > 0 ? 'text-white font-bold' : 'text-slate-600'}>
                            {qty} unit
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 1: Detailed Overview Table */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Building className="w-4 h-4 text-blue-400" />
              Informasi Pelaksanaan & Vendor Partner
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Nama Vendor:</span>
                  <span className="font-semibold text-slate-200">{project.vendorName || '-'}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">PO Status:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold ${
                      project.poStatus === 'Release' || project.poStatus === 'RELEASED'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : project.poStatus === 'Approval'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : project.poStatus === 'Submit'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {project.poStatus || 'Not Yet'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-emerald-400" />
                    Release PO (Kalender):
                  </span>
                  <span className="font-mono font-semibold text-emerald-300">
                    {formatDisplayDate(project.poReleaseDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">SAP Status:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold ${
                      project.sap === 'Approval Release' || project.sap === 'UP'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : project.sap === 'Submit'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {project.sap || 'Not Yet'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    Submit SAP (Kalender):
                  </span>
                  <span className="font-mono font-semibold text-cyan-300">
                    {formatDisplayDate(project.sapSubmitDate)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-emerald-400" />
                    Release SAP (Kalender):
                  </span>
                  <span className="font-mono font-semibold text-emerald-300">
                    {formatDisplayDate(project.sapReleaseDate)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Labour Status SAP:</span>
                  <span className="font-semibold text-slate-200">{project.labourStatusSAP || '-'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Material Status SAP:</span>
                  <span className="font-semibold text-slate-200">{project.materialStatusSAP || '-'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Progress Construction:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-amber-300 font-mono">
                      {getProgressConstruction(project)}%
                    </span>
                    <span className="text-xs text-slate-400">
                      (Civil: {project.civilWork})
                    </span>
                  </div>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Civil Work Status:</span>
                  <span className="font-semibold text-slate-200">{project.civilWork || '-'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Cable Pulling Progress:</span>
                  <span className="font-semibold text-slate-200">{project.cablePull || '-'}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Dateline / Tanggal Pemutusan:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-amber-300 font-mono">
                      {datelineInfo.dateString}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${datelineInfo.badgeClass}`}>
                      {datelineInfo.statusLabel}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Network Activity:</span>
                  <span className="font-semibold text-slate-200">{project.networkActivityStatus || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Remarks Card */}
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
              Catatan Progres Lapangan (Update Remarks)
            </span>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800/80 font-mono">
              {project.updateRemarks || 'Tidak ada catatan update untuk project ini.'}
            </p>
          </div>

          {/* Section 3: Material & Inventory Ledger */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                Spesifikasi Logistik Material & Nomor MR
              </h4>
            </div>

            {project.material ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Nomor MR</span>
                  <span className="font-bold text-white">{project.material.nomorMR || '-'}</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Alokasi Gudang</span>
                  <span className="font-bold text-purple-400">
                    {project.material.materialAllocation || '-'}
                  </span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Panjang Relokasi</span>
                  <span className="font-bold text-emerald-400">
                    {panjangRelokasi.toLocaleString()} m
                  </span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Approval Status</span>
                  <span className="font-bold text-blue-400">
                    {project.material.statusApproval || 'Approved'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-900 text-center rounded-lg border border-slate-800 text-xs text-slate-400">
                Data material belum diisi untuk project ini.
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-t border-slate-800">
          <button
            onClick={() => {
              if (confirm(`Yakin ingin menghapus project ${project.projectDefinition}?`)) {
                onDelete(project.id);
                onClose();
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Project Ini</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
