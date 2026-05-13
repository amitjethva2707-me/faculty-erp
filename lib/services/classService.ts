import mongoose from 'mongoose';
import Class from '@/models/Class';
import Faculty from '@/models/Faculty';
import connectToDatabase from '@/lib/db';

export interface ClassQuery {
  page?:     number;
  limit?:    number;
  search?:   string;
  semester?: number;
  division?: string;
  branch?:   string;
  status?:   string;
  sort?:     string;
  facultyId?: string;
}

export async function getClasses(query: ClassQuery = {}) {
  await connectToDatabase();
  const {
    page = 1, limit = 20, search, semester, division, branch, status, sort = '-createdAt', facultyId
  } = query;

  const filter: Record<string, unknown> = {};
  if (search) {
    filter.$or = [
      { className:   { $regex: search, $options: 'i' } },
      { subject:     { $regex: search, $options: 'i' } },
      { subjectCode: { $regex: search, $options: 'i' } },
      { facultyName: { $regex: search, $options: 'i' } },
    ];
  }
  if (semester) filter.semester = semester;
  if (division) filter.division = division;
  if (branch)   filter.branch   = branch;
  if (status)   filter.status   = status;
  if (facultyId && mongoose.Types.ObjectId.isValid(facultyId)) {
    filter.facultyId = new mongoose.Types.ObjectId(facultyId);
  }

  const skip = (page - 1) * limit;
  let [classes, total] = await Promise.all([
    Class.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Class.countDocuments(filter),
  ]);

  // Auto-seed sample data if database is empty for this faculty
  if (total === 0 && !search && !semester && !division && !branch && !status && facultyId && mongoose.Types.ObjectId.isValid(facultyId)) {
    const faculty = await Faculty.findById(facultyId).lean() as any;
    
    if (faculty) {
      const sampleClasses = [
        {
          className: 'SE COMPS A - Advanced Web',
          subject: 'Advanced Web Programming',
          subjectCode: 'CSC403',
          semester: 4,
          division: 'A',
          branch: 'Computer Engineering',
          facultyId: faculty._id,
          facultyName: faculty.fullName || 'Test Faculty',
          totalStudents: 60,
          classroom: 'Room 402',
          classType: 'Lecture',
          status: 'Active',
          academicYear: '2023-2024',
          schedule: [
            { day: 'Monday', startTime: '09:00', endTime: '10:00' },
            { day: 'Wednesday', startTime: '11:00', endTime: '12:00' }
          ]
        },
        {
          className: 'TE COMPS B - Machine Learning',
          subject: 'Machine Learning',
          subjectCode: 'CSC602',
          semester: 6,
          division: 'B',
          branch: 'Computer Engineering',
          facultyId: faculty._id,
          facultyName: faculty.fullName || 'Test Faculty',
          totalStudents: 65,
          classroom: 'Lab 201',
          classType: 'Lab',
          status: 'Active',
          academicYear: '2023-2024',
          schedule: [
            { day: 'Tuesday', startTime: '14:00', endTime: '16:00' },
            { day: 'Friday', startTime: '14:00', endTime: '16:00' }
          ]
        }
      ];

      await Class.insertMany(sampleClasses);
      
      // Re-fetch after seeding
      const [newClasses, newTotal] = await Promise.all([
        Class.find(filter).sort(sort).skip(skip).limit(limit).lean(),
        Class.countDocuments(filter),
      ]);
      classes = newClasses;
      total = newTotal;
    }
  }

  return {
    classes,
    pagination: {
      page, limit, total,
      pages:   Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

export async function getClassById(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid class ID');
  return Class.findById(id).lean();
}

export async function createClass(data: Record<string, unknown>) {
  await connectToDatabase();
  if (data.facultyId && !mongoose.Types.ObjectId.isValid(data.facultyId as string)) {
    throw new Error('Invalid faculty ID');
  }
  const doc = new Class(data);
  return doc.save();
}

export async function updateClass(id: string, data: Record<string, unknown>) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid class ID');
  if (data.facultyId && !mongoose.Types.ObjectId.isValid(data.facultyId as string)) {
    throw new Error('Invalid faculty ID');
  }
  return Class.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
}

export async function deleteClass(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid class ID');
  return Class.findByIdAndDelete(id);
}

export async function getClassStats(facultyId?: string) {
  await connectToDatabase();

  const matchFilter: Record<string, unknown> = {};
  if (facultyId && mongoose.Types.ObjectId.isValid(facultyId)) {
    matchFilter.facultyId = new mongoose.Types.ObjectId(facultyId);
  }

  const [total, active, completed, inactive, studentAgg, upcomingToday] = await Promise.all([
    Class.countDocuments(matchFilter),
    Class.countDocuments({ ...matchFilter, status: 'Active' }),
    Class.countDocuments({ ...matchFilter, status: 'Completed' }),
    Class.countDocuments({ ...matchFilter, status: 'Inactive' }),
    Class.aggregate([
      { $match: { ...matchFilter, status: 'Active' } },
      { $group: { _id: null, totalStudents: { $sum: '$totalStudents' } } },
    ]),
    // Count how many Active classes have a schedule slot for today
    (async () => {
      const days: Record<number, string> = {
        0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday',
        4: 'Thursday', 5: 'Friday', 6: 'Saturday',
      };
      const today = days[new Date().getDay()] as any;
      return Class.countDocuments({
        ...matchFilter,
        status: 'Active',
        'schedule.day': today,
      });
    })(),
  ]);

  return {
    total,
    active,
    completed,
    inactive,
    totalStudents: studentAgg[0]?.totalStudents ?? 0,
    upcomingToday,
  };
}
