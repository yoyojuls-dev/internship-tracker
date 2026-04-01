export type DayAvailability = 'weekdays' | 'weekends' | 'everyday' | 'custom';
export type AttendanceStatus = 'present' | 'absent' | 'holiday' | 'none';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  totalHoursRequired: number;
  startDate: string;
  dayAvailability: DayAvailability;
  customDays: number[];
  worksOnHolidays: boolean;
  hoursPerDay: number;
}

export interface IAttendance {
  _id: string;
  userId: string;
  date: string;
  status: AttendanceStatus;
  hoursCompleted: number;
  notes: string;
}

export interface Summary {
  totalHoursRequired: number;
  totalHoursCompleted: number;
  hoursRemaining: number;
  percentageComplete: number;
  presentDays: number;
  absentDays: number;
  holidayDays: number;
  estimatedCompletionDate: string;
}
