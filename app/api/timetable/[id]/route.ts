import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { successResponse, handleApiError } from '@/lib/apiResponse';
import connectToDatabase from '@/lib/db';
import Timetable from '@/models/Timetable';
import mongoose from 'mongoose';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();

    const { id } = await params;
    const body = await request.json();
    const { subjectName, dayOfWeek, startTime, endTime, classroom, lectureType, semester, division, studentCount, facultyName } = body;

    if (!subjectName || !dayOfWeek || !startTime || !endTime || !classroom || !lectureType || !semester || !division || !studentCount) {
      return new Response(JSON.stringify({ error: 'All fields are required' }), { status: 400 });
    }

    if (startTime >= endTime) {
      return new Response(JSON.stringify({ error: 'Start time must be before end time' }), { status: 400 });
    }

    // Conflict detection — exclude the current entry
    const conflict = await Timetable.findOne({
      facultyId: new mongoose.Types.ObjectId(user.id),
      dayOfWeek,
      startTime: { $lt: endTime },
      endTime:   { $gt: startTime },
      _id:       { $ne: new mongoose.Types.ObjectId(id) },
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

    const updated = await Timetable.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(id), facultyId: new mongoose.Types.ObjectId(user.id) },
      { subjectName, dayOfWeek, startTime, endTime, classroom, lectureType, semester: Number(semester), division, studentCount: Number(studentCount), facultyName: facultyName || user.name },
      { new: true }
    );

    if (!updated) {
      return new Response(JSON.stringify({ error: 'Entry not found or unauthorized' }), { status: 404 });
    }

    return successResponse({ entry: updated, message: 'Timetable entry updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    await connectToDatabase();

    const { id } = await params;

    const deleted = await Timetable.findOneAndDelete({
      _id:      new mongoose.Types.ObjectId(id),
      facultyId: new mongoose.Types.ObjectId(user.id),
    });

    if (!deleted) {
      return new Response(JSON.stringify({ error: 'Entry not found or unauthorized' }), { status: 404 });
    }

    return successResponse({ message: 'Timetable entry deleted successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}
