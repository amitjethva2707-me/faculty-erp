import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import connectToDatabase from '@/lib/db';
import Attendance from '@/models/Attendance';
import Class from '@/models/Class';
import { getAuthUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiResponse';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();
    const facultyObjectId = new mongoose.Types.ObjectId(user.id);

    const searchParams = request.nextUrl.searchParams;
    const view = searchParams.get('view') || 'trend'; // 'trend', 'class-comparison', 'subject-comparison'
    const timeRange = searchParams.get('timeRange') || 'weekly'; // 'daily', 'weekly', 'monthly'
    const classIdParam = searchParams.get('classId');

    let startDate = new Date();
    if (timeRange === 'daily') {
      startDate.setDate(startDate.getDate() - 30); // last 30 days
    } else if (timeRange === 'weekly') {
      startDate.setDate(startDate.getDate() - 12 * 7); // last 12 weeks
    } else if (timeRange === 'monthly') {
      startDate.setMonth(startDate.getMonth() - 6); // last 6 months
    } else if (timeRange === 'all-time') {
      startDate = new Date(0); // practically all records
    }

    const matchStage: any = {
      facultyId: facultyObjectId,
      date: { $gte: startDate },
    };

    if (classIdParam && classIdParam !== 'all') {
      matchStage.classId = new mongoose.Types.ObjectId(classIdParam);
    }

    if (view === 'trend') {
      // Group by day, week, or month
      let groupId: any;
      if (timeRange === 'daily') {
        groupId = { year: { $year: '$date' }, month: { $month: '$date' }, day: { $dayOfMonth: '$date' } };
      } else if (timeRange === 'weekly') {
        groupId = { year: { $isoWeekYear: '$date' }, week: { $isoWeek: '$date' } };
      } else {
        groupId = { year: { $year: '$date' }, month: { $month: '$date' } };
      }

      const trendData = await Attendance.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: groupId,
            total: { $sum: 1 },
            present: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1, '_id.day': 1 } },
      ]);

      const formattedTrend = trendData.map(t => {
        let label = '';
        if (timeRange === 'daily') {
          const d = new Date(t._id.year, t._id.month - 1, t._id.day);
          label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        } else if (timeRange === 'weekly') {
          // Approximate the start of the week for display purposes, or just show week number
          label = `Week ${t._id.week}, ${t._id.year}`;
        } else {
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          label = monthNames[t._id.month - 1];
        }

        return {
          label,
          percentage: t.total > 0 ? Math.round((t.present / t.total) * 100) : 0,
          present: t.present,
          total: t.total,
        };
      });

      return NextResponse.json({ data: formattedTrend });

    } else if (view === 'class-comparison') {
       // Group by classId, then lookup class name
       const classData = await Attendance.aggregate([
         { $match: matchStage },
         {
           $group: {
             _id: '$classId',
             total: { $sum: 1 },
             present: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } }
           }
         },
         {
           $lookup: {
             from: 'classes',
             localField: '_id',
             foreignField: '_id',
             as: 'classDetails'
           }
         },
         { $unwind: '$classDetails' }
       ]);

       const formattedClassData = classData.map(c => ({
         label: `${c.classDetails.className} - ${c.classDetails.subject} (Sem ${c.classDetails.semester})`,
         percentage: c.total > 0 ? Math.round((c.present / c.total) * 100) : 0,
         present: c.present,
         total: c.total
       })).sort((a, b) => b.percentage - a.percentage);

       return NextResponse.json({ data: formattedClassData });

    } else if (view === 'subject-comparison') {
       // Similar to class, but group by subject
       const subjectData = await Attendance.aggregate([
         { $match: matchStage },
         {
           $lookup: {
             from: 'classes',
             localField: 'classId',
             foreignField: '_id',
             as: 'classDetails'
           }
         },
         { $unwind: '$classDetails' },
         {
           $group: {
             _id: '$classDetails.subject',
             total: { $sum: 1 },
             present: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } }
           }
         }
       ]);

       const formattedSubjectData = subjectData.map(s => ({
         label: s._id,
         percentage: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0,
         present: s.present,
         total: s.total
       })).sort((a, b) => b.percentage - a.percentage);

       return NextResponse.json({ data: formattedSubjectData });
    }

    return NextResponse.json({ data: [] });

  } catch (error) {
    return handleApiError(error);
  }
}
