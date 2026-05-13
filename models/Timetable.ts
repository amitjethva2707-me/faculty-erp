import mongoose, { Document, Model, Schema } from 'mongoose';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
export type LectureType = 'Lecture' | 'Lab' | 'Tutorial';

export interface ITimetable extends Document {
  subjectName:  string;
  facultyId:    mongoose.Types.ObjectId;
  facultyName:  string;
  dayOfWeek:    DayOfWeek;
  startTime:    string; // "HH:MM" 24-hour
  endTime:      string; // "HH:MM" 24-hour
  classroom:    string;
  lectureType:  LectureType;
  semester:     number;
  division:     string;
  studentCount: number;
  createdAt:    Date;
  updatedAt:    Date;
}

const TimetableSchema = new Schema<ITimetable>(
  {
    subjectName:  { type: String, required: true, trim: true },
    facultyId:    { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    facultyName:  { type: String, required: true, trim: true },
    dayOfWeek:    {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    startTime:    { type: String, required: true },  // "08:00"
    endTime:      { type: String, required: true },  // "09:00"
    classroom:    { type: String, required: true, trim: true },
    lectureType:  { type: String, enum: ['Lecture', 'Lab', 'Tutorial'], required: true },
    semester:     { type: Number, required: true, min: 1, max: 8 },
    division:     { type: String, required: true, trim: true },
    studentCount: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

// Indexes
TimetableSchema.index({ facultyId: 1, dayOfWeek: 1, startTime: 1 });
TimetableSchema.index({ facultyId: 1, dayOfWeek: 1 });
TimetableSchema.index({ semester: 1, division: 1 });

const Timetable: Model<ITimetable> =
  (mongoose.models.Timetable as Model<ITimetable>) ||
  mongoose.model<ITimetable>('Timetable', TimetableSchema);

export default Timetable;
