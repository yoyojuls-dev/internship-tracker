import { NextRequest, NextResponse } from 'next/server';
import { calculateCompletionDate } from '@/utils/calculator';
import { DayAvailability } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { startDate, totalHoursRequired, dayAvailability, customDays, worksOnHolidays, hoursPerDay } = await req.json();
    if (!startDate || !totalHoursRequired || !dayAvailability)
      return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
    const result = calculateCompletionDate(
      new Date(startDate), Number(totalHoursRequired), Number(hoursPerDay) || 8,
      dayAvailability as DayAvailability, customDays || [], !!worksOnHolidays
    );
    return NextResponse.json({ estimatedCompletionDate: result });
  } catch (e) { console.error(e); return NextResponse.json({ message: 'Error' }, { status: 500 }); }
}
