import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import QuizResult from "@/models/QuizResult";
import Quiz from "@/models/Quiz";
import mongoose from "mongoose";

export async function GET(request: Request, context: { params: Promise<{ id: string, resultId: string }> }) {
  try {
    const params = await context.params;
    await connectToDatabase();
    
    if (!mongoose.Types.ObjectId.isValid(params.id) || !mongoose.Types.ObjectId.isValid(params.resultId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const quiz = await Quiz.findById(params.id);
    if (!quiz) {
        return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const result = await QuizResult.findOne({ _id: params.resultId, quizId: params.id })
      .populate("studentId", "name rollNumber");

    if (!result) {
        return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }

    return NextResponse.json({ quiz, result });
  } catch (error: any) {
    console.error("GET Detailed Quiz Result Error:", error);
    return NextResponse.json({ error: "Failed to fetch quiz result details" }, { status: 500 });
  }
}
