const FIXED: { date: string; name: string }[] = [
  { date: '01-01', name: "New Year's Day" },
  { date: '02-25', name: 'EDSA People Power Revolution Anniversary' },
  { date: '04-09', name: 'Araw ng Kagitingan' },
  { date: '05-01', name: 'Labor Day' },
  { date: '06-12', name: 'Independence Day' },
  { date: '08-21', name: 'Ninoy Aquino Day' },
  { date: '11-01', name: "All Saints' Day" },
  { date: '11-02', name: "All Souls' Day" },
  { date: '11-30', name: 'Bonifacio Day' },
  { date: '12-08', name: 'Feast of the Immaculate Conception' },
  { date: '12-25', name: 'Christmas Day' },
  { date: '12-30', name: 'Rizal Day' },
  { date: '12-31', name: "New Year's Eve" },
];

const MOVEABLE: Record<number, { date: string; name: string }[]> = {
  2024: [
    { date: '03-28', name: 'Maundy Thursday' }, { date: '03-29', name: 'Good Friday' },
    { date: '03-30', name: 'Black Saturday' }, { date: '04-10', name: 'Eid al-Fitr' },
    { date: '06-17', name: 'Eid al-Adha' }, { date: '08-26', name: 'National Heroes Day' },
  ],
  2025: [
    { date: '04-17', name: 'Maundy Thursday' }, { date: '04-18', name: 'Good Friday' },
    { date: '04-19', name: 'Black Saturday' }, { date: '03-30', name: 'Eid al-Fitr' },
    { date: '06-06', name: 'Eid al-Adha' }, { date: '08-25', name: 'National Heroes Day' },
  ],
  2026: [
    { date: '04-02', name: 'Maundy Thursday' }, { date: '04-03', name: 'Good Friday' },
    { date: '04-04', name: 'Black Saturday' }, { date: '03-20', name: 'Eid al-Fitr' },
    { date: '05-27', name: 'Eid al-Adha' }, { date: '08-31', name: 'National Heroes Day' },
  ],
};

export function getHolidayName(date: Date): string | null {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const key = `${mm}-${dd}`;
  const fixed = FIXED.find(h => h.date === key);
  if (fixed) return fixed.name;
  return (MOVEABLE[date.getFullYear()] || []).find(h => h.date === key)?.name ?? null;
}

export function isHoliday(date: Date) { return !!getHolidayName(date); }

export function getHolidaysInRange(start: Date, end: Date) {
  const result: { date: string; name: string }[] = [];
  const cur = new Date(start); cur.setHours(0,0,0,0);
  const e = new Date(end); e.setHours(0,0,0,0);
  while (cur <= e) {
    const name = getHolidayName(cur);
    if (name) result.push({ date: cur.toISOString().split('T')[0], name });
    cur.setDate(cur.getDate() + 1);
  }
  return result;
}
