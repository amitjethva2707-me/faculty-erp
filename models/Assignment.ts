import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IAssignment extends Document {
  assignmentId?: string;
  title:           string;
  description:     string;
  subjectId:       mongoose.Types.ObjectId;
  facultyId:       mongoose.Types.ObjectId;
  dueDate:         Date;
  uploadedFiles:   string[];
  fileUrl?:        string;
  fileName?:       string;
  fileType?:       string;
  uploadedAt?:     Date;
  submissionStatus:'active' | 'closed' | 'draft';
  totalStudents:   number;
  submittedCount:  number;
  maxMarks:        number;
  createdAt:       Date;
  updatedAt:       Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    assignmentId:     { type: String, unique: true, sparse: true },
    title:            { type: String, required: true, trim: true },
    description:      { type: String, default: '' },
    subjectId:        { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    facultyId:        { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    dueDate:          { type: Date, required: true },
    uploadedFiles:    [{ type: String }],
    fileUrl:          { type: String },
    fileName:         { type: String },
    fileType:         { type: String },
    uploadedAt:       { type: Date },
    submissionStatus: { type: String, enum: ['active', 'closed', 'draft'], default: 'active' },
    totalStudents:    { type: Number, default: 0 },
    submittedCount:   { type: Number, default: 0 },
    maxMarks:         { type: Number, default: 10 },
  },
  { timestamps: true }
);

AssignmentSchema.index({ facultyId: 1 });
AssignmentSchema.index({ subjectId: 1 });
AssignmentSchema.index({ dueDate: 1 });
AssignmentSchema.index({ submissionStatus: 1 });

const Assignment: Model<IAssignment> =
  (mongoose.models.Assignment as Model<IAssignment>) ||
  mongoose.model<IAssignment>('Assignment', AssignmentSchema);

export default Assignment;
