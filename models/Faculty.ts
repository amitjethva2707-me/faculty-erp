import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IFaculty extends Document {
  facultyId: string;
  fullName: string;
  email: string;
  password: string;
  department: string;
  subjectsAssigned: mongoose.Types.ObjectId[];
  phoneNumber?: string;
  profileImage?: string;
  role: 'faculty' | 'admin' | 'hod';
  createdAt: Date;
  updatedAt: Date;
}

const FacultySchema = new Schema<IFaculty>(
  {
    facultyId: { type: String, required: true, unique: true, trim: true },
    fullName:  { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true },
    department:{ type: String, required: true, trim: true },
    subjectsAssigned: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],
    phoneNumber: { type: String, trim: true },
    profileImage:{ type: String },
    role: { type: String, enum: ['faculty', 'admin', 'hod'], default: 'faculty' },
  },
  { timestamps: true }
);

// Indexes
FacultySchema.index({ email: 1 }, { unique: true });
FacultySchema.index({ facultyId: 1 }, { unique: true });
FacultySchema.index({ department: 1 });

const Faculty: Model<IFaculty> =
  (mongoose.models.Faculty as Model<IFaculty>) ||
  mongoose.model<IFaculty>('Faculty', FacultySchema);

export default Faculty;
