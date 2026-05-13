import Student from '@/models/Student';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export interface StudentQuery {
  page?: number;
  limit?: number;
  search?: string;
  branch?: string;
  semester?: number;
  division?: string;
  classId?: string;
  status?: string;
  sort?: string;
}

export async function getStudents(query: StudentQuery = {}) {
  await connectToDatabase();
  const { page = 1, limit = 20, search, branch, semester, division, classId, status, sort = '-createdAt' } = query;

  const filter: Record<string, unknown> = {};
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { enrollmentNumber: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (branch)    filter.branch = branch;
  if (semester)  filter.semester = semester;
  if (division)  filter.division = division;
  if (classId)   filter.classId = classId;
  if (status)    filter.status = status;

  const skip = (page - 1) * limit;
  const [students, total] = await Promise.all([
    Student.find(filter).sort(sort).skip(skip).limit(limit).populate('classId').lean(),
    Student.countDocuments(filter),
  ]);

  return {
    students,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

export async function getStudentById(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid student ID');
  return Student.findById(id).lean();
}

export async function createStudent(data: Partial<InstanceType<typeof Student>>) {
  await connectToDatabase();
  const student = new Student(data);
  return student.save();
}

export async function updateStudent(id: string, data: Record<string, unknown>) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid student ID');
  return Student.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
}

export async function deleteStudent(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid student ID');
  return Student.findByIdAndDelete(id);
}

export async function getStudentStats() {
  await connectToDatabase();
  const [total, weak, critical, avgStats, classWise, semesterWise] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ weakStudentFlag: true }),
    Student.countDocuments({ status: 'Critical' }),
    Student.aggregate([
      { $group: {
        _id: null,
        avgAttendance: { $avg: '$attendancePercentage' },
        avgPerformance: { $avg: '$overallPerformance' },
      }},
    ]),
    Student.aggregate([
      { $match: { classId: { $ne: null } } },
      { $lookup: { from: 'classes', localField: 'classId', foreignField: '_id', as: 'classData' } },
      { $unwind: '$classData' },
      { $group: { _id: '$classData.className', count: { $sum: 1 } } }
    ]),
    Student.aggregate([
      { $group: { _id: '$semester', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
  ]);
  return {
    total,
    weak,
    critical,
    avgAttendance: Math.round(avgStats[0]?.avgAttendance || 0),
    avgPerformance: Math.round(avgStats[0]?.avgPerformance || 0),
    classWise,
    semesterWise,
  };
}
