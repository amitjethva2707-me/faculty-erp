import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getAssignmentsByFaculty, createAssignment, getAssignmentStats } from '@/lib/services/assignmentService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';
import { validateAssignmentPayload } from '@/lib/validators';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const withStats = searchParams.get('stats') === 'true';

    const [assignments, stats] = await Promise.all([
      getAssignmentsByFaculty(user.id, status),
      withStats ? getAssignmentStats(user.id) : Promise.resolve(null),
    ]);

    return successResponse({ assignments, stats });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { valid, errors } = validateAssignmentPayload(body);
    if (!valid) return validationErrorResponse(errors.join(', '));

    const assignment = await createAssignment({ ...body, facultyId: user.id });
    return successResponse({ assignment, message: 'Assignment created successfully' }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
