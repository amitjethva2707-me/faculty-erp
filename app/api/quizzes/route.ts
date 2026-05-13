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

export async function GET(request: Request) {
  try {
    const facultyId = await getFacultyId();
    if (!facultyId || !mongoose.Types.ObjectId.isValid(facultyId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    
    // Fetch quizzes created by the faculty, populating class details
    const quizzes = await Quiz.find({ facultyId })
      .populate("classId", "className subject")
      .sort({ createdAt: -1 });

    return NextResponse.json({ quizzes });
  } catch (error: any) {
    console.error("GET Quizzes Error:", error);
    return NextResponse.json({ error: "Failed to fetch quizzes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const facultyId = await getFacultyId();
    if (!facultyId || !mongoose.Types.ObjectId.isValid(facultyId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    
    const body = await request.json();
    const { title, subject, classId, duration, dueDate, instructions, questions } = body;

    const missingFields = [];
    if (!title) missingFields.push("title");
    if (!subject) missingFields.push("subject");
    if (!classId) missingFields.push("classId");
    if (!dueDate) missingFields.push("dueDate");
    if (!questions || questions.length === 0) missingFields.push("at least one question");

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return NextResponse.json({ error: "Invalid class ID" }, { status: 400 });
    }

    // Calculate total marks
    const totalMarks = questions.reduce((sum: number, q: any) => sum + Number(q.marks || 1), 0);

    const newQuiz = new Quiz({
      title,
      subject,
      classId,
      totalMarks,
      duration: duration || 30,
      dueDate: new Date(dueDate),
      instructions: instructions || "",
      questions,
      facultyId,
    });

    await newQuiz.save();

    return NextResponse.json({ message: "Quiz created successfully", quiz: newQuiz }, { status: 201 });
  } catch (error: any) {
    console.error("POST Quiz Error:", error);
    return NextResponse.json({ error: "Failed to create quiz" }, { status: 500 });
  }
}
