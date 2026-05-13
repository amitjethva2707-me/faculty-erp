import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getStudentStats } from '@/lib/services/studentService';
import { successResponse, handleApiError } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    await getAuthUser(request);
    const stats = await getStudentStats();
    return successResponse(stats);
  } catch (err) {
    return handleApiError(err);
  }
}
