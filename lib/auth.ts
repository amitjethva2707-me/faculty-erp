import { jwtVerify } from 'jose';
import type { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_faculty_portal_2026';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export interface JWTPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  facultyId: string;
}

/**
 * Verify JWT from cookie and return payload.
 * Throws an error if token is missing or invalid.
 */
export async function verifyToken(request: NextRequest): Promise<JWTPayload> {
  const token = request.cookies.get('faculty_token')?.value;
  if (!token) {
    throw new Error('NO_TOKEN');
  }
  const { payload } = await jwtVerify(token, secretKey);
  return {
    id:        String(payload.id),
    email:     String(payload.email),
    name:      String(payload.name),
    role:      String(payload.role),
    facultyId: String(payload.facultyId),
  };
}

/**
 * Convenience wrapper — returns the authenticated payload or throws.
 */
export async function getAuthUser(request: NextRequest): Promise<JWTPayload> {
  return verifyToken(request);
}
