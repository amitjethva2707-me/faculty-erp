import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { markAsRead, markAllAsRead } from '@/lib/services/notificationService';
import { successResponse, handleApiError, notFoundResponse, validationErrorResponse } from '@/lib/apiResponse';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    const { id } = await params;

    // Allow "all" as a special ID to mark all as read
    if (id === 'all') {
      await markAllAsRead(user.id);
      return successResponse({ message: 'All notifications marked as read' });
    }

    const notification = await markAsRead(id, user.id);
    if (!notification) return notFoundResponse('Notification');
    return successResponse({ notification, message: 'Marked as read' });
  } catch (err) {
    return handleApiError(err);
  }
}
