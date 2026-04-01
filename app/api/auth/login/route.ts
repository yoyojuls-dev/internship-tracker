import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { signToken } from '@/lib/auth';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, password } = await req.json();
    if (!email || !password) return NextResponse.json({ message: 'Email and password required' }, { status: 400 });
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    const token = signToken(String(user._id));
    return NextResponse.json({ token, user: { id: user._id, name: user.name, email: user.email, totalHoursRequired: user.totalHoursRequired, startDate: user.startDate, dayAvailability: user.dayAvailability, customDays: user.customDays, worksOnHolidays: user.worksOnHolidays, hoursPerDay: user.hoursPerDay } });
  } catch (e) { console.error(e); return NextResponse.json({ message: 'Server error' }, { status: 500 }); }
}
