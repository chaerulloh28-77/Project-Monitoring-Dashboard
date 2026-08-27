import { ProjectItem, PriorityLevel } from '../types';
import { parseProjectDate, getMonthIndex, INDONESIAN_MONTHS, DatelineInfo, getProjectDatelineInfo } from './dateUtils';
import { calculateProjectPriority, PriorityInfo } from './priorityUtils';
import { getProgressConstruction, getProgressColorStyles, ProgressStyleInfo } from './constructionUtils';

export interface ProjectScheduleSpan {
  project: ProjectItem;
  startDate: Date;
  endDate: Date;
  startFormatted: string;
  endFormatted: string;
  durationDays: number;
  progress: number;
  priorityInfo: PriorityInfo;
  datelineInfo: DatelineInfo;
  progressStyle: ProgressStyleInfo;
  isOverdue: boolean;
  statusCategory: 'completed' | 'overdue' | 'in_progress' | 'planned';
  statusLabel: string;
  barColorClass: string;
  barBorderClass: string;
  fillGradientClass: string;
}

export interface TimelineMonthHeader {
  key: string; // e.g. "2025-01"
  year: number;
  monthIndex: number;
  monthName: string;
  shortName: string;
  daysInMonth: number;
  startDate: Date;
  endDate: Date;
  weeks: TimelineWeekHeader[];
}

export interface TimelineWeekHeader {
  key: string;
  weekNumber: number; // 1 to 4/5 in month
  label: string; // e.g. "W1", "W2"
  startDate: Date;
  endDate: Date;
  daysCount: number;
}

/**
 * Calculates start and end Date objects for a project based on its fields
 */
export function getProjectScheduleDates(project: ProjectItem): {
  startDate: Date;
  endDate: Date;
  startFormatted: string;
  endFormatted: string;
  durationDays: number;
} {
  const parsed = parseProjectDate(project);
  const defaultYear = project.years || 2026;
  const projectYear = parsed.year || defaultYear;
  const monthIdx = parsed.monthIndex !== null ? parsed.monthIndex : 0;

  let endDate: Date;
  if (parsed.day !== null && parsed.monthIndex !== null) {
    endDate = new Date(projectYear, parsed.monthIndex, parsed.day);
  } else if (parsed.monthIndex !== null) {
    // End of the target month
    const lastDay = new Date(projectYear, parsed.monthIndex + 1, 0).getDate();
    endDate = new Date(projectYear, parsed.monthIndex, lastDay);
  } else {
    // End of project year
    endDate = new Date(projectYear, 11, 31);
  }

  // Calculate realistic start date based on project month or estimated duration
  let startDate: Date;
  if (parsed.monthIndex !== null) {
    // Start of the specified month
    startDate = new Date(projectYear, parsed.monthIndex, 1);
    // If end date is on or before start date, adjust start date to 14 days earlier
    if (endDate.getTime() <= startDate.getTime()) {
      startDate = new Date(endDate.getTime() - 14 * 24 * 60 * 60 * 1000);
    }
  } else {
    // Start of the year or 60 days before end date
    startDate = new Date(projectYear, 0, 1);
  }

  // Ensure duration is at least 7 days for visibility
  let durationMs = endDate.getTime() - startDate.getTime();
  if (durationMs < 7 * 24 * 60 * 60 * 1000) {
    startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    durationMs = endDate.getTime() - startDate.getTime();
  }

  const durationDays = Math.max(1, Math.round(durationMs / (1000 * 60 * 60 * 24)));

  const startMonthName = INDONESIAN_MONTHS[startDate.getMonth()]?.short || 'Bln';
  const startFormatted = `${startDate.getDate()} ${startMonthName} ${startDate.getFullYear()}`;

  const endMonthName = INDONESIAN_MONTHS[endDate.getMonth()]?.short || 'Bln';
  const endFormatted = `${endDate.getDate()} ${endMonthName} ${endDate.getFullYear()}`;

  return {
    startDate,
    endDate,
    startFormatted,
    endFormatted,
    durationDays
  };
}

/**
 * Derives complete Gantt schedule metrics for a single project
 */
export function getProjectScheduleSpan(project: ProjectItem, refDate: Date = new Date()): ProjectScheduleSpan {
  const dates = getProjectScheduleDates(project);
  const progress = getProgressConstruction(project);
  const priorityInfo = calculateProjectPriority(project, refDate);
  const datelineInfo = getProjectDatelineInfo(project, refDate);
  const progressStyle = getProgressColorStyles(progress);

  const isCompleted = progress === 100 || project.projectStatus === 'Closed' || project.coActivity === 'Done';
  const isOverdue = !isCompleted && datelineInfo.isOverdue;

  let statusCategory: 'completed' | 'overdue' | 'in_progress' | 'planned';
  let statusLabel: string;
  let barColorClass: string;
  let barBorderClass: string;
  let fillGradientClass: string;

  if (isCompleted) {
    statusCategory = 'completed';
    statusLabel = 'Selesai (100%)';
    barColorClass = 'bg-emerald-950/60';
    barBorderClass = 'border-emerald-500/60';
    fillGradientClass = 'from-emerald-500 to-teal-400';
  } else if (isOverdue || priorityInfo.level === 'P1') {
    statusCategory = 'overdue';
    statusLabel = isOverdue ? `Overdue (${datelineInfo.statusLabel})` : 'P1 - Kritis';
    barColorClass = 'bg-rose-950/60';
    barBorderClass = 'border-rose-500/70 shadow-lg shadow-rose-950/50';
    fillGradientClass = 'from-rose-600 via-rose-500 to-amber-500';
  } else if (priorityInfo.level === 'P2' || (progress > 0 && progress < 100)) {
    statusCategory = 'in_progress';
    statusLabel = `Sedang Berjalan (${progress}%)`;
    barColorClass = 'bg-amber-950/50';
    barBorderClass = 'border-amber-500/60';
    fillGradientClass = 'from-amber-500 to-yellow-400';
  } else {
    statusCategory = 'planned';
    statusLabel = 'Terjadwal / On Plan';
    barColorClass = 'bg-indigo-950/50';
    barBorderClass = 'border-indigo-500/50';
    fillGradientClass = 'from-blue-600 to-cyan-400';
  }

  return {
    project,
    startDate: dates.startDate,
    endDate: dates.endDate,
    startFormatted: dates.startFormatted,
    endFormatted: dates.endFormatted,
    durationDays: dates.durationDays,
    progress,
    priorityInfo,
    datelineInfo,
    progressStyle,
    isOverdue,
    statusCategory,
    statusLabel,
    barColorClass,
    barBorderClass,
    fillGradientClass
  };
}

/**
 * Calculates timeline boundary and month structures for all projects
 */
export function generateTimelineRange(
  projects: ProjectItem[],
  customStartYear?: number,
  customEndYear?: number
): {
  minDate: Date;
  maxDate: Date;
  totalDays: number;
  months: TimelineMonthHeader[];
} {
  let minYear = customStartYear || 2025;
  let maxYear = customEndYear || 2026;

  if (!customStartYear || !customEndYear) {
    projects.forEach((p) => {
      if (p.years) {
        if (p.years < minYear) minYear = p.years;
        if (p.years > maxYear) maxYear = p.years;
      }
    });
  }

  const minDate = new Date(minYear, 0, 1);
  const maxDate = new Date(maxYear, 11, 31, 23, 59, 59);
  const totalDays = Math.max(1, Math.round((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)));

  const months: TimelineMonthHeader[] = [];

  for (let y = minYear; y <= maxYear; y++) {
    for (let m = 0; m < 12; m++) {
      const startOfMonth = new Date(y, m, 1);
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const endOfMonth = new Date(y, m, daysInMonth, 23, 59, 59);

      // Generate weeks in month (approx 4-5 weeks)
      const weeks: TimelineWeekHeader[] = [];
      const daysPerWeek = Math.ceil(daysInMonth / 4);
      
      for (let w = 0; w < 4; w++) {
        const startDay = w * daysPerWeek + 1;
        const endDay = Math.min(daysInMonth, (w + 1) * daysPerWeek);
        const wStart = new Date(y, m, startDay);
        const wEnd = new Date(y, m, endDay);
        weeks.push({
          key: `${y}-${m}-W${w + 1}`,
          weekNumber: w + 1,
          label: `M${w + 1}`,
          startDate: wStart,
          endDate: wEnd,
          daysCount: endDay - startDay + 1
        });
      }

      const monthName = INDONESIAN_MONTHS[m]?.full || `Bulan ${m + 1}`;
      const shortName = INDONESIAN_MONTHS[m]?.short || `Bln ${m + 1}`;

      months.push({
        key: `${y}-${String(m + 1).padStart(2, '0')}`,
        year: y,
        monthIndex: m,
        monthName: `${monthName} ${y}`,
        shortName: `${shortName} ${y}`,
        daysInMonth,
        startDate: startOfMonth,
        endDate: endOfMonth,
        weeks
      });
    }
  }

  return {
    minDate,
    maxDate,
    totalDays,
    months
  };
}

/**
 * Calculates horizontal left and width percentage for a project relative to the full timeline range
 */
export function getBarCoordinates(
  startDate: Date,
  endDate: Date,
  timelineMinDate: Date,
  timelineMaxDate: Date
): {
  leftPercent: number;
  widthPercent: number;
} {
  const totalSpanMs = timelineMaxDate.getTime() - timelineMinDate.getTime();
  if (totalSpanMs <= 0) return { leftPercent: 0, widthPercent: 100 };

  const startOffsetMs = Math.max(0, startDate.getTime() - timelineMinDate.getTime());
  const leftPercent = Math.min(100, Math.max(0, (startOffsetMs / totalSpanMs) * 100));

  const durationMs = Math.max(1, endDate.getTime() - startDate.getTime());
  const widthPercent = Math.min(100 - leftPercent, Math.max(1.5, (durationMs / totalSpanMs) * 100));

  return {
    leftPercent,
    widthPercent
  };
}

/**
 * Calculates Today's horizontal position percentage in the timeline
 */
export function getTodayMarkerPosition(
  timelineMinDate: Date,
  timelineMaxDate: Date,
  today: Date = new Date()
): number | null {
  const totalSpanMs = timelineMaxDate.getTime() - timelineMinDate.getTime();
  if (totalSpanMs <= 0) return null;

  const todayOffsetMs = today.getTime() - timelineMinDate.getTime();
  const percent = (todayOffsetMs / totalSpanMs) * 100;

  if (percent < 0 || percent > 100) return null;
  return percent;
}
