import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getStudents, createStudent } from '@/lib/services/studentService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';
import { validateStudentPayload } from '@/lib/validators';

export async function GET(request: NextRequest) {
  try {
    await getAuthUser(request);
    const { searchParams } = new URL(request.url);

    const result = await getStudents({
      page:     Number(searchParams.get('page') || 1),
      limit:    Number(searchParams.get('limit') || 20),
      search:   searchParams.get('search') || undefined,
      branch:   searchParams.get('branch') || undefined,
      semester: searchParams.get('semester') ? Number(searchParams.get('semester')) : undefined,
      division: searchParams.get('division') || undefined,
      classId:  searchParams.get('classId') || undefined,
      status:   searchParams.get('status') || undefined,
      sort:     searchParams.get('sort') || '-createdAt',
    });

    return successResponse(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await getAuthUser(request);
    const body = await request.json();
    const { valid, errors } = validateStudentPayload(body);
    if (!valid) return validationErrorResponse(errors.join(', '));

    const student = await createStudent(body);
    return successResponse({ student, message: 'Student created successfully' }, 201);
  } catch (err: any) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      return validationErrorResponse(`A student with this ${field} already exists.`);
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e: any) => e.message);
      return validationErrorResponse(messages.join(', '));
    }
    return handleApiError(err);
  }
}
