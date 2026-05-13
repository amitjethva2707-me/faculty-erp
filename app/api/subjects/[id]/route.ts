import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getSubjectById, updateSubject, deleteSubject } from '@/lib/services/subjectService';
import { successResponse, handleApiError, notFoundResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const subject = await getSubjectById(id);
    if (!subject) return notFoundResponse('Subject');
    return successResponse({ subject });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const body = await request.json();
    const subject = await updateSubject(id, body);
    if (!subject) return notFoundResponse('Subject');
    return successResponse({ subject, message: 'Subject updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const subject = await deleteSubject(id);
    if (!subject) return notFoundResponse('Subject');
    return successResponse({ message: 'Subject deleted successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}
