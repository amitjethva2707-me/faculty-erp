import Assignment from '@/models/Assignment';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export async function getAssignmentsByFaculty(facultyId: string, status?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { facultyId };
  if (status) filter.submissionStatus = status;

  return Assignment.find(filter)
    .populate('subjectId', 'subjectName code')
    .sort({ dueDate: 1 })
    .lean();
}

export async function getAssignmentById(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid assignment ID');
  return Assignment.findById(id)
    .populate('subjectId', 'subjectName code semester')
    .lean();
}

export async function createAssignment(data: {
  title: string;
  description?: string;
  subjectId: string;
  facultyId: string;
  dueDate: string;
  maxMarks?: number;
  totalStudents?: number;
  uploadedFiles?: string[];
}) {
  await connectToDatabase();
  return Assignment.create(data);
}

export async function updateAssignment(id: string, data: Record<string, unknown>) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid assignment ID');
  return Assignment.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
}

export async function deleteAssignment(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid assignment ID');
  return Assignment.findByIdAndDelete(id);
}

export async function getAssignmentStats(facultyId: string) {
  await connectToDatabase();
  const stats = await Assignment.aggregate([
    { $match: { facultyId: new mongoose.Types.ObjectId(facultyId) } },
    {
      $group: {
        _id: '$submissionStatus',
        count: { $sum: 1 },
        avgSubmissionRate: {
          $avg: {
            $cond: [
              { $gt: ['$totalStudents', 0] },
              { $divide: ['$submittedCount', '$totalStudents'] },
              0,
            ],
          },
        },
      },
    },
  ]);
  return stats;
}
