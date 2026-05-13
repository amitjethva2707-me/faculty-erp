import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Quiz from "@/models/Quiz";
import QuizResult from "@/models/QuizResult";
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
    
    // Fetch quizzes created by the faculty
    const quizzes = await Quiz.find({ facultyId });
    const quizIds = quizzes.map((q: any) => q._id);

    // Fetch all results for these quizzes
    const results = await QuizResult.find({ quizId: { $in: quizIds } });

    // Calculate Analytics
    const totalQuizzes = quizzes.length;
    const totalSubmissions = results.length;
    
    let totalScoreSum = 0;
    let highestScore = 0;
    let lowestScore = 100; // Will be replaced if results exist
    let passCount = 0;
    const weakStudents: any[] = [];

    if (results.length > 0) {
      lowestScore = results[0].percentage;
      
      for (const result of results) {
        totalScoreSum += result.percentage;
        if (result.percentage > highestScore) highestScore = result.percentage;
        if (result.percentage < lowestScore) lowestScore = result.percentage;
        if (result.status === "Pass") passCount++;
        
        if (result.percentage < 40) {
          weakStudents.push({
            studentName: result.studentName,
            studentId: result.studentId,
            quizId: result.quizId,
            score: result.score,
            percentage: result.percentage,
          });
        }
      }
    } else {
      lowestScore = 0;
    }

    const averageScore = totalSubmissions > 0 ? (totalScoreSum / totalSubmissions).toFixed(2) : 0;
    const passPercentage = totalSubmissions > 0 ? ((passCount / totalSubmissions) * 100).toFixed(2) : 0;

    const upcomingQuizzes = quizzes
      .filter((q: any) => new Date(q.dueDate) > new Date())
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5);

    return NextResponse.json({ 
      analytics: {
        totalQuizzes,
        totalSubmissions,
        averageScore,
        highestScore,
        lowestScore,
        passPercentage,
        weakStudents: weakStudents.slice(0, 10), // Top 10 weak students
      },
      upcomingQuizzes 
    });
  } catch (error: any) {
    console.error("GET Quiz Analytics Error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
