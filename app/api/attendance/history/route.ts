import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getStudentAttendanceHistory } from '@/lib/services/attendanceService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const classId = searchParams.get('classId') || undefined;

    if (!studentId) return validationErrorResponse('studentId is required');

    const history = await getStudentAttendanceHistory(studentId, classId);
    return successResponse(history);
  } catch (err) {
    return handleApiError(err);
  }
}
