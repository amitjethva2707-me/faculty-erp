import { NextResponse } from 'next/server';

/** Standard success response */
export function successResponse(data: unknown, status = 200) {
  return NextResponse.json({ success: true, ...( typeof data === 'object' && data !== null ? data : { data }) }, { status });
}

/** Standard error response */
export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ success: false, error: message }, { status });
}

/** Auth error shorthand */
export function unauthorizedResponse(message = 'Unauthorized') {
  return errorResponse(message, 401);
}

/** Validation error shorthand */
export function validationErrorResponse(message: string) {
  return errorResponse(message, 400);
}

/** Not found shorthand */
export function notFoundResponse(resource = 'Resource') {
  return errorResponse(`${resource} not found`, 404);
}

/**
 * Wrap a route handler with standard try/catch + auth.
 * Usage: return handleApiError(error) inside a catch block.
 */
export function handleApiError(error: unknown): NextResponse {
  if (error instanceof Error) {
    if (error.message === 'NO_TOKEN' || error.message.includes('JWTExpired') || error.message.includes('invalid signature')) {
      return unauthorizedResponse('Invalid or expired session. Please log in again.');
    }
    console.error('[API Error]', error.message);
    return errorResponse(error.message || 'Internal server error');
  }
  return errorResponse('Unexpected server error');
}
