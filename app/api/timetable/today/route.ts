import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { successResponse, handleApiError } from '@/lib/apiResponse';
import connectToDatabase from '@/lib/db';
import Timetable from '@/models/Timetable';
import mongoose from 'mongoose';

const DAYS: string[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();

    const now = new Date();
    const todayName = DAYS[now.getDay()]; // e.g. "Thursday"
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const entries = await Timetable.find({
      facultyId: new mongoose.Types.ObjectId(user.id),
      dayOfWeek: todayName as any,
    }).sort({ startTime: 1 }).lean();

    // Classify each entry
    const classified = entries.map((entry) => {
      const start = timeToMinutes(entry.startTime);
      const end   = timeToMinutes(entry.endTime);

      let status: 'completed' | 'current' | 'upcoming';
      if (currentMinutes >= end) {
        status = 'completed';
      } else if (currentMinutes >= start && currentMinutes < end) {
        status = 'current';
      } else {
        status = 'upcoming';
      }

      return { ...entry, status };
    });

    // Find next upcoming lecture
    const nextLecture = classified.find(e => e.status === 'upcoming') || null;
    const currentLecture = classified.find(e => e.status === 'current') || null;

    return successResponse({
      day: todayName,
      entries: classified,
      nextLecture,
      currentLecture,
      totalToday: entries.length,
      completedCount: classified.filter(e => e.status === 'completed').length,
      upcomingCount:  classified.filter(e => e.status === 'upcoming').length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
