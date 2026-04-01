import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { signToken } from '@/lib/auth';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { name, email, password, totalHoursRequired, startDate, dayAvailability, customDays, worksOnHolidays, hoursPerDay } = await req.json();
    if (!name || !email || !password || !startDate || !dayAvailability)
      return NextResponse.json({ message: 'All fields required' }, { status: 400 });
    if (await User.findOne({ email }))
      return NextResponse.json({ message: 'Email already registered' }, { status: 400 });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashed, totalHoursRequired, startDate: new Date(startDate), dayAvailability, customDays: customDays || [], worksOnHolidays: !!worksOnHolidays, hoursPerDay: hoursPerDay || 8 });
    const token = signToken(String(user._id));
    return NextResponse.json({ token, user: { id: user._id, name: user.name, email: user.email, totalHoursRequired: user.totalHoursRequired, startDate: user.startDate, dayAvailability: user.dayAvailability, customDays: user.customDays, worksOnHolidays: user.worksOnHolidays, hoursPerDay: user.hoursPerDay } }, { status: 201 });
  } catch (e) { console.error(e); return NextResponse.json({ message: 'Server error' }, { status: 500 }); }
}
