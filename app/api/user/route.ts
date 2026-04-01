import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getUserIdFromRequest } from '@/lib/auth';
import User from '@/models/User';

export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const user = await User.findById(userId).select('-password');
  if (!user) return NextResponse.json({ message: 'Not found' }, { status: 404 });
  return NextResponse.json(user);
}

export async function PUT(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (body.name) update.name = body.name;
  if (body.totalHoursRequired) update.totalHoursRequired = Number(body.totalHoursRequired);
  if (body.startDate) update.startDate = new Date(body.startDate);
  if (body.dayAvailability) update.dayAvailability = body.dayAvailability;
  if (body.customDays !== undefined) update.customDays = body.customDays;
  if (body.worksOnHolidays !== undefined) update.worksOnHolidays = !!body.worksOnHolidays;
  if (body.hoursPerDay) update.hoursPerDay = Number(body.hoursPerDay);
  const user = await User.findByIdAndUpdate(userId, update, { new: true }).select('-password');
  return NextResponse.json(user);
}
