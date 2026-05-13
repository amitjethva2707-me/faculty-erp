import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IMarks extends Document {
  marksId?: string;
  studentId:     mongoose.Types.ObjectId;
  subjectId:     mongoose.Types.ObjectId;
  facultyId:     mongoose.Types.ObjectId;
  examType:      'Internal' | 'Midterm' | 'Final' | 'Practical' | 'Assignment' | 'Quiz';
  internalMarks: number;
  externalMarks: number;
  totalMarks:    number;
  obtainedMarks: number;
  grade:         string;
  resultStatus:  'Pass' | 'Fail' | 'Pending';
  remarks?:      string;
  createdAt:     Date;
  updatedAt:     Date;
}

function computeGrade(pct: number): string {
  if (pct >= 90) return 'O';
  if (pct >= 80) return 'A+';
  if (pct >= 70) return 'A';
  if (pct >= 60) return 'B+';
  if (pct >= 50) return 'B';
  if (pct >= 40) return 'C';
  return 'F';
}

const MarksSchema = new Schema<IMarks>(
  {
    marksId:       { type: String, unique: true, sparse: true },
    studentId:     { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    subjectId:     { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    facultyId:     { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    examType:      { type: String, enum: ['Internal', 'Midterm', 'Final', 'Practical', 'Assignment', 'Quiz'], required: true },
    internalMarks: { type: Number, default: 0, min: 0 },
    externalMarks: { type: Number, default: 0, min: 0 },
    totalMarks:    { type: Number, required: true },
    obtainedMarks: { type: Number, required: true },
    grade:         { type: String, default: 'Pending' },
    resultStatus:  { type: String, enum: ['Pass', 'Fail', 'Pending'], default: 'Pending' },
    remarks:       { type: String },
  },
  { timestamps: true }
);

MarksSchema.index({ studentId: 1, subjectId: 1, examType: 1 }, { unique: true });
MarksSchema.index({ subjectId: 1, examType: 1 });
MarksSchema.index({ facultyId: 1 });

// Auto-compute grade & resultStatus
MarksSchema.pre('save', function () {
  const pct = this.totalMarks > 0 ? (this.obtainedMarks / this.totalMarks) * 100 : 0;
  this.grade = computeGrade(pct);
  this.resultStatus = pct >= 40 ? 'Pass' : 'Fail';
});

const Marks: Model<IMarks> =
  (mongoose.models.Marks as Model<IMarks>) ||
  mongoose.model<IMarks>('Marks', MarksSchema);

export default Marks;
