import Marks from '@/models/Marks';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export async function submitMarks(params: {
  facultyId: string;
  subjectId: string;
  examType: 'Assignment' | 'Internal' | 'Midterm' | 'Final' | 'Practical' | 'Quiz';
  entries: { studentId: string; internalMarks?: number; externalMarks?: number; totalMarks: number; obtainedMarks: number; remarks?: string }[];
}) {
  await connectToDatabase();

  const bulkOps = params.entries.map(entry => ({
    updateOne: {
      filter: { studentId: new mongoose.Types.ObjectId(entry.studentId), subjectId: new mongoose.Types.ObjectId(params.subjectId), examType: params.examType },
      update: {
        $set: {
          studentId: new mongoose.Types.ObjectId(entry.studentId),
          subjectId: new mongoose.Types.ObjectId(params.subjectId),
          facultyId: new mongoose.Types.ObjectId(params.facultyId),
          examType: params.examType,
          internalMarks: entry.internalMarks || 0,
          externalMarks: entry.externalMarks || 0,
          totalMarks: entry.totalMarks,
          obtainedMarks: entry.obtainedMarks,
          remarks: entry.remarks || '',
        },
      },
      upsert: true,
    },
  }));

  return Marks.bulkWrite(bulkOps);
}

export async function getMarksBySubject(subjectId: string, examType?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { subjectId };
  if (examType) filter.examType = examType;

  return Marks.find(filter)
    .populate('studentId', 'fullName enrollmentNumber')
    .populate('subjectId', 'subjectName code')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getMarksByStudent(studentId: string) {
  await connectToDatabase();
  return Marks.find({ studentId })
    .populate('subjectId', 'subjectName code semester')
    .sort({ createdAt: -1 })
    .lean();
}

export async function updateMarks(id: string, data: Record<string, unknown>) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid marks ID');
  return Marks.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
}

export async function deleteMarks(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid marks ID');
  return Marks.findByIdAndDelete(id);
}

export async function getMarksStats(subjectId: string, examType: string) {
  await connectToDatabase();
  const stats = await Marks.aggregate([
    { $match: { subjectId: new mongoose.Types.ObjectId(subjectId), examType } },
    {
      $group: {
        _id: null,
        avgObtained: { $avg: '$obtainedMarks' },
        maxObtained: { $max: '$obtainedMarks' },
        minObtained: { $min: '$obtainedMarks' },
        totalStudents: { $sum: 1 },
        passed: { $sum: { $cond: [{ $eq: ['$resultStatus', 'Pass'] }, 1, 0] } },
        avgTotal: { $avg: '$totalMarks' },
      },
    },
  ]);
  const s = stats[0];
  if (!s) return null;
  return {
    avgObtained: Math.round(s.avgObtained * 10) / 10,
    maxObtained: s.maxObtained,
    minObtained: s.minObtained,
    totalStudents: s.totalStudents,
    passed: s.passed,
    failed: s.totalStudents - s.passed,
    passPercent: Math.round((s.passed / s.totalStudents) * 100),
    avgTotal: s.avgTotal,
  };
}
