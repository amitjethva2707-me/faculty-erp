import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { successResponse, handleApiError } from '@/lib/apiResponse';
import connectToDatabase from '@/lib/db';
import Timetable from '@/models/Timetable';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const day       = searchParams.get('day');
    const semester  = searchParams.get('semester');
    const division  = searchParams.get('division');
    const lectureType = searchParams.get('lectureType');
    const search    = searchParams.get('search');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = { facultyId: new mongoose.Types.ObjectId(user.id) };

    if (day)          query.dayOfWeek    = day;
    if (semester)     query.semester     = Number(semester);
    if (division)     query.division     = division;
    if (lectureType)  query.lectureType  = lectureType;
    if (search) {
      query.$or = [
        { subjectName: { $regex: search, $options: 'i' } },
        { classroom:   { $regex: search, $options: 'i' } },
        { division:    { $regex: search, $options: 'i' } },
      ];
    }

    const entries = await Timetable.find(query).sort({ dayOfWeek: 1, startTime: 1 }).lean();
    return successResponse({ entries });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();

    const body = await request.json();
    const { subjectName, dayOfWeek, startTime, endTime, classroom, lectureType, semester, division, studentCount, facultyName } = body;

    // Basic validation
    if (!subjectName || !dayOfWeek || !startTime || !endTime || !classroom || !lectureType || !semester || !division || !studentCount) {
      return new Response(JSON.stringify({ error: 'All fields are required' }), { status: 400 });
    }

    if (startTime >= endTime) {
      return new Response(JSON.stringify({ error: 'Start time must be before end time' }), { status: 400 });
    }

    // Conflict detection: same faculty, same day, overlapping time
    const conflict = await Timetable.findOne({
      facultyId: new mongoose.Types.ObjectId(user.id),
      dayOfWeek,
      startTime: { $lt: endTime },
      endTime:   { $gt: startTime },
    });

    if (conflict) {
      return new Response(
        JSON.stringify({
          error: `Time conflict! "${conflict.subjectName}" is already scheduled from ${conflict.startTime}–${conflict.endTime} on ${conflict.dayOfWeek}.`,
          conflict: true,
        }),
        { status: 409 }
      );
    }

    const entry = await Timetable.create({
      subjectName,
      facultyId:    new mongoose.Types.ObjectId(user.id),
      facultyName:  facultyName || user.name,
      dayOfWeek,
      startTime,
      endTime,
      classroom,
      lectureType,
      semester:     Number(semester),
      division,
      studentCount: Number(studentCount),
    });

    return successResponse({ entry, message: 'Timetable entry added successfully' }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
