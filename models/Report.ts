import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IReport extends Document {
  reportId?: string;
  reportType:    'attendance' | 'marks' | 'performance' | 'assignment' | 'syllabus' | 'general';
  generatedBy:   mongoose.Types.ObjectId;
  generatedDate: Date;
  exportFormat:  'pdf' | 'excel' | 'json';
  reportData:    Record<string, unknown>;
  title:         string;
  description?:  string;
  createdAt:     Date;
  updatedAt:     Date;
}

const ReportSchema = new Schema<IReport>(
  {
    reportId:      { type: String, unique: true, sparse: true },
    reportType:    { type: String, enum: ['attendance', 'marks', 'performance', 'assignment', 'syllabus', 'general'], required: true },
    generatedBy:   { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    generatedDate: { type: Date, default: Date.now },
    exportFormat:  { type: String, enum: ['pdf', 'excel', 'json'], default: 'json' },
    reportData:    { type: Schema.Types.Mixed, default: {} },
    title:         { type: String, required: true },
    description:   { type: String },
  },
  { timestamps: true }
);

ReportSchema.index({ generatedBy: 1 });
ReportSchema.index({ reportType: 1 });
ReportSchema.index({ generatedDate: -1 });

const Report: Model<IReport> =
  (mongoose.models.Report as Model<IReport>) ||
  mongoose.model<IReport>('Report', ReportSchema);

export default Report;
