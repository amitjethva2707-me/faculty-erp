import mongoose, { Document, Model, Schema } from 'mongoose';

export type QuestionType = 'MCQ' | 'True/False' | 'Short Answer';

export interface IQuestion {
  _id?: mongoose.Types.ObjectId;
  text: string;
  type: QuestionType;
  options?: string[]; // for MCQ
  correctAnswer: string;
  marks: number;
}

export interface IQuiz extends Document {
  title: string;
  subject: string;
  classId: mongoose.Types.ObjectId; // Reference to Class or can just be class details
  semester?: number;
  division?: string;
  totalMarks: number;
  duration: number; // in minutes
  dueDate: Date;
  instructions: string;
  questions: IQuestion[];
  facultyId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  text: { type: String, required: true, trim: true },
  type: { 
    type: String, 
    enum: ['MCQ', 'True/False', 'Short Answer'], 
    required: true 
  },
  options: [{ type: String }],
  correctAnswer: { type: String, required: true },
  marks: { type: Number, required: true, min: 1 },
});

const QuizSchema = new Schema<IQuiz>(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    classId: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    semester: { type: Number },
    division: { type: String },
    totalMarks: { type: Number, required: true, min: 0 },
    duration: { type: Number, required: true, min: 1 }, // in minutes
    dueDate: { type: Date, required: true },
    instructions: { type: String, trim: true },
    questions: [QuestionSchema],
    facultyId: { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
  },
  { timestamps: true }
);

QuizSchema.index({ facultyId: 1, classId: 1 });
QuizSchema.index({ subject: 1 });
QuizSchema.index({ dueDate: 1 });

const Quiz: Model<IQuiz> =
  (mongoose.models.Quiz as Model<IQuiz>) ||
  mongoose.model<IQuiz>('Quiz', QuizSchema);

export default Quiz;
