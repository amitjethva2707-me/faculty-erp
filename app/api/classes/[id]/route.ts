import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getClassById, updateClass, deleteClass } from '@/lib/services/classService';
import {
  successResponse,
  handleApiError,
  notFoundResponse,
} from '@/lib/apiResponse';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const doc = await getClassById(id);
    if (!doc) return notFoundResponse('Class');
    return successResponse({ class: doc });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const body = await request.json() as Record<string, unknown>;
    // Prevent changing facultyId to someone else's
    delete body.facultyId;
    delete body.facultyName;
    const doc = await updateClass(id, body);
    if (!doc) return notFoundResponse('Class');
    return successResponse({ class: doc, message: 'Class updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const doc = await deleteClass(id);
    if (!doc) return notFoundResponse('Class');
    return successResponse({ message: 'Class deleted successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}
