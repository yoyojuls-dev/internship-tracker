import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getUserIdFromRequest } from '@/lib/auth';
import Attendance from '@/models/Attendance';
import User from '@/models/User';
import { getHolidaysInRange } from '@/utils/holidays';
import { calculateCompletionDate } from '@/utils/calculator';
import { DayAvailability } from '@/types';
import mongoose from 'mongoose';

// GET /api/attendance?month=YYYY-MM  OR  ?type=summary  OR  ?type=holidays&start=...&end=...
export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  await connectDB();

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');

  // --- Summary ---
  if (type === 'summary') {
    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ message: 'Not found' }, { status: 404 });
    const all = await Attendance.find({ userId: new mongoose.Types.ObjectId(userId) });
    const totalHoursCompleted = all.filter(r => r.status === 'present').reduce((s, r) => s + r.hoursCompleted, 0);
    const presentDays = all.filter(r => r.status === 'present').length;
    const absentDays = all.filter(r => r.status === 'absent').length;
    const holidayDays = all.filter(r => r.status === 'holiday').length;
    const hoursRemaining = Math.max(0, user.totalHoursRequired - totalHoursCompleted);
    const pct = Math.min(100, (totalHoursCompleted / user.totalHoursRequired) * 100);
    const est = calculateCompletionDate(new Date(), hoursRemaining, user.hoursPerDay, user.dayAvailability as DayAvailability, user.customDays, user.worksOnHolidays);
    return NextResponse.json({ totalHoursRequired: user.totalHoursRequired, totalHoursCompleted, hoursRemaining, percentageComplete: Math.round(pct * 10) / 10, presentDays, absentDays, holidayDays, estimatedCompletionDate: est });
  }

  // --- Holidays ---
  if (type === 'holidays') {
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    if (!start || !end) return NextResponse.json({ message: 'start and end required' }, { status: 400 });
    return NextResponse.json(getHolidaysInRange(new Date(start), new Date(end)));
  }

  // --- Monthly attendance ---
  const month = searchParams.get('month'); // YYYY-MM
  let start: Date, end: Date;
  if (month) {
    const [y, m] = month.split('-').map(Number);
    start = new Date(y, m - 1, 1);
    end = new Date(y, m, 0, 23, 59, 59);
  } else {
    const now = new Date();
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  }
  const records = await Attendance.find({ userId: new mongoose.Types.ObjectId(userId), date: { $gte: start, $lte: end } }).sort({ date: 1 });
  return NextResponse.json(records);
}

// PUT /api/attendance  body: { date, status, hoursCompleted, notes }
export async function PUT(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const { date, status, hoursCompleted, notes } = await req.json();
  const d = new Date(date + 'T00:00:00.000Z');
  const record = await Attendance.findOneAndUpdate(
    { userId: new mongoose.Types.ObjectId(userId), date: d },
    { userId, date: d, status, hoursCompleted: status === 'present' ? Number(hoursCompleted) || 0 : 0, notes: notes || '' },
    { upsert: true, new: true }
  );
  return NextResponse.json(record);
}
