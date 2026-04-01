import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendanceDoc extends Document {
  userId: mongoose.Types.ObjectId;
  date: Date;
  status: string;
  hoursCompleted: number;
  notes: string;
}

const AttendanceSchema = new Schema<IAttendanceDoc>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'holiday', 'none'], default: 'none' },
  hoursCompleted: { type: Number, default: 0 },
  notes: { type: String, default: '' },
}, { timestamps: true });

AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.Attendance as mongoose.Model<IAttendanceDoc> ||
  mongoose.model<IAttendanceDoc>('Attendance', AttendanceSchema);
