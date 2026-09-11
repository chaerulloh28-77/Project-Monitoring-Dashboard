import { ProjectItem } from '../types';

export const INDONESIAN_MONTHS = [
  { short: 'Jan', full: 'Januari', index: 0 },
  { short: 'Feb', full: 'Februari', index: 1 },
  { short: 'Mar', full: 'Maret', index: 2 },
  { short: 'Apr', full: 'April', index: 3 },
  { short: 'Mei', full: 'Mei', index: 4, alt: 'May' },
  { short: 'Jun', full: 'Juni', index: 5 },
  { short: 'Jul', full: 'Juli', index: 6 },
  { short: 'Ags', full: 'Agustus', index: 7, alt: 'Aug' },
  { short: 'Sep', full: 'September', index: 8 },
  { short: 'Okt', full: 'Oktober', index: 9, alt: 'Oct' },
  { short: 'Nov', full: 'November', index: 10 },
  { short: 'Des', full: 'Desember', index: 11, alt: 'Dec' }
];

export const DAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
export const FULL_DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

/**
 * Normalizes month string to 0-11 index
 */
export function getMonthIndex(monthStr?: string): number | null {
  if (!monthStr) return null;
  const m = monthStr.trim().toLowerCase();

  for (const item of INDONESIAN_MONTHS) {
    if (item.short.toLowerCase() === m || item.full.toLowerCase() === m) {
      return item.index;
    }
    if (item.alt && item.alt.toLowerCase() === m) {
      return item.index;
    }
  }

  // Check if it's numeric month (1-12)
  const num = parseInt(m, 10);
  if (!isNaN(num) && num >= 1 && num <= 12) {
    return num - 1;
  }

  return null;
}

/**
 * Extracts day, monthIndex, and year from terminationDate string or project metadata
 */
export function parseProjectDate(project: ProjectItem): {
  day: number | null;
  monthIndex: number | null;
  year: number;
  formatted: string;
} {
  const defaultYear = project.years || 2026;
  let parsedDay: number | null = null;
  let parsedMonthIndex: number | null = getMonthIndex(project.months);
  let parsedYear: number = defaultYear;

  if (project.terminationDate) {
    const raw = project.terminationDate.trim();
    // Patterns: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, DD Month YYYY
    const ddmmyyyy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (ddmmyyyy) {
      const d = parseInt(ddmmyyyy[1], 10);
      const m = parseInt(ddmmyyyy[2], 10) - 1;
      let y = parseInt(ddmmyyyy[3], 10);
      if (y < 100) y += 2000;
      if (d >= 1 && d <= 31 && m >= 0 && m <= 11) {
        parsedDay = d;
        parsedMonthIndex = m;
        parsedYear = y;
      }
    } else {
      const yyyymmdd = raw.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
      if (yyyymmdd) {
        const y = parseInt(yyyymmdd[1], 10);
        const m = parseInt(yyyymmdd[2], 10) - 1;
        const d = parseInt(yyyymmdd[3], 10);
        if (d >= 1 && d <= 31 && m >= 0 && m <= 11) {
          parsedDay = d;
          parsedMonthIndex = m;
          parsedYear = y;
        }
      }
    }
  }

  let formatted = '';
  if (parsedDay !== null && parsedMonthIndex !== null) {
    const monthName = INDONESIAN_MONTHS[parsedMonthIndex]?.short || 'Bln';
    formatted = `${parsedDay} ${monthName} ${parsedYear}`;
  } else if (parsedMonthIndex !== null) {
    const monthName = INDONESIAN_MONTHS[parsedMonthIndex]?.full || project.months;
    formatted = `${monthName} ${parsedYear}`;
  } else {
    formatted = `Tahun ${parsedYear}`;
  }

  return {
    day: parsedDay,
    monthIndex: parsedMonthIndex,
    year: parsedYear,
    formatted
  };
}

/**
 * Returns calendar matrix for given year and monthIndex (0-11)
 * Monday is the start of week (0), Sunday is (6)
 */
export function getMonthCalendarDays(year: number, monthIndex: number) {
  // First day of target month
  const firstDay = new Date(year, monthIndex, 1);
  // Total days in target month
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  // Day of week for 1st of month: 0=Sun, 1=Mon, ..., 6=Sat
  let startDayOfWeek = firstDay.getDay() - 1;
  if (startDayOfWeek === -1) startDayOfWeek = 6; // Sunday becomes 6

  // Total days in previous month
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  interface CalendarDay {
    dayNumber: number;
    monthIndex: number;
    year: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    dateKey: string; // YYYY-MM-DD
  }

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  const days: CalendarDay[] = [];

  // Previous month trailing days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    const mIdx = monthIndex === 0 ? 11 : monthIndex - 1;
    const yNum = monthIndex === 0 ? year - 1 : year;
    const padD = String(dayNum).padStart(2, '0');
    const padM = String(mIdx + 1).padStart(2, '0');
    days.push({
      dayNumber: dayNum,
      monthIndex: mIdx,
      year: yNum,
      isCurrentMonth: false,
      isToday: yNum === currentYear && mIdx === currentMonth && dayNum === currentDay,
      dateKey: `${yNum}-${padM}-${padD}`
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const padD = String(d).padStart(2, '0');
    const padM = String(monthIndex + 1).padStart(2, '0');
    days.push({
      dayNumber: d,
      monthIndex: monthIndex,
      year: year,
      isCurrentMonth: true,
      isToday: year === currentYear && monthIndex === currentMonth && d === currentDay,
      dateKey: `${year}-${padM}-${padD}`
    });
  }

  // Next month leading days to complete grid (42 cells: 6 weeks)
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    const mIdx = monthIndex === 11 ? 0 : monthIndex + 1;
    const yNum = monthIndex === 11 ? year + 1 : year;
    const padD = String(d).padStart(2, '0');
    const padM = String(mIdx + 1).padStart(2, '0');
    days.push({
      dayNumber: d,
      monthIndex: mIdx,
      year: yNum,
      isCurrentMonth: false,
      isToday: yNum === currentYear && mIdx === currentMonth && d === currentDay,
      dateKey: `${yNum}-${padM}-${padD}`
    });
  }

  return days;
}

export interface DatelineInfo {
  dateString: string; // e.g. "25/09/2026" or "Sep 2026" or "Tahun 2026"
  fullDateString: string; // e.g. "25 September 2026"
  hasSpecificDay: boolean;
  daysRemaining: number | null; // positive = future, 0 = today, negative = past
  status: 'overdue' | 'today' | 'urgent' | 'upcoming' | 'month-target' | 'completed' | 'unspecified';
  statusLabel: string;
  badgeClass: string;
  iconColor: string;
  isOverdue: boolean;
}

/**
 * Calculates dateline (tanggal pemutusan / target cutover) information and urgency
 */
export function getProjectDatelineInfo(project: ProjectItem, refDate: Date = new Date()): DatelineInfo {
  const parsed = parseProjectDate(project);
  const isClosed = project.projectStatus === 'Closed' || project.coActivity === 'Done';

  if (isClosed) {
    return {
      dateString: project.terminationDate || parsed.formatted,
      fullDateString: parsed.formatted,
      hasSpecificDay: parsed.day !== null,
      daysRemaining: null,
      status: 'completed',
      statusLabel: 'Selesai',
      badgeClass: 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40',
      iconColor: 'text-emerald-400',
      isOverdue: false
    };
  }

  // If specific day, month, year available
  if (parsed.day !== null && parsed.monthIndex !== null) {
    const targetDate = new Date(parsed.year, parsed.monthIndex, parsed.day);
    const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    const dateStr = `${String(parsed.day).padStart(2, '0')}/${String(parsed.monthIndex + 1).padStart(2, '0')}/${parsed.year}`;
    const monthName = INDONESIAN_MONTHS[parsed.monthIndex]?.full || '';
    const fullDateStr = `${parsed.day} ${monthName} ${parsed.year}`;

    if (diffDays < 0) {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: true,
        daysRemaining: diffDays,
        status: 'overdue',
        statusLabel: `Lewat ${Math.abs(diffDays)} hari`,
        badgeClass: 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950/40',
        iconColor: 'text-rose-400',
        isOverdue: true
      };
    } else if (diffDays === 0) {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: true,
        daysRemaining: 0,
        status: 'today',
        statusLabel: 'Hari Ini!',
        badgeClass: 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse',
        iconColor: 'text-amber-400',
        isOverdue: false
      };
    } else if (diffDays <= 7) {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: true,
        daysRemaining: diffDays,
        status: 'urgent',
        statusLabel: `${diffDays} hari lagi`,
        badgeClass: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
        iconColor: 'text-amber-400',
        isOverdue: false
      };
    } else {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: true,
        daysRemaining: diffDays,
        status: 'upcoming',
        statusLabel: `${diffDays} hari lagi`,
        badgeClass: 'bg-blue-500/15 text-blue-300 border border-blue-500/30',
        iconColor: 'text-blue-400',
        isOverdue: false
      };
    }
  }

  // If only month and year are known
  if (parsed.monthIndex !== null) {
    const currentMonthIdx = refDate.getMonth();
    const currentYear = refDate.getFullYear();
    const monthName = INDONESIAN_MONTHS[parsed.monthIndex]?.short || project.months || 'Bln';
    const dateStr = `${monthName} ${parsed.year}`;
    const fullDateStr = `${INDONESIAN_MONTHS[parsed.monthIndex]?.full || monthName} ${parsed.year}`;

    const isPastMonth = parsed.year < currentYear || (parsed.year === currentYear && parsed.monthIndex < currentMonthIdx);
    const isCurrentMonth = parsed.year === currentYear && parsed.monthIndex === currentMonthIdx;

    if (isPastMonth) {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: false,
        daysRemaining: null,
        status: 'overdue',
        statusLabel: 'Bulan Lalu (Lewat)',
        badgeClass: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
        iconColor: 'text-rose-400',
        isOverdue: true
      };
    } else if (isCurrentMonth) {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: false,
        daysRemaining: null,
        status: 'urgent',
        statusLabel: 'Target Bulan Ini',
        badgeClass: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
        iconColor: 'text-amber-400',
        isOverdue: false
      };
    } else {
      return {
        dateString: dateStr,
        fullDateString: fullDateStr,
        hasSpecificDay: false,
        daysRemaining: null,
        status: 'month-target',
        statusLabel: `Target ${monthName}`,
        badgeClass: 'bg-slate-800 text-slate-300 border border-slate-700',
        iconColor: 'text-indigo-400',
        isOverdue: false
      };
    }
  }

  return {
    dateString: project.terminationDate || `Tahun ${project.years || 2026}`,
    fullDateString: `Tahun ${project.years || 2026}`,
    hasSpecificDay: false,
    daysRemaining: null,
    status: 'unspecified',
    statusLabel: `Tahun ${project.years || 2026}`,
    badgeClass: 'bg-slate-800/80 text-slate-400 border border-slate-700/60',
    iconColor: 'text-slate-500',
    isOverdue: false
  };
}

/**
 * Formats YYYY-MM-DD or DD/MM/YYYY into human-readable Indonesian date string
 */
export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const clean = dateStr.trim();
  if (!clean) return '-';

  // If YYYY-MM-DD
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    const mName = INDONESIAN_MONTHS[m]?.short || isoMatch[2];
    return `${d} ${mName} ${y}`;
  }

  // If DD/MM/YYYY or DD-MM-YYYY
  const ddmmyyyy = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (ddmmyyyy) {
    const d = parseInt(ddmmyyyy[1], 10);
    const m = parseInt(ddmmyyyy[2], 10) - 1;
    let y = parseInt(ddmmyyyy[3], 10);
    if (y < 100) y += 2000;
    const mName = INDONESIAN_MONTHS[m]?.short || String(m + 1);
    return `${d} ${mName} ${y}`;
  }

  return clean;
}

