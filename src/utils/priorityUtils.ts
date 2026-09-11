import { ProjectItem, PriorityLevel } from '../types';
import { parseProjectDate, getMonthIndex } from './dateUtils';

export interface PriorityInfo {
  level: PriorityLevel;
  label: string;
  reason: string;
  badgeClass: string;
  dotClass: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

/**
 * Checks if the target date or month of a project is the current month
 */
export function isTargetCurrentMonth(project: ProjectItem, refDate: Date = new Date()): boolean {
  const currentYear = refDate.getFullYear();
  const currentMonthIndex = refDate.getMonth();

  const parsed = parseProjectDate(project);
  if (parsed.monthIndex !== null && parsed.monthIndex === currentMonthIndex && parsed.year === currentYear) {
    return true;
  }

  // Also check direct months / years field
  const directMonthIdx = getMonthIndex(project.months);
  const projectYear = project.years || currentYear;
  if (directMonthIdx !== null && directMonthIdx === currentMonthIndex && projectYear === currentYear) {
    return true;
  }

  return false;
}

/**
 * Checks if the target date or month of a project is in the next year (or later)
 */
export function isTargetNextYear(project: ProjectItem, refDate: Date = new Date()): boolean {
  const currentYear = refDate.getFullYear();
  const parsed = parseProjectDate(project);

  if (parsed.year > currentYear) {
    return true;
  }

  if (project.years && project.years > currentYear) {
    return true;
  }

  return false;
}

/**
 * Automatic Priority Logic:
 * - P1 (Merah): Jika 'Status SAP = NY' dan bulan target adalah bulan ini.
 * - P2 (Kuning): Jika 'Civil = Progress' dan 'CO Activity = On Going'.
 * - P3 (Hijau): Jika 'PO = N/A' atau bulan target masih tahun depan (atau default).
 */
export function calculateProjectPriority(project: ProjectItem, refDate: Date = new Date()): PriorityInfo {
  const isCurMonth = isTargetCurrentMonth(project, refDate);
  const isNextYr = isTargetNextYear(project, refDate);

  // Rule 1: P1 (Merah) -> SAP = NY & Target Bulan Ini
  if (project.sap === 'NY' && isCurMonth) {
    return {
      level: 'P1',
      label: 'P1 (Tinggi)',
      reason: 'Status SAP NY & Target Bulan Ini',
      badgeClass: 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950/40',
      dotClass: 'bg-rose-500 shadow-rose-500/50',
      bgClass: 'bg-rose-950/40',
      textClass: 'text-rose-400',
      borderClass: 'border-rose-800/60'
    };
  }

  // Rule 2: P2 (Kuning) -> Civil = Progress & CO Activity = On Going
  if (project.civilWork === 'Progress' && project.coActivity === 'On Going') {
    return {
      level: 'P2',
      label: 'P2 (Sedang)',
      reason: 'Civil Progress & CO On Going',
      badgeClass: 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-950/40',
      dotClass: 'bg-amber-400 shadow-amber-400/50',
      bgClass: 'bg-amber-950/40',
      textClass: 'text-amber-300',
      borderClass: 'border-amber-800/60'
    };
  }

  // Rule 3: P3 (Hijau) -> PO = Not Yet / N/A atau target tahun depan
  const isPONotYet = project.poStatus === 'Not Yet' || project.poStatus === 'N/A';
  if (isPONotYet || isNextYr) {
    const reasonDetail = isPONotYet && isNextYr
      ? 'PO Belum Terbit & Target Tahun Depan'
      : isPONotYet
      ? 'PO Belum Terbit (Not Yet)'
      : 'Target Tahun Depan';

    return {
      level: 'P3',
      label: 'P3 (Normal)',
      reason: reasonDetail,
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-950/40',
      dotClass: 'bg-emerald-400 shadow-emerald-400/50',
      bgClass: 'bg-emerald-950/40',
      textClass: 'text-emerald-400',
      borderClass: 'border-emerald-800/60'
    };
  }

  // Standard fallback default -> P3
  return {
    level: 'P3',
    label: 'P3 (Normal)',
    reason: 'Proyek Reguler / Terjadwal',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
    dotClass: 'bg-emerald-400',
    bgClass: 'bg-emerald-950/30',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-800/40'
  };
}
