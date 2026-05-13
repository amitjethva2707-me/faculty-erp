import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IAttendance extends Document {
  attendanceId?: string;
  studentId:  mongoose.Types.ObjectId;
  classId:    mongoose.Types.ObjectId;
  facultyId:  mongoose.Types.ObjectId;
  date:       Date;
  status:     'Present' | 'Absent' | 'Late';
  remarks?:   string;
  createdAt:  Date;
  updatedAt:  Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    attendanceId: { type: String, unique: true, sparse: true },
    studentId:    { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    classId:      { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    facultyId:    { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    date:         { type: Date, required: true },
    status:       { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
    remarks:      { type: String, trim: true },
  },
  { timestamps: true }
);

// Compound index — one record per student per class per day
AttendanceSchema.index({ studentId: 1, classId: 1, date: 1 }, { unique: true });
AttendanceSchema.index({ classId: 1, date: 1 });
AttendanceSchema.index({ facultyId: 1, date: 1 });
AttendanceSchema.index({ studentId: 1, date: 1 });

const Attendance: Model<IAttendance> =
  (mongoose.models.Attendance as Model<IAttendance>) ||
  mongoose.model<IAttendance>('Attendance', AttendanceSchema);

export default Attendance;
