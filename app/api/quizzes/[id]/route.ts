import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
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
    if (!facultyId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    
    const quiz = await Quiz.findOne({ _id: params.id, facultyId }).populate("classId", "className subject");
    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    return NextResponse.json({ quiz });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch quiz" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const facultyId = await getFacultyId();
    if (!facultyId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    
    const body = await request.json();
    
    // Recalculate total marks if questions are updated
    if (body.questions) {
      body.totalMarks = body.questions.reduce((sum: number, q: any) => sum + Number(q.marks || 1), 0);
    }

    const updatedQuiz = await Quiz.findOneAndUpdate(
      { _id: params.id, facultyId },
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updatedQuiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    return NextResponse.json({ message: "Quiz updated successfully", quiz: updatedQuiz });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to update quiz" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const facultyId = await getFacultyId();
    if (!facultyId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    
    const deletedQuiz = await Quiz.findOneAndDelete({ _id: params.id, facultyId });
    if (!deletedQuiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    return NextResponse.json({ message: "Quiz deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to delete quiz" }, { status: 500 });
  }
}
