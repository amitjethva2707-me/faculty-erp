import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getStudentById, updateStudent, deleteStudent } from '@/lib/services/studentService';
import { successResponse, handleApiError, notFoundResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const student = await getStudentById(id);
    if (!student) return notFoundResponse('Student');
    return successResponse({ student });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const body = await request.json();
    const student = await updateStudent(id, body);
    if (!student) return notFoundResponse('Student');
    return successResponse({ student, message: 'Student updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const student = await deleteStudent(id);
    if (!student) return notFoundResponse('Student');
    return successResponse({ message: 'Student deleted successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}
