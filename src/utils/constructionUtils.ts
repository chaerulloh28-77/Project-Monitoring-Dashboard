import { ProjectItem, WorkStatus } from '../types';

export interface ProgressStyleInfo {
  progress: number;
  label: string;
  category: 'low' | 'medium' | 'high' | 'completed';
  barClass: string;
  gradientClass: string;
  textClass: string;
  badgeClass: string;
  trackClass: string;
  borderClass: string;
  dotClass: string;
}

/**
 * Gets normalized progress construction percentage (0 - 100)
 */
export function getProgressConstruction(project: Partial<ProjectItem>): number {
  if (project.progressConstruction !== undefined && project.progressConstruction !== null && !isNaN(Number(project.progressConstruction))) {
    return Math.min(100, Math.max(0, Math.round(Number(project.progressConstruction))));
  }

  // Fallback based on civil work status if not explicitly recorded
  if (project.civilWork === 'Done') {
    return 100;
  }
  if (project.civilWork === 'Not Yet') {
    return 0;
  }
  if (project.civilWork === 'Progress' || project.civilWork === 'Half Taken') {
    if (project.planPhaseFO && project.phaseCompletedFO && project.planPhaseFO > 0) {
      const pct = Math.round((project.phaseCompletedFO / project.planPhaseFO) * 100);
      return Math.min(95, Math.max(15, pct));
    }
    return 50;
  }

  return 0;
}

/**
 * Derives Civil Work status automatically from progress percentage
 * - 100% -> 'Done'
 * - 1% - 99% -> 'Progress'
 * - 0% -> 'Not Yet'
 */
export function getConstructionStatusFromProgress(progress: number): WorkStatus {
  const safeProgress = Math.min(100, Math.max(0, Number(progress) || 0));
  if (safeProgress >= 100) {
    return 'Done';
  }
  if (safeProgress > 0) {
    return 'Progress';
  }
  return 'Not Yet';
}

/**
 * Derives default progress percentage from Civil Work status
 */
export function getProgressFromConstructionStatus(status: WorkStatus, currentProgress?: number): number {
  const safeCurrent = currentProgress !== undefined && !isNaN(Number(currentProgress)) ? Number(currentProgress) : null;
  
  if (status === 'Done') {
    return 100;
  }
  if (status === 'Not Yet') {
    return 0;
  }
  if (status === 'Progress' || status === 'Half Taken') {
    if (safeCurrent !== null && safeCurrent > 0 && safeCurrent < 100) {
      return safeCurrent;
    }
    return 50;
  }
  return 0;
}

/**
 * Returns dynamic color schemes according to progress percentage:
 * - 0 - 30%: Merah (Low/Initial)
 * - 31 - 70%: Kuning / Amber (Mid Progress)
 * - 71 - 99%: Biru / Cyan (High Progress)
 * - 100%: Hijau Terang (Completed)
 */
export function getProgressColorStyles(progressValue: number): ProgressStyleInfo {
  const progress = Math.min(100, Math.max(0, Math.round(Number(progressValue) || 0)));

  if (progress === 100) {
    return {
      progress,
      label: '100% (Done)',
      category: 'completed',
      barClass: 'bg-emerald-500',
      gradientClass: 'from-emerald-500 to-teal-400',
      textClass: 'text-emerald-400',
      badgeClass: 'bg-emerald-950/60 text-emerald-300 border border-emerald-600/50 shadow-sm shadow-emerald-950/60',
      trackClass: 'bg-emerald-950/40',
      borderClass: 'border-emerald-500/40',
      dotClass: 'bg-emerald-400'
    };
  }

  if (progress >= 71) {
    return {
      progress,
      label: `${progress}% (High Progress)`,
      category: 'high',
      barClass: 'bg-blue-500',
      gradientClass: 'from-blue-600 to-cyan-400',
      textClass: 'text-blue-400',
      badgeClass: 'bg-blue-950/60 text-blue-300 border border-blue-600/50 shadow-sm shadow-blue-950/60',
      trackClass: 'bg-blue-950/40',
      borderClass: 'border-blue-500/40',
      dotClass: 'bg-blue-400'
    };
  }

  if (progress >= 31) {
    return {
      progress,
      label: `${progress}% (On Progress)`,
      category: 'medium',
      barClass: 'bg-amber-500',
      gradientClass: 'from-amber-600 to-amber-400',
      textClass: 'text-amber-400',
      badgeClass: 'bg-amber-950/60 text-amber-300 border border-amber-600/50 shadow-sm shadow-amber-950/60',
      trackClass: 'bg-amber-950/40',
      borderClass: 'border-amber-500/40',
      dotClass: 'bg-amber-400'
    };
  }

  // 0 - 30%
  return {
    progress,
    label: progress === 0 ? '0% (Not Yet)' : `${progress}% (Initial Progress)`,
    category: 'low',
    barClass: 'bg-rose-500',
    gradientClass: 'from-rose-600 to-rose-400',
    textClass: 'text-rose-400',
    badgeClass: 'bg-rose-950/60 text-rose-300 border border-rose-600/50 shadow-sm shadow-rose-950/60',
    trackClass: 'bg-rose-950/40',
    borderClass: 'border-rose-500/40',
    dotClass: 'bg-rose-500'
  };
}
