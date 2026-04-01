import mongoose, { Schema, Document } from 'mongoose';

export interface IUserDoc extends Document {
  name: string;
  email: string;
  password: string;
  totalHoursRequired: number;
  startDate: Date;
  dayAvailability: string;
  customDays: number[];
  worksOnHolidays: boolean;
  hoursPerDay: number;
}

const UserSchema = new Schema<IUserDoc>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  totalHoursRequired: { type: Number, default: 480 },
  startDate: { type: Date, required: true },
  dayAvailability: { type: String, default: 'weekdays' },
  customDays: { type: [Number], default: [] },
  worksOnHolidays: { type: Boolean, default: false },
  hoursPerDay: { type: Number, default: 8 },
}, { timestamps: true });

export default mongoose.models.User as mongoose.Model<IUserDoc> ||
  mongoose.model<IUserDoc>('User', UserSchema);
