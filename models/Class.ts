import mongoose, { Document, Model, Schema } from 'mongoose';

export type ClassStatus = 'Active' | 'Inactive' | 'Completed';
export type ClassType  = 'Lecture' | 'Lab' | 'Tutorial' | 'Seminar';
export type DayOfWeek  = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface IScheduleSlot {
  day:       DayOfWeek;
  startTime: string; // "HH:MM"
  endTime:   string;
}

export interface IClass extends Document {
  className:     string;
  subject:       string;
  subjectCode:   string;
  semester:      number;
  division:      string;
  branch:        string;
  facultyId:     mongoose.Types.ObjectId;
  facultyName:   string;
  totalStudents: number;
  classroom:     string;
  classType:     ClassType;
  schedule:      IScheduleSlot[];
  status:        ClassStatus;
  academicYear:  string;
  description?:  string;
  createdAt:     Date;
  updatedAt:     Date;
}

const ScheduleSlotSchema = new Schema<IScheduleSlot>(
  {
    day:       {
      type:     String,
      enum:     ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    startTime: { type: String, required: true },
    endTime:   { type: String, required: true },
  },
  { _id: false }
);

const ClassSchema = new Schema<IClass>(
  {
    className:     { type: String, required: true, trim: true },
    subject:       { type: String, required: true, trim: true },
    subjectCode:   { type: String, required: true, trim: true, uppercase: true },
    semester:      { type: Number, required: true, min: 1, max: 8 },
    division:      { type: String, required: true, trim: true },
    branch:        { type: String, required: true, trim: true },
    facultyId:     { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    facultyName:   { type: String, required: true, trim: true },
    totalStudents: { type: Number, required: true, min: 0, default: 0 },
    classroom:     { type: String, required: true, trim: true },
    classType:     {
      type:    String,
      enum:    ['Lecture', 'Lab', 'Tutorial', 'Seminar'],
      default: 'Lecture',
    },
    schedule:      { type: [ScheduleSlotSchema], default: [] },
    status:        {
      type:    String,
      enum:    ['Active', 'Inactive', 'Completed'],
      default: 'Active',
    },
    academicYear:  { type: String, required: true, trim: true },
    description:   { type: String, trim: true },
  },
  { timestamps: true }
);

// Indexes
ClassSchema.index({ facultyId: 1, status: 1 });
ClassSchema.index({ semester: 1, division: 1, branch: 1 });
ClassSchema.index({ subject: 'text', className: 'text', subjectCode: 'text' });
ClassSchema.index({ status: 1, academicYear: 1 });

const Class: Model<IClass> =
  (mongoose.models.Class as Model<IClass>) ||
  mongoose.model<IClass>('Class', ClassSchema);

export default Class;
