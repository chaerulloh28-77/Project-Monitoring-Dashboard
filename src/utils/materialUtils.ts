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
