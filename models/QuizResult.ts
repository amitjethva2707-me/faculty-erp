import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IStudentResponse {
  questionId: mongoose.Types.ObjectId;
  answer: string;
  isCorrect: boolean;
  marksAwarded: number;
}

export interface IQuizResult extends Document {
  quizId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  studentName?: string;
  score: number;
  totalMarks: number;
  percentage: number;
  responses: IStudentResponse[];
  submittedAt: Date;
  status: 'Pass' | 'Fail';
}

const StudentResponseSchema = new Schema<IStudentResponse>({
  questionId: { type: Schema.Types.ObjectId, required: true },
  answer: { type: String, required: true },
  isCorrect: { type: Boolean, required: true, default: false },
  marksAwarded: { type: Number, required: true, default: 0 },
});

const QuizResultSchema = new Schema<IQuizResult>(
  {
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    studentName: { type: String, trim: true },
    score: { type: Number, required: true, default: 0 },
    totalMarks: { type: Number, required: true },
    percentage: { type: Number, required: true },
    responses: [StudentResponseSchema],
    submittedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['Pass', 'Fail'], required: true },
  },
  { timestamps: true }
);

QuizResultSchema.index({ quizId: 1, studentId: 1 }, { unique: true });

const QuizResult: Model<IQuizResult> =
  (mongoose.models.QuizResult as Model<IQuizResult>) ||
  mongoose.model<IQuizResult>('QuizResult', QuizResultSchema);

export default QuizResult;
