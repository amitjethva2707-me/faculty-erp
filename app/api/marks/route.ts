import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { submitMarks, getMarksBySubject, getMarksStats } from '@/lib/services/marksService';
import { getStudents } from '@/lib/services/studentService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subjectId');
    const examType  = searchParams.get('examType') || undefined;
    const withStats = searchParams.get('stats') === 'true';

    if (!subjectId) {
      // Return students for the marks form
      const result = await getStudents({ limit: 100 });
      return successResponse({ students: result.students });
    }

    const [marks, stats] = await Promise.all([
      getMarksBySubject(subjectId, examType),
      withStats && subjectId && examType ? getMarksStats(subjectId, examType) : null,
    ]);

    return successResponse({ marks, stats });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { subjectId, examType, entries } = body;

    if (!subjectId) return validationErrorResponse('subjectId is required');
    if (!examType)  return validationErrorResponse('examType is required');
    if (!Array.isArray(entries) || entries.length === 0) {
      return validationErrorResponse('entries array is required');
    }

    const result = await submitMarks({ facultyId: user.id, subjectId, examType, entries });
    return successResponse({
      message: `Marks submitted for ${entries.length} students`,
      upserted: result.upsertedCount,
      modified: result.modifiedCount,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
