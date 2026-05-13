import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getClasses, createClass } from '@/lib/services/classService';
import {
  successResponse,
  handleApiError,
  validationErrorResponse,
} from '@/lib/apiResponse';

function validateClassPayload(body: Record<string, unknown>) {
  const errors: string[] = [];
  if (!body.className)   errors.push('Class name is required');
  if (!body.subject)     errors.push('Subject is required');
  if (!body.subjectCode) errors.push('Subject code is required');
  if (!body.semester || Number(body.semester) < 1 || Number(body.semester) > 8)
    errors.push('Semester must be between 1 and 8');
  if (!body.division)    errors.push('Division is required');
  if (!body.branch)      errors.push('Branch is required');
  if (!body.classroom)   errors.push('Classroom/Lab is required');
  if (!body.academicYear) errors.push('Academic year is required');
  return { valid: errors.length === 0, errors };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const { searchParams } = new URL(request.url);

    const result = await getClasses({
      page:     Number(searchParams.get('page') || 1),
      limit:    Number(searchParams.get('limit') || 20),
      search:   searchParams.get('search') || undefined,
      semester: searchParams.get('semester') ? Number(searchParams.get('semester')) : undefined,
      division: searchParams.get('division') || undefined,
      branch:   searchParams.get('branch') || undefined,
      status:   searchParams.get('status') || undefined,
      sort:     searchParams.get('sort') || '-createdAt',
      facultyId: user.id,
    });

    void user; // auth verified
    return successResponse(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json() as Record<string, unknown>;

    const { valid, errors } = validateClassPayload(body);
    if (!valid) return validationErrorResponse(errors.join(', '));

    // Inject authenticated faculty info
    body.facultyId   = user.id;
    body.facultyName = user.name;

    const doc = await createClass(body);
    return successResponse({ class: doc, message: 'Class created successfully' }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
