import Subject from '@/models/Subject';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export async function getSubjectsByFaculty(facultyId: string) {
  await connectToDatabase();
  return Subject.find({ facultyAssigned: facultyId })
    .populate('facultyAssigned', 'fullName email facultyId')
    .lean();
}

export async function getAllSubjects(filters: { department?: string; semester?: number } = {}) {
  await connectToDatabase();
  return Subject.find(filters)
    .populate('facultyAssigned', 'fullName email')
    .lean();
}

export async function getSubjectById(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid subject ID');
  return Subject.findById(id)
    .populate('facultyAssigned', 'fullName email')
    .lean();
}

export async function createSubject(data: {
  subjectName: string;
  code: string;
  semester: number;
  department: string;
  credits?: number;
  facultyAssigned: string;
  totalLectures?: number;
}) {
  await connectToDatabase();
  return Subject.create(data);
}

export async function updateSubject(id: string, data: Record<string, unknown>) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid subject ID');
  return Subject.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
}

export async function deleteSubject(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid subject ID');
  return Subject.findByIdAndDelete(id);
}

export async function updateSyllabusProgress(id: string, progress: number) {
  await connectToDatabase();
  return Subject.findByIdAndUpdate(
    id,
    { $set: { syllabusProgress: Math.min(100, Math.max(0, progress)) } },
    { new: true }
  ).lean();
}

export async function seedSubjects(facultyId: string) {
  await connectToDatabase();
  const count = await Subject.countDocuments();
  if (count > 0) return; // already seeded

  // Prefer the real DB faculty record over the JWT string (which may be stale)
  const Faculty = (await import('@/models/Faculty')).default;
  const faculty = await Faculty.findById(facultyId).lean().catch(() => null)
    || await Faculty.findOne().lean().catch(() => null);

  if (!faculty) {
    // No faculty in DB yet — skip seeding silently; user should run /api/seed first
    console.warn('[seedSubjects] No faculty found in DB, skipping auto-seed.');
    return;
  }

  const fid = (faculty as { _id: { toString(): string } })._id;

  const subjectsToSeed = [
    { subjectName: 'Physics',            code: 'SC101',  semester: 1, department: 'Science',          credits: 4, facultyAssigned: fid },
    { subjectName: 'Mathematics',        code: 'MA101',  semester: 1, department: 'Science',          credits: 4, facultyAssigned: fid },
    { subjectName: 'Data Structures',    code: 'CS501',  semester: 5, department: 'Computer Science', credits: 4, facultyAssigned: fid },
    { subjectName: 'Database Systems',   code: 'CS502',  semester: 5, department: 'Computer Science', credits: 3, facultyAssigned: fid },
    { subjectName: 'Operating Systems',  code: 'CS503',  semester: 5, department: 'Computer Science', credits: 4, facultyAssigned: fid },
    { subjectName: 'Computer Networks',  code: 'CS601',  semester: 6, department: 'Computer Science', credits: 4, facultyAssigned: fid },
    { subjectName: 'Digital Electronics',code: 'CS602',  semester: 6, department: 'Computer Science', credits: 3, facultyAssigned: fid },
    { subjectName: 'Algorithm Design',   code: 'CS504',  semester: 5, department: 'Computer Science', credits: 4, facultyAssigned: fid },
  ];

  await Subject.insertMany(subjectsToSeed, { ordered: false }).catch(() => {});
}
