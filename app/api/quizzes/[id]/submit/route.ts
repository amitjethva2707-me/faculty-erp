import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Quiz from "@/models/Quiz";
import QuizResult from "@/models/QuizResult";
import mongoose from "mongoose";

// This API would typically be called by the Student Portal
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    await connectToDatabase();
    
    const body = await request.json();
    const { studentId, studentName, responses } = body;

    if (!studentId || !responses) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const quiz = await Quiz.findById(params.id);
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    let score = 0;
    const evaluatedResponses = [];

    // Evaluate each response
    for (const studentRes of responses) {
      const question = quiz.questions.find((q: any) => q._id.toString() === studentRes.questionId);
      
      let isCorrect = false;
      let marksAwarded = 0;

      if (question) {
        // Simple exact string matching for correctness (can be enhanced)
        isCorrect = (question.correctAnswer.toLowerCase().trim() === studentRes.answer.toLowerCase().trim());
        if (isCorrect) {
          marksAwarded = question.marks;
          score += marksAwarded;
        }
      }

      evaluatedResponses.push({
        questionId: studentRes.questionId,
        answer: studentRes.answer,
        isCorrect,
        marksAwarded,
      });
    }

    const percentage = (score / quiz.totalMarks) * 100;
    const status = percentage >= 40 ? "Pass" : "Fail"; // Assuming 40% is passing

    // Check if result already exists and update, or create new
    const existingResult = await QuizResult.findOne({ quizId: quiz._id, studentId });
    
    let result;
    if (existingResult) {
      existingResult.score = score;
      existingResult.percentage = percentage;
      existingResult.responses = evaluatedResponses;
      existingResult.status = status;
      existingResult.submittedAt = new Date();
      await existingResult.save();
      result = existingResult;
    } else {
      result = new QuizResult({
        quizId: quiz._id,
        studentId,
        studentName,
        score,
        totalMarks: quiz.totalMarks,
        percentage,
        responses: evaluatedResponses,
        status,
      });
      await result.save();
    }

    return NextResponse.json({ 
      message: "Quiz submitted successfully", 
      result: {
        score,
        percentage,
        status,
      } 
    });
  } catch (error: any) {
    console.error("Submit Quiz Error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
