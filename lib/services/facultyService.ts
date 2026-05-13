import Faculty from '@/models/Faculty';
import Subject from '@/models/Subject';
import connectToDatabase from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function getFacultyProfile(facultyId: string) {
  await connectToDatabase();
  return Faculty.findById(facultyId)
    .select('-password')
    .populate('subjectsAssigned', 'subjectName code semester')
    .lean();
}

export async function updateFacultyProfile(facultyId: string, updates: {
  fullName?: string;
  phoneNumber?: string;
  profileImage?: string;
  department?: string;
  subjectsAssigned?: string[];
}) {
  await connectToDatabase();
  const allowedFields: Record<string, unknown> = {};
  if (updates.fullName)      allowedFields.fullName = updates.fullName;
  if (updates.phoneNumber)   allowedFields.phoneNumber = updates.phoneNumber;
  if (updates.profileImage)  allowedFields.profileImage = updates.profileImage;
  if (updates.department)    allowedFields.department = updates.department;
  if (updates.subjectsAssigned !== undefined) allowedFields.subjectsAssigned = updates.subjectsAssigned;

  const updated = await Faculty.findByIdAndUpdate(facultyId, { $set: allowedFields }, { new: true })
    .select('-password')
    .populate('subjectsAssigned', 'subjectName code semester')
    .lean();

  if (updates.subjectsAssigned) {
    try {
      await Subject.updateMany(
        { _id: { $in: updates.subjectsAssigned } },
        { $set: { facultyAssigned: facultyId } }
      );
    } catch (err) {
      console.error('Failed to sync Subject collection with faculty assigned subjects:', err);
    }
  }

  return updated;
}

export async function changePassword(facultyId: string, currentPassword: string, newPassword: string) {
  await connectToDatabase();
  const faculty = await Faculty.findById(facultyId);
  if (!faculty) throw new Error('Faculty not found');

  const isMatch = await bcrypt.compare(currentPassword, faculty.password);
  if (!isMatch) throw new Error('Current password is incorrect');

  const hashed = await bcrypt.hash(newPassword, 12);
  faculty.password = hashed;
  await faculty.save();
  return { success: true };
}
