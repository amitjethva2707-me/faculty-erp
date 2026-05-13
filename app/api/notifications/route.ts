import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getNotificationsForFaculty, createNotification } from '@/lib/services/notificationService';
import { successResponse, handleApiError } from '@/lib/apiResponse';
import { validateNotificationPayload } from '@/lib/validators';
import { validationErrorResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const result = await getNotificationsForFaculty(user.id, {
      page:       Number(searchParams.get('page') || 1),
      limit:      Number(searchParams.get('limit') || 20),
      unreadOnly: searchParams.get('unread') === 'true',
    });
    return successResponse(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { valid, errors } = validateNotificationPayload(body);
    if (!valid) return validationErrorResponse(errors.join(', '));

    // Only admins can create global notifications
    const notification = await createNotification({
      ...body,
      recipientId: user.id,
    });
    return successResponse({ notification, message: 'Notification created' }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
