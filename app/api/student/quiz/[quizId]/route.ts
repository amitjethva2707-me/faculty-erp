import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Quiz from "@/models/Quiz";
import mongoose from "mongoose";

export async function GET(request: Request, context: { params: Promise<{ quizId: string }> }) {
  try {
    const params = await context.params;
    await connectToDatabase();
    
    if (!mongoose.Types.ObjectId.isValid(params.quizId)) {
      return NextResponse.json({ error: "Invalid quiz ID" }, { status: 400 });
    }

    const quiz = await Quiz.findById(params.quizId).populate("classId", "className subject");
    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    // Remove correct answers before sending to client for security
    const sanitizedQuiz = quiz.toObject();
    sanitizedQuiz.questions = sanitizedQuiz.questions.map((q: any) => ({
      ...q,
      correctAnswer: undefined, // Hide correct answer
    }));

    return NextResponse.json({ quiz: sanitizedQuiz });
  } catch (error: any) {
    console.error("GET Quiz Error:", error);
    return NextResponse.json({ error: "Failed to fetch quiz" }, { status: 500 });
  }
}
