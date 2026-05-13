import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getFacultyProfile, updateFacultyProfile, changePassword } from '@/lib/services/facultyService';
import { successResponse, handleApiError, validationErrorResponse, notFoundResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    let profile = await getFacultyProfile(user.id);
    
    if (!profile) {
      const connectToDatabase = (await import('@/lib/db')).default;
      const Faculty = (await import('@/models/Faculty')).default;
      const bcrypt = (await import('bcryptjs')).default;
      
      await connectToDatabase();
      const hashedPassword = await bcrypt.hash('faculty123', 10);
      await Faculty.create({
        _id: user.id,
        facultyId: user.facultyId || `FAC-${Date.now()}`,
        fullName: user.name || 'Unknown Faculty',
        email: user.email,
        password: hashedPassword,
        department: 'General',
        role: (user.role as 'faculty' | 'admin' | 'hod') || 'faculty',
      });
      profile = await getFacultyProfile(user.id);
      
      if (!profile) {
         return notFoundResponse('Faculty');
      }
    }
    
    return successResponse({ faculty: profile });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { fullName, phoneNumber, profileImage, department, subjectsAssigned } = body;

    if (!fullName && !phoneNumber && !profileImage && !department && subjectsAssigned === undefined) {
      return validationErrorResponse('At least one field is required to update');
    }

    const updated = await updateFacultyProfile(user.id, { fullName, phoneNumber, profileImage, department, subjectsAssigned });
    if (!updated) return notFoundResponse('Faculty');
    return successResponse({ faculty: updated, message: 'Profile updated successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

/** PATCH /api/faculty/profile — change password */
export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword) return validationErrorResponse('currentPassword is required');
    if (!newPassword)      return validationErrorResponse('newPassword is required');
    if (newPassword.length < 8) return validationErrorResponse('newPassword must be at least 8 characters');

    await changePassword(user.id, currentPassword, newPassword);
    return successResponse({ message: 'Password changed successfully' });
  } catch (err) {
    return handleApiError(err);
  }
}

