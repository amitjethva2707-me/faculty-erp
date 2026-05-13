import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Faculty from '@/models/Faculty';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_faculty_portal_2026';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function POST(request: Request) {
  console.log('[AUTH] POST /api/auth/login called');

  try {
    // 1. Parse request body
    let body: { email?: string; password?: string };
    try {
      body = await request.json();
    } catch {
      console.error('[AUTH] Failed to parse request body as JSON');
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { email, password } = body;

    // 2. Validate input
    if (!email || !password) {
      console.warn('[AUTH] Missing email or password in request');
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    console.log('[AUTH] Attempting login for email:', email);

    // 3. Connect to database
    try {
      await connectToDatabase();
    } catch (dbError: any) {
      console.error('[AUTH] Database connection failed:', dbError.message);
      return NextResponse.json(
        { error: 'Database connection failed. Please ensure MongoDB is running.' },
        { status: 503 }
      );
    }

    // 4. Look up faculty by email
    const faculty = await Faculty.findOne({ email: email.toLowerCase().trim() }).lean();

    if (!faculty) {
      console.warn('[AUTH] No faculty found with email:', email);
      // Return generic message to prevent email enumeration
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    console.log('[AUTH] Faculty found, verifying password for:', faculty.fullName);

    // 5. Verify password
    const isMatch = await bcrypt.compare(password, faculty.password as string);

    if (!isMatch) {
      console.warn('[AUTH] Password mismatch for faculty:', email);
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    console.log('[AUTH] Password verified, generating JWT token');

    // 6. Create JWT token
    const token = await new SignJWT({
      id: String(faculty._id),
      email: faculty.email,
      name: faculty.fullName,
      role: faculty.role,
      facultyId: faculty.facultyId,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('30d')
      .sign(secretKey);

    console.log('[AUTH] JWT token generated, setting cookie and returning success');

    // 7. Build response and set httpOnly cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: String(faculty._id),
        name: faculty.fullName,
        email: faculty.email,
        role: faculty.role,
        facultyId: faculty.facultyId,
      },
    });

    response.cookies.set({
      name: 'faculty_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: any) {
    console.error('[AUTH] Unexpected login error:', error);
    console.error('[AUTH] Error stack:', error?.stack);
    return NextResponse.json(
      { error: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
}
