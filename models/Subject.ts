import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ISubject extends Document {
  subjectId: string;
  subjectName: string;
  code: string;
  semester: number;
  department: string;
  credits: number;
  facultyAssigned: mongoose.Types.ObjectId;
  totalLectures: number;
  lecturesConducted: number;
  syllabusProgress: number;
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    subjectId:         { type: String, unique: true, sparse: true },
    subjectName:       { type: String, required: true, trim: true },
    code:              { type: String, required: true, unique: true, trim: true },
    semester:          { type: Number, required: true, min: 1, max: 8 },
    department:        { type: String, required: true, trim: true },
    credits:           { type: Number, required: true, default: 3 },
    facultyAssigned:   { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    totalLectures:     { type: Number, default: 40 },
    lecturesConducted: { type: Number, default: 0 },
    syllabusProgress:  { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

SubjectSchema.index({ facultyAssigned: 1 });
SubjectSchema.index({ department: 1, semester: 1 });
SubjectSchema.index({ code: 1 });

const Subject: Model<ISubject> =
  (mongoose.models.Subject as Model<ISubject>) ||
  mongoose.model<ISubject>('Subject', SubjectSchema);

export default Subject;
