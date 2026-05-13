import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import connectToDatabase from '@/lib/db';
import Subject from '@/models/Subject';
import Student from '@/models/Student';
import Attendance from '@/models/Attendance';
import Assignment from '@/models/Assignment';
import Notification from '@/models/Notification';
import Marks from '@/models/Marks';
import Class from '@/models/Class';
import Quiz from '@/models/Quiz';
import QuizResult from '@/models/QuizResult';
import { getAuthUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiResponse';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();

    const facultyObjectId = new mongoose.Types.ObjectId(user.id);

    // Fetch classes taught by faculty first to filter students
    const classes = await Class.find({ facultyId: facultyObjectId, status: 'Active' }).select('_id').lean();
    const classIds = classes.map(c => c._id);

    // Run all aggregations in parallel for performance
    const [
      subjects,
      studentStats,
      weakStudents,
      monthlyAttendance,
      recentNotifications,
      assignmentStats,
      marksOverview,
      quizzes,
      quizResults,
    ] = await Promise.all([
      // 1. Subjects taught by faculty (for syllabus progress)
      Subject.find({ facultyAssigned: facultyObjectId })
        .select('subjectName code syllabusProgress totalLectures lecturesConducted')
        .lean(),

      // 2. Overall student stats filtered by faculty's classes
      Student.aggregate([
        { $match: { classId: { $in: classIds } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            avgAttendance: { $avg: '$attendancePercentage' },
            avgPerformance: { $avg: '$overallPerformance' },
            weak: { $sum: { $cond: ['$weakStudentFlag', 1, 0] } },
            critical: { $sum: { $cond: [{ $eq: ['$status', 'Critical'] }, 1, 0] } },
          },
        },
      ]),

      // 3. Weak students list (top 5) filtered by faculty's classes
      Student.find({ classId: { $in: classIds }, weakStudentFlag: true })
        .select('fullName enrollmentNumber attendancePercentage overallPerformance status branch semester')
        .sort({ attendancePercentage: 1 })
        .limit(5)
        .lean(),

      // 4. Monthly attendance trend (last 6 months)
      Attendance.aggregate([
        {
          $match: {
            facultyId: facultyObjectId,
            date: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$date' }, month: { $month: '$date' } },
            total: { $sum: 1 },
            present: {
              $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 6 },
      ]),

      // 5. Recent notifications
      Notification.find({
        $or: [
          { recipientType: 'all' },
          { recipientType: 'faculty', recipientId: facultyObjectId },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // 6. Assignment submission stats
      Assignment.aggregate([
        { $match: { facultyId: facultyObjectId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { $sum: { $cond: [{ $eq: ['$submissionStatus', 'active'] }, 1, 0] } },
            totalStudents: { $sum: '$totalStudents' },
            totalSubmitted: { $sum: '$submittedCount' },
          },
        },
      ]),

      // 7. Marks performance overview
      Marks.aggregate([
        { $match: { facultyId: facultyObjectId } },
        {
          $group: {
            _id: null,
            avgPercentage: {
              $avg: {
                $cond: [
                  { $gt: ['$totalMarks', 0] },
                  { $multiply: [{ $divide: ['$obtainedMarks', '$totalMarks'] }, 100] },
                  0,
                ],
              },
            },
            passed: { $sum: { $cond: [{ $eq: ['$resultStatus', 'Pass'] }, 1, 0] } },
            total: { $sum: 1 },
          },
        },
      ]),

      // 8. Quiz stats
      Quiz.find({ facultyId: facultyObjectId }).lean(),
      QuizResult.find().populate({
        path: 'quizId',
        match: { facultyId: facultyObjectId },
        select: '_id'
      }).lean(),
    ]);

    // Process monthly attendance
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const attendanceTrend = monthlyAttendance.map(t => ({
      month: monthNames[t._id.month - 1],
      year: t._id.year,
      percentage: t.total > 0 ? Math.round((t.present / t.total) * 100) : 0,
      present: t.present,
      total: t.total,
    }));

    // If no attendance data, generate placeholder trend
    if (attendanceTrend.length === 0) {
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now);
        d.setMonth(d.getMonth() - i);
        attendanceTrend.push({ month: monthNames[d.getMonth()], year: d.getFullYear(), percentage: 0, present: 0, total: 0 });
      }
    }

    const ss = studentStats[0] || { total: 0, avgAttendance: 0, avgPerformance: 0, weak: 0, critical: 0 };
    const as = assignmentStats[0] || { total: 0, active: 0, totalStudents: 0, totalSubmitted: 0 };
    const ms = marksOverview[0]   || { avgPercentage: 0, passed: 0, total: 0 };

    // Filter out quizResults that don't have a valid quizId (in case the quiz was deleted)
    const validQuizResults = (quizResults || []).filter((r: any) => r.quizId);

    const activeQuizzes = (quizzes || []).filter((q: any) => new Date(q.dueDate) > new Date()).length;
    const avgQuizScore = validQuizResults.length > 0 
      ? Math.round(validQuizResults.reduce((sum: number, r: any) => sum + r.percentage, 0) / validQuizResults.length) 
      : 0;
    
    // Upcoming Quizzes
    const upcomingQuizzes = quizzes
      .filter((q: any) => new Date(q.dueDate) > new Date())
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 3);

    const avgSyllabusProgress = subjects.length
      ? Math.round(subjects.reduce((sum, s) => sum + (s.syllabusProgress || 0), 0) / subjects.length)
      : 0;

    return NextResponse.json({
      stats: {
        totalClasses:        classes.length, // Updated to use real class count
        totalStudents:       ss.total,
        avgAttendance:       Math.round(ss.avgAttendance || 0),
        avgPerformance:      Math.round(ss.avgPerformance || 0),
        avgSyllabusProgress,
        weakStudentsCount:   ss.weak,
        criticalStudents:    ss.critical,
        activeAssignments:   as.active,
        totalAssignments:    as.total,
        assignmentSubmitRate: as.totalStudents > 0
          ? Math.round((as.totalSubmitted / as.totalStudents) * 100) : 0,
        classAvgMarks: Math.round(ms.avgPercentage || 0),
        passRate: ms.total > 0 ? Math.round((ms.passed / ms.total) * 100) : 0,
        totalQuizzes: quizzes.length,
        activeQuizzes,
        avgQuizScore,
      },
      upcomingQuizzes: upcomingQuizzes.map((q: any) => ({
        id: q._id,
        title: q.title,
        dueDate: q.dueDate,
        subject: q.subject,
      })),
      subjects: subjects.map(s => ({
        id:       s._id,
        name:     s.subjectName,
        code:     s.code,
        progress: s.syllabusProgress,
        total:    s.totalLectures,
        done:     s.lecturesConducted,
      })),
      attendanceTrend,
      weakStudents: weakStudents.map(s => ({
        id:          s._id,
        name:        s.fullName,
        enrollment:  s.enrollmentNumber,
        attendance:  s.attendancePercentage,
        performance: s.overallPerformance,
        status:      s.status,
        branch:      s.branch,
        semester:    s.semester,
      })),
      recentNotifications: recentNotifications.map(n => ({
        id:      n._id,
        title:   n.title,
        message: n.message,
        type:    n.type,
        read:    n.readStatus,
        time:    n.createdAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
