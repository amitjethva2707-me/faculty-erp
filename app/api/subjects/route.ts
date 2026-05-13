import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getSubjectsByFaculty, getAllSubjects, createSubject, seedSubjects } from '@/lib/services/subjectService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';
import { validateSubjectPayload } from '@/lib/validators';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    // Seed database if empty — errors here are non-fatal
    await seedSubjects(user.id).catch((e: unknown) =>
      console.warn('[/api/subjects] Seed warning:', e instanceof Error ? e.message : e)
    );

    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';

    let subjects;
    if (all) {
      const filters: Record<string, unknown> = {};
      const dept = searchParams.get('department');
      const sem = searchParams.get('semester');
      if (dept) filters.department = dept;
      if (sem) filters.semester = Number(sem);
      subjects = await getAllSubjects(filters);
    } else {
      subjects = await getSubjectsByFaculty(user.id);
    }

    return successResponse({ subjects });
  } catch (err) {
    return handleApiError(err);
  }
}


export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { valid, errors } = validateSubjectPayload(body);
    if (!valid) return validationErrorResponse(errors.join(', '));

    const subject = await createSubject({ ...body, facultyAssigned: user.id });
    return successResponse({ subject, message: 'Subject created successfully' }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
