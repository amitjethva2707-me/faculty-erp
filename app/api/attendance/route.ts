import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { markAttendance, getAttendanceByClassAndDate } from '@/lib/services/attendanceService';
import { getStudents } from '@/lib/services/studentService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';
import { validateAttendancePayload } from '@/lib/validators';

export async function GET(request: NextRequest) {
  try {
    await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const date = searchParams.get('date');

    if (classId && date) {
      const records = await getAttendanceByClassAndDate(classId, date);
      return successResponse({ records });
    }

    // If no filters, return students list for the attendance page
    const result = await getStudents({ limit: 100 });
    return successResponse({ students: result.students });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { valid, errors } = validateAttendancePayload(body);
    if (!valid) return validationErrorResponse(errors.join(', '));

    const { classId, date, records } = body;
    const result = await markAttendance({
      classId,
      facultyId: user.id,
      date,
      records,
    });

    return successResponse({ result, message: `Attendance marked for ${records.length} students` });
  } catch (err) {
    return handleApiError(err);
  }
}
