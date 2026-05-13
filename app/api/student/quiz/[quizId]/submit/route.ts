import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Quiz from "@/models/Quiz";
import QuizResult from "@/models/QuizResult";
import mongoose from "mongoose";
import Student from "@/models/Student";

export async function POST(request: Request, context: { params: Promise<{ quizId: string }> }) {
  try {
    const params = await context.params;
    await connectToDatabase();
    
    if (!mongoose.Types.ObjectId.isValid(params.quizId)) {
      return NextResponse.json({ error: "Invalid quiz ID" }, { status: 400 });
    }

    const body = await request.json();
    const { studentId, studentName, answers } = body; // answers: { [questionId]: answerString }

    if (!studentId && !studentName) {
      return NextResponse.json({ error: "Student information is required" }, { status: 400 });
    }

    const quiz = await Quiz.findById(params.quizId);
    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    // Ensure studentId is valid or generate a temporary one if it's open test
    let finalStudentId = studentId;
    if (!finalStudentId || !mongoose.Types.ObjectId.isValid(finalStudentId)) {
       // Check if student with this name exists, or just use a dummy ObjectId for unregistered students
       const dummyStudent = await Student.findOne();
       if (dummyStudent) {
         finalStudentId = dummyStudent._id;
       } else {
         finalStudentId = new mongoose.Types.ObjectId(); 
       }
    }

    let score = 0;
    const responses = [];

    for (const question of quiz.questions) {
      const studentAnswer = answers[question._id?.toString() || ""] || "";
      const isCorrect = studentAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
      const marksAwarded = isCorrect ? question.marks : 0;
      
      score += marksAwarded;
      responses.push({
        questionId: question._id,
        answer: studentAnswer,
        isCorrect,
        marksAwarded
      });
    }

    const percentage = (score / quiz.totalMarks) * 100;
    const status = percentage >= 40 ? "Pass" : "Fail"; // Assuming 40% is pass mark

    // Try to find existing submission to avoid duplicate error
    let quizResult = await QuizResult.findOne({ quizId: params.quizId, studentId: finalStudentId });
    if (quizResult) {
       return NextResponse.json({ error: "You have already submitted this quiz." }, { status: 400 });
    }

    const newResult = new QuizResult({
      quizId: params.quizId,
      studentId: finalStudentId,
      studentName: studentName || "Unknown Student",
      score,
      totalMarks: quiz.totalMarks,
      percentage,
      responses,
      status
    });

    await newResult.save();

    return NextResponse.json({ 
      message: "Quiz submitted successfully", 
      result: {
        score,
        totalMarks: quiz.totalMarks,
        percentage,
        status
      }
    }, { status: 201 });
  } catch (error: any) {
    console.error("POST Quiz Submit Error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ error: "You have already submitted this quiz." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
