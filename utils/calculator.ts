import { DayAvailability } from '@/types';
import { isHoliday } from './holidays';

export function isWorkDay(date: Date, avail: DayAvailability, customDays: number[], worksOnHolidays: boolean) {
  if (!worksOnHolidays && isHoliday(date)) return false;
  const d = date.getDay();
  if (avail === 'weekdays') return d >= 1 && d <= 5;
  if (avail === 'weekends') return d === 0 || d === 6;
  if (avail === 'everyday') return true;
  if (avail === 'custom') return customDays.includes(d);
  return false;
}

export function calculateCompletionDate(
  startDate: Date, hoursRemaining: number, hoursPerDay: number,
  avail: DayAvailability, customDays: number[], worksOnHolidays: boolean
): Date {
  const cur = new Date(startDate); cur.setHours(0,0,0,0);
  let hours = 0;
  let i = 0;
  while (hours < hoursRemaining && i < 3650) {
    if (isWorkDay(cur, avail, customDays, worksOnHolidays)) hours += hoursPerDay;
    if (hours < hoursRemaining) cur.setDate(cur.getDate() + 1);
    i++;
  }
  return new Date(cur);
}
