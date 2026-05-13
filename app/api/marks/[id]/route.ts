import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateMarks, deleteMarks } from '@/lib/services/marksService';
import { successResponse, handleApiError, notFoundResponse } from '@/lib/apiResponse';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const body = await request.json();
    const updated = await updateMarks(id, body);
    if (!updated) return notFoundResponse('Marks record');
    return successResponse({ marks: updated, message: 'Marks updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const deleted = await deleteMarks(id);
    if (!deleted) return notFoundResponse('Marks record');
    return successResponse({ message: 'Marks record deleted successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}
