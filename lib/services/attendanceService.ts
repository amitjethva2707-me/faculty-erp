import Attendance from '@/models/Attendance';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';
import Student from '@/models/Student';

export interface AttendanceRecord {
  studentId: string;
  status: 'Present' | 'Absent' | 'Late';
  remarks?: string;
}

export async function markAttendance(params: {
  classId: string;
  facultyId: string;
  date: string;
  records: AttendanceRecord[];
}) {
  await connectToDatabase();
  const date = new Date(params.date);
  date.setHours(0, 0, 0, 0);

  const bulkOps = params.records.map(record => ({
    updateOne: {
      filter: { studentId: new mongoose.Types.ObjectId(record.studentId), classId: new mongoose.Types.ObjectId(params.classId), date },
      update: {
        $set: {
          studentId: new mongoose.Types.ObjectId(record.studentId),
          classId: new mongoose.Types.ObjectId(params.classId),
          facultyId: new mongoose.Types.ObjectId(params.facultyId),
          date,
          status: record.status,
          remarks: record.remarks || '',
        },
      },
      upsert: true,
    },
  }));

  const result = await Attendance.bulkWrite(bulkOps);

  // Recalculate attendance percentage for these students
  const studentIds = [...new Set(params.records.map(r => r.studentId))];
  for (const sid of studentIds) {
    const records = await Attendance.find({ studentId: sid }).lean();
    if (records.length > 0) {
      const present = records.filter(r => r.status === 'Present' || r.status === 'Late').length;
      const percentage = Math.round((present / records.length) * 100);
      
      const sDoc = await Student.findById(sid);
      if (sDoc) {
        sDoc.attendancePercentage = percentage;
        await sDoc.save(); // This triggers the pre-save hook to update weakStudentFlag
      }
    }
  }

  return {
    matched: result.matchedCount,
    upserted: result.upsertedCount,
    modified: result.modifiedCount,
  };
}

export async function getAttendanceByClassAndDate(classId: string, date: string) {
  await connectToDatabase();
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const nextDay = new Date(d);
  nextDay.setDate(nextDay.getDate() + 1);

  return Attendance.find({
    classId,
    date: { $gte: d, $lt: nextDay },
  })
    .populate('studentId', 'fullName enrollmentNumber')
    .lean();
}

export async function getStudentAttendanceHistory(studentId: string, classId?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { studentId };
  if (classId) filter.classId = classId;

  const records = await Attendance.find(filter)
    .populate('classId', 'className subjectCode')
    .sort({ date: -1 })
    .lean();

  // Calculate percentage per class
  const classMap: Record<string, { total: number; present: number; className: string; code: string }> = {};
  for (const r of records) {
    const cls = r.classId as unknown as { _id: string; className: string; subjectCode: string };
    const key = cls._id.toString();
    if (!classMap[key]) classMap[key] = { total: 0, present: 0, className: cls.className, code: cls.subjectCode };
    classMap[key].total++;
    if (r.status === 'Present' || r.status === 'Late') classMap[key].present++;
  }

  const summary = Object.entries(classMap).map(([id, data]) => ({
    classId: id,
    ...data,
    percentage: Math.round((data.present / data.total) * 100),
  }));

  return { records, summary };
}

export async function getMonthlyAttendanceTrend(facultyId: string, months = 6) {
  await connectToDatabase();
  const from = new Date();
  from.setMonth(from.getMonth() - months);

  const trend = await Attendance.aggregate([
    {
      $match: {
        facultyId: new mongoose.Types.ObjectId(facultyId),
        date: { $gte: from },
      },
    },
    {
      $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' } },
        total: { $sum: 1 },
        present: {
          $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return trend.map(t => ({
    month: monthNames[t._id.month - 1],
    year: t._id.year,
    percentage: t.total > 0 ? Math.round((t.present / t.total) * 100) : 0,
    total: t.total,
    present: t.present,
  }));
}
