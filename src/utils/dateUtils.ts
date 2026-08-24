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
