import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import type { NextRequest } from 'next/server';
import connectToDatabase from '@/lib/db';
import Faculty from '@/models/Faculty';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_faculty_portal_2026';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('faculty_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { payload } = await jwtVerify(token, secretKey);

    await connectToDatabase();
    const faculty = await Faculty.findById(payload.id).select('profileImage fullName role facultyId email').lean();

    if (!faculty) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: String(faculty._id),
        name: faculty.fullName,
        email: faculty.email,
        role: faculty.role,
        facultyId: faculty.facultyId,
        profileImage: faculty.profileImage
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
