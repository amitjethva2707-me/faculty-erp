import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import QuizResult from "@/models/QuizResult";
import Quiz from "@/models/Quiz";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import mongoose from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key_for_faculty_portal_2026";

async function getFacultyId() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("faculty_token")?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, new TextEncoder().encode(JWT_SECRET));
    return payload.id as string;
  } catch (error) {
    return null;
  }
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const facultyId = await getFacultyId();
    
    // We can also let students view their own result but typically this endpoint 
    // without student token is meant for faculty or public if authorized differently.
    // Assuming faculty viewing results for a quiz here.
    if (!facultyId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid quiz ID" }, { status: 400 });
    }

    const quiz = await Quiz.findOne({ _id: params.id, facultyId });
    if (!quiz) {
        return NextResponse.json({ error: "Quiz not found or unauthorized" }, { status: 404 });
    }

    const results = await QuizResult.find({ quizId: params.id })
      .populate("studentId", "name rollNumber")
      .sort({ submittedAt: -1 });

    return NextResponse.json({ quiz, results });
  } catch (error: any) {
    console.error("GET Quiz Results Error:", error);
    return NextResponse.json({ error: "Failed to fetch quiz results" }, { status: 500 });
  }
}
