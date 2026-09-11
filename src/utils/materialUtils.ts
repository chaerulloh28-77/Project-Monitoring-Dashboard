import { ProjectItem, ProjectMaterial } from '../types';

/**
 * Mendapatkan Panjang Relokasi (dalam meter) dari sebuah proyek
 */
export function getPanjangRelokasi(project?: ProjectItem | null): number {
  if (!project) return 0;
  if (typeof project.panjangRelokasi === 'number' && !isNaN(project.panjangRelokasi)) {
    return project.panjangRelokasi;
  }
  if (project.material && typeof project.material.panjangRelokasi === 'number' && !isNaN(project.material.panjangRelokasi)) {
    return project.material.panjangRelokasi;
  }
  return 0;
}

/**
 * Menghitung rincian kabel FO dari core breakdown jika ada
 */
export function calculateFOCoresBreakdown(material?: ProjectMaterial | null): number {
  if (!material) return 0;
  return (
    (material.bcaf00001Fo96F || 0) +
    (material.bcaf00010Fo12Core || 0) +
    (material.bcaf00013Fo144Core || 0) +
    (material.bcaf00014Fo2CoreFlat || 0) +
    (material.bcaf00017Fo24Core || 0) +
    (material.bcaf00020Fo288Core || 0) +
    (material.bcaf00022Fo48Core || 0) +
    (material.bcaf00024Fo96Core || 0)
  );
}

/**
 * Menghitung rincian kabel Coax dari tipe jika ada
 */
export function calculateCoaxBreakdown(material?: ProjectMaterial | null): number {
  if (!material) return 0;
  return (material.bcac0001Coax800 || 0) + (material.bcac0002Coax500 || 0);
}

/**
 * Mendapatkan Total Kebutuhan Kabel FO (dalam meter)
 */
export function getKebutuhanKabelFO(project?: ProjectItem | null): number {
  if (!project) return 0;

  // 1. Cek manual input di project.kebutuhanKabelFO
  if (typeof project.kebutuhanKabelFO === 'number' && project.kebutuhanKabelFO > 0) {
    return project.kebutuhanKabelFO;
  }

  // 2. Cek manual input di project.material.kebutuhanKabelFO
  if (project.material && typeof project.material.kebutuhanKabelFO === 'number' && project.material.kebutuhanKabelFO > 0) {
    return project.material.kebutuhanKabelFO;
  }

  // 3. Cek sum dari material core breakdown
  const breakdownSum = calculateFOCoresBreakdown(project.material);
  if (breakdownSum > 0) return breakdownSum;

  // 4. Default fallback dari panjang relokasi jika tipe adalah FO
  const isFO = (project.coType || '').toLowerCase().includes('fo');
  if (isFO) {
    const panjang = getPanjangRelokasi(project);
    if (panjang > 0) return panjang;
  }

  return 0;
}

/**
 * Mendapatkan Total Kebutuhan Kabel Coaxial (dalam meter)
 */
export function getKebutuhanKabelCoax(project?: ProjectItem | null): number {
  if (!project) return 0;

  // 1. Cek manual input di project.kebutuhanKabelCoax
  if (typeof project.kebutuhanKabelCoax === 'number' && project.kebutuhanKabelCoax > 0) {
    return project.kebutuhanKabelCoax;
  }

  // 2. Cek manual input di project.material.kebutuhanKabelCoax
  if (project.material && typeof project.material.kebutuhanKabelCoax === 'number' && project.material.kebutuhanKabelCoax > 0) {
    return project.material.kebutuhanKabelCoax;
  }

  // 3. Cek sum dari material coax breakdown
  const breakdownSum = calculateCoaxBreakdown(project.material);
  if (breakdownSum > 0) return breakdownSum;

  // 4. Default fallback jika tipe Coax
  const isCoax = (project.coType || '').toLowerCase().includes('coax');
  if (isCoax) {
    const panjang = getPanjangRelokasi(project);
    if (panjang > 0) return panjang;
  }

  return 0;
}

/**
 * Mendapatkan Total Seluruh Kebutuhan Kabel (FO + Coax)
 */
export function getTotalKebutuhanKabel(project?: ProjectItem | null): number {
  return getKebutuhanKabelFO(project) + getKebutuhanKabelCoax(project);
}

/**
 * Menghitung Total Jumlah Joint Closure
 */
export function getTotalClosures(material?: ProjectMaterial | null): number {
  if (!material) return 0;
  return (
    (material.bfocl0001Closure288 || 0) +
    (material.bfocl0020Closure12 || 0) +
    (material.bfocl0021Closure144 || 0) +
    (material.bfocl0022Closure24 || 0) +
    (material.bfocl0024Closure48 || 0) +
    (material.bfocl0026Closure96 || 0)
  );
}

/**
 * Format meter ke satuan yang rapi (e.g., 1.250 m atau 1,25 km)
 */
export function formatCableLength(meters: number): string {
  if (!meters || meters <= 0) return '0 m';
  if (meters >= 1000) {
    return `${(meters / 1000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} km`;
  }
  return `${meters.toLocaleString('id-ID')} m`;
}

export interface ChamberItemDef {
  key: string;
  label: string;
  category: 'HH' | 'HB' | 'MH';
  size: string;
}

export const HH_ITEMS: ChamberItemDef[] = [
  { key: 'hh60x60', label: 'HH 60x60', category: 'HH', size: '60x60' },
  { key: 'hh80x80', label: 'HH 80x80', category: 'HH', size: '80x80' },
  { key: 'hh100x100', label: 'HH 100x100', category: 'HH', size: '100x100' },
  { key: 'hh110x110', label: 'HH 110x110', category: 'HH', size: '110x110' },
  { key: 'hh120x120', label: 'HH 120x120', category: 'HH', size: '120x120' }
];

export const HB_ITEMS: ChamberItemDef[] = [
  { key: 'hb60x60', label: 'HB 60x60', category: 'HB', size: '60x60' },
  { key: 'hb80x80', label: 'HB 80x80', category: 'HB', size: '80x80' },
  { key: 'hb100x100', label: 'HB 100x100', category: 'HB', size: '100x100' },
  { key: 'hb110x110', label: 'HB 110x110', category: 'HB', size: '110x110' },
  { key: 'hb120x120', label: 'HB 120x120', category: 'HB', size: '120x120' }
];

export const MH_ITEMS: ChamberItemDef[] = [
  { key: 'mh60x60', label: 'MH 60x60', category: 'MH', size: '60x60' },
  { key: 'mh80x80', label: 'MH 80x80', category: 'MH', size: '80x80' },
  { key: 'mh100x100', label: 'MH 100x100', category: 'MH', size: '100x100' },
  { key: 'mh110x110', label: 'MH 110x110', category: 'MH', size: '110x110' },
  { key: 'mh120x120', label: 'MH 120x120', category: 'MH', size: '120x120' }
];

export const ALL_CHAMBER_ITEMS: ChamberItemDef[] = [
  ...HH_ITEMS,
  ...HB_ITEMS,
  ...MH_ITEMS
];

/**
 * Mengambil kuantitas suatu tipe chamber (HH/HB/MH) dari project atau material
 */
export function getChamberQuantity(project?: ProjectItem | ProjectMaterial | null, key?: string): number {
  if (!project || !key) return 0;
  const p = project as any;
  if (typeof p[key] === 'number' && !isNaN(p[key])) {
    return p[key];
  }
  if (p.material && typeof p.material[key] === 'number' && !isNaN(p.material[key])) {
    return p.material[key];
  }
  return 0;
}

/**
 * Total Handhole (HH)
 */
export function getTotalHH(project?: ProjectItem | ProjectMaterial | null): number {
  return HH_ITEMS.reduce((sum, item) => sum + getChamberQuantity(project, item.key), 0);
}

/**
 * Total Handbox (HB)
 */
export function getTotalHB(project?: ProjectItem | ProjectMaterial | null): number {
  return HB_ITEMS.reduce((sum, item) => sum + getChamberQuantity(project, item.key), 0);
}

/**
 * Total Manhole (MH)
 */
export function getTotalMH(project?: ProjectItem | ProjectMaterial | null): number {
  return MH_ITEMS.reduce((sum, item) => sum + getChamberQuantity(project, item.key), 0);
}

/**
 * Total seluruh Chamber (HH + HB + MH)
 */
export function getTotalChambers(project?: ProjectItem | ProjectMaterial | null): number {
  return getTotalHH(project) + getTotalHB(project) + getTotalMH(project);
}

/**
 * Mengembalikan daftar chamber yang kuantitasnya > 0
 */
export function getActiveChambersList(project?: ProjectItem | ProjectMaterial | null): { item: ChamberItemDef; qty: number }[] {
  return ALL_CHAMBER_ITEMS.map((item) => ({
    item,
    qty: getChamberQuantity(project, item.key)
  })).filter((x) => x.qty > 0);
}

