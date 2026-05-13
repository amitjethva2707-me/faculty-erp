import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getClassStats } from '@/lib/services/classService';
import { successResponse, handleApiError } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const stats = await getClassStats(user.id);
    return successResponse({ stats });
  } catch (err) {
    return handleApiError(err);
  }
}
