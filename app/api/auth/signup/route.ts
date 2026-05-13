import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Faculty from '@/models/Faculty';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_faculty_portal_2026';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function POST(request: Request) {
  console.log('[AUTH] POST /api/auth/signup called');

  try {
    // 1. Parse body
    let body: {
      fullName?: string;
      email?: string;
      password?: string;
      facultyId?: string;
      department?: string;
      phoneNumber?: string;
      role?: string;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { fullName, email, password, facultyId, department, phoneNumber, role } = body;

    // 2. Validate required fields
    if (!fullName?.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 });
    }
    if (!email?.trim()) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }
    if (!department?.trim()) {
      return NextResponse.json({ error: 'Department is required' }, { status: 400 });
    }
    if (!password || password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 3. Connect to DB
    try {
      await connectToDatabase();
    } catch (dbError: unknown) {
      const message = dbError instanceof Error ? dbError.message : String(dbError);
      console.error('[AUTH] DB connection failed:', message);
      return NextResponse.json(
        { error: 'Database connection failed. Please ensure MongoDB is running.' },
        { status: 503 }
      );
    }

    // 4. Check for duplicate email
    const existing = await Faculty.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    // 5. Auto-generate facultyId if not provided
    let finalFacultyId = facultyId?.trim();
    if (!finalFacultyId) {
      const count = await Faculty.countDocuments();
      const year = new Date().getFullYear();
      finalFacultyId = `FAC-${year}-${String(count + 1).padStart(3, '0')}`;
    } else {
      // Check for duplicate facultyId
      const existingId = await Faculty.findOne({ facultyId: finalFacultyId }).lean();
      if (existingId) {
        return NextResponse.json(
          { error: `Faculty ID "${finalFacultyId}" is already in use. Leave it blank to auto-generate one.` },
          { status: 409 }
        );
      }
    }

    // 6. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    const validRoles = ['faculty', 'admin', 'hod'];
    const finalRole = (validRoles.includes(role?.trim().toLowerCase() || '') ? role?.trim().toLowerCase() : 'faculty') as 'faculty' | 'admin' | 'hod';

    // 7. Create faculty document
    const faculty = await Faculty.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      facultyId: finalFacultyId,
      department: department.trim(),
      phoneNumber: phoneNumber?.trim() || undefined,
      role: finalRole,
    });

    console.log('[AUTH] New faculty registered:', faculty.email, '| ID:', faculty.facultyId);

    // 8. Create JWT token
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

    const response = NextResponse.json(
      {
        success: true,
        message: 'Account created successfully. Logging in...',
        user: {
          id: String(faculty._id),
          name: faculty.fullName,
          email: faculty.email,
          role: faculty.role,
          facultyId: faculty.facultyId,
        },
      },
      { status: 201 }
    );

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : '';
    console.error('[AUTH] Register error:', message);
    console.error('[AUTH] Stack:', stack);
    return NextResponse.json(
      { error: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
}
