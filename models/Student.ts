import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IStudent extends Document {
  studentId: string;
  enrollmentNumber: string;
  fullName: string;
  email: string;
  semester: number;
  branch: string;
  batch: string;
  division: string;
  attendancePercentage: number;
  overallPerformance: number;
  weakStudentFlag: boolean;
  status: 'Active' | 'Warning' | 'Critical';
  contactInfo: {
    phone?: string;
    address?: string;
  };
  parentDetails: {
    fatherName?: string;
    motherName?: string;
    contactNumber?: string;
    email?: string;
  };
  profileImage?: string;
  classId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    studentId:           { type: String, unique: true, sparse: true },
    enrollmentNumber:    { type: String, required: true, unique: true, trim: true },
    fullName:            { type: String, required: true, trim: true },
    email:               { type: String, required: true, unique: true, lowercase: true, trim: true },
    semester:            { type: Number, required: true, min: 1, max: 8 },
    branch:              { type: String, required: true, trim: true },
    batch:               { type: String, required: true },
    division:            { type: String, required: true, default: 'A' },
    attendancePercentage:{ type: Number, default: 0, min: 0, max: 100 },
    overallPerformance:  { type: Number, default: 0, min: 0, max: 100 },
    weakStudentFlag:     { type: Boolean, default: false },
    status:              { type: String, enum: ['Active', 'Warning', 'Critical'], default: 'Active' },
    contactInfo: {
      phone:   { type: String },
      address: { type: String },
    },
    parentDetails: {
      fatherName:    { type: String },
      motherName:    { type: String },
      contactNumber: { type: String },
      email:         { type: String },
    },
    profileImage: { type: String },
    classId: { type: Schema.Types.ObjectId, ref: 'Class' },
  },
  { timestamps: true }
);

// Indexes for performance
StudentSchema.index({ enrollmentNumber: 1 });
StudentSchema.index({ branch: 1, semester: 1 });
StudentSchema.index({ weakStudentFlag: 1 });
StudentSchema.index({ status: 1 });
StudentSchema.index({ fullName: 'text', enrollmentNumber: 'text' });

// Auto-compute weakStudentFlag before save
StudentSchema.pre('save', function () {
  this.weakStudentFlag =
    this.attendancePercentage < 75 || this.overallPerformance < 50;
  if (this.attendancePercentage < 60 || this.overallPerformance < 40) {
    this.status = 'Critical';
  } else if (this.attendancePercentage < 75 || this.overallPerformance < 50) {
    this.status = 'Warning';
  } else {
    this.status = 'Active';
  }
});

const Student: Model<IStudent> =
  (mongoose.models.Student as Model<IStudent>) ||
  mongoose.model<IStudent>('Student', StudentSchema);

export default Student;
