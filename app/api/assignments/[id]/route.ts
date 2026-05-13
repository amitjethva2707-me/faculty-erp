import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getAssignmentById, updateAssignment, deleteAssignment } from '@/lib/services/assignmentService';
import { successResponse, handleApiError, notFoundResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const assignment = await getAssignmentById(id);
    if (!assignment) return notFoundResponse('Assignment');
    return successResponse({ assignment });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const body = await request.json();
    const assignment = await updateAssignment(id, body);
    if (!assignment) return notFoundResponse('Assignment');
    return successResponse({ assignment, message: 'Assignment updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthUser(request);
    const { id } = await params;
    const deleted = await deleteAssignment(id);
    if (!deleted) return notFoundResponse('Assignment');
    return successResponse({ message: 'Assignment deleted successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}
