import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Faculty from '@/models/Faculty';
import Student from '@/models/Student';
import Subject from '@/models/Subject';
import Attendance from '@/models/Attendance';
import Marks from '@/models/Marks';
import Assignment from '@/models/Assignment';
import Notification from '@/models/Notification';
import Report from '@/models/Report';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectToDatabase();

    // Clear all collections
    await Promise.all([
      Faculty.deleteMany({}),
      Student.deleteMany({}),
      Subject.deleteMany({}),
      Attendance.deleteMany({}),
      Marks.deleteMany({}),
      Assignment.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
    ]);

    // ─── 1. Faculty ──────────────────────────────────────────────
    const hashedPassword = await bcrypt.hash('password123', 12);

    const faculty = await Faculty.create({
      facultyId:   'FAC-2026-001',
      fullName:    'Dr. Rajesh Kumar',
      email:       'admin@university.edu',
      password:    hashedPassword,
      department:  'Computer Science',
      phoneNumber: '+91-9876543210',
      role:        'admin',
    });

    // ─── 2. Subjects ─────────────────────────────────────────────
    const subjectsData = [
      { code: 'CS501', subjectName: 'Data Structures',            semester: 5, credits: 4, syllabusProgress: 75, totalLectures: 42, lecturesConducted: 32 },
      { code: 'CS502', subjectName: 'Database Systems',           semester: 5, credits: 3, syllabusProgress: 60, totalLectures: 35, lecturesConducted: 21 },
      { code: 'CS503', subjectName: 'Operating Systems',          semester: 5, credits: 4, syllabusProgress: 85, totalLectures: 45, lecturesConducted: 38 },
      { code: 'CS504', subjectName: 'Algorithm Design',           semester: 5, credits: 4, syllabusProgress: 50, totalLectures: 40, lecturesConducted: 20 },
      { code: 'CS601', subjectName: 'Computer Networks',          semester: 6, credits: 4, syllabusProgress: 45, totalLectures: 40, lecturesConducted: 18 },
      { code: 'CS602', subjectName: 'Digital Electronics',        semester: 6, credits: 3, syllabusProgress: 70, totalLectures: 38, lecturesConducted: 27 },
      { code: 'SC101', subjectName: 'Physics',                    semester: 1, credits: 4, syllabusProgress: 90, totalLectures: 45, lecturesConducted: 40 },
      { code: 'MA101', subjectName: 'Mathematics',                semester: 1, credits: 4, syllabusProgress: 80, totalLectures: 45, lecturesConducted: 36 },
    ];

    const subjects = await Subject.insertMany(
      subjectsData.map(s => ({ ...s, department: 'Computer Science', facultyAssigned: faculty._id }))
    );

    // Update faculty with subjects assigned
    await Faculty.findByIdAndUpdate(faculty._id, { subjectsAssigned: subjects.map(s => s._id) });

    // ─── 3. Students ─────────────────────────────────────────────
    const studentsRaw = [
      // Sem 5 CSE Div A
      { en: 'EN2021001', name: 'Arun Sharma',    email: 'arun@uni.edu',    branch: 'CSE', batch: '2021', sem: 5, div: 'A', att: 92, perf: 88 },
      { en: 'EN2021002', name: 'Priya Patel',    email: 'priya@uni.edu',   branch: 'CSE', batch: '2021', sem: 5, div: 'A', att: 78, perf: 72 },
      { en: 'EN2021003', name: 'Rahul Verma',    email: 'rahul@uni.edu',   branch: 'CSE', batch: '2021', sem: 5, div: 'A', att: 95, perf: 91 },
      { en: 'EN2021004', name: 'Sneha Rao',      email: 'sneha@uni.edu',   branch: 'CSE', batch: '2021', sem: 5, div: 'A', att: 68, perf: 55 },
      { en: 'EN2021005', name: 'Amit Gupta',     email: 'amit@uni.edu',    branch: 'CSE', batch: '2021', sem: 5, div: 'B', att: 88, perf: 82 },
      { en: 'EN2021006', name: 'Kavya Nair',     email: 'kavya@uni.edu',   branch: 'CSE', batch: '2021', sem: 5, div: 'B', att: 55, perf: 48 },
      { en: 'EN2021007', name: 'Deepak Singh',   email: 'deepak@uni.edu',  branch: 'CSE', batch: '2021', sem: 5, div: 'B', att: 90, perf: 85 },
      { en: 'EN2021008', name: 'Anita Desai',    email: 'anita@uni.edu',   branch: 'CSE', batch: '2021', sem: 5, div: 'C', att: 72, perf: 65 },
      { en: 'EN2021009', name: 'Suresh Kumar',   email: 'suresh@uni.edu',  branch: 'CSE', batch: '2021', sem: 5, div: 'C', att: 48, perf: 35 },
      { en: 'EN2021010', name: 'Meena Iyer',     email: 'meena@uni.edu',   branch: 'CSE', batch: '2021', sem: 5, div: 'C', att: 96, perf: 94 },
      // Sem 5 ECE
      { en: 'EN2021011', name: 'Vikram Mehta',   email: 'vikram@uni.edu',  branch: 'ECE', batch: '2021', sem: 5, div: 'A', att: 82, perf: 78 },
      { en: 'EN2021012', name: 'Pooja Sharma',   email: 'pooja@uni.edu',   branch: 'ECE', batch: '2021', sem: 5, div: 'A', att: 74, perf: 70 },
      { en: 'EN2021013', name: 'Rohit Kumar',    email: 'rohit@uni.edu',   branch: 'ECE', batch: '2021', sem: 5, div: 'A', att: 60, perf: 52 },
      { en: 'EN2021014', name: 'Divya Reddy',    email: 'divya@uni.edu',   branch: 'ECE', batch: '2021', sem: 5, div: 'B', att: 87, perf: 80 },
      { en: 'EN2021015', name: 'Arjun Pillai',   email: 'arjun@uni.edu',   branch: 'ECE', batch: '2021', sem: 5, div: 'B', att: 91, perf: 89 },
      // Sem 6 CSE
      { en: 'EN2020001', name: 'Nisha Agarwal',  email: 'nisha@uni.edu',   branch: 'CSE', batch: '2020', sem: 6, div: 'A', att: 85, perf: 82 },
      { en: 'EN2020002', name: 'Kiran Joshi',    email: 'kiran@uni.edu',   branch: 'CSE', batch: '2020', sem: 6, div: 'A', att: 79, perf: 75 },
      { en: 'EN2020003', name: 'Sanjay Tiwari',  email: 'sanjay@uni.edu',  branch: 'CSE', batch: '2020', sem: 6, div: 'A', att: 52, perf: 40 },
      { en: 'EN2020004', name: 'Ritika Bansal',  email: 'ritika@uni.edu',  branch: 'CSE', batch: '2020', sem: 6, div: 'B', att: 93, perf: 90 },
      { en: 'EN2020005', name: 'Manish Sinha',   email: 'manish@uni.edu',  branch: 'CSE', batch: '2020', sem: 6, div: 'B', att: 70, perf: 62 },
      { en: 'EN2020006', name: 'Anjali Mishra',  email: 'anjali@uni.edu',  branch: 'CSE', batch: '2020', sem: 6, div: 'B', att: 88, perf: 85 },
      // Sem 1 Physics/Maths
      { en: 'EN2024001', name: 'Rohan Gupta',    email: 'rohan@uni.edu',   branch: 'CSE', batch: '2024', sem: 1, div: 'A', att: 98, perf: 90 },
      { en: 'EN2024002', name: 'Siya Sharma',    email: 'siya@uni.edu',    branch: 'CSE', batch: '2024', sem: 1, div: 'A', att: 85, perf: 88 },
      { en: 'EN2024003', name: 'Vihaan Patel',   email: 'vihaan@uni.edu',  branch: 'ECE', batch: '2024', sem: 1, div: 'B', att: 72, perf: 75 },

    ];

    const students = await Student.insertMany(
      studentsRaw.map(s => ({
        enrollmentNumber:     s.en,
        fullName:             s.name,
        email:                s.email,
        branch:               s.branch,
        batch:                s.batch,
        division:             s.div,
        semester:             s.sem,
        attendancePercentage: s.att,
        overallPerformance:   s.perf,
        contactInfo:          { phone: `+91-98765${Math.floor(10000 + Math.random() * 90000)}` },
        parentDetails:        { fatherName: `Father of ${s.name}`, contactNumber: `+91-87654${Math.floor(10000 + Math.random() * 90000)}` },
      }))
    );

    // ─── 4. Attendance (last 30 days for subjects[0]) ─────────────
    const attendanceRecords: object[] = [];
    const now = new Date();
    const sem5Students = students.filter(s => s.semester === 5);
    for (let d = 29; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      date.setHours(0, 0, 0, 0);
      if (date.getDay() === 0 || date.getDay() === 6) continue; // skip weekends

      for (const subject of subjects.slice(0, 4)) {
        for (const student of sem5Students) {
          const rand = Math.random();
          const status = rand > 0.85 ? 'Absent' : rand > 0.75 ? 'Late' : 'Present';
          attendanceRecords.push({
            studentId: student._id,
            subjectId: subject._id,
            facultyId: faculty._id,
            date,
            status,
          });
        }
      }
    }

    // Use insertMany with ordered:false to skip duplicates if re-seeding
    if (attendanceRecords.length > 0) {
      await Attendance.insertMany(attendanceRecords, { ordered: false }).catch(() => {});
    }

    // ─── 5. Marks ─────────────────────────────────────────────────
    const marksRecords: object[] = [];
    for (const student of students) {
      for (const subject of subjects.slice(0, 3)) {
        const total = 100;
        const obtained = Math.floor(40 + Math.random() * 60);
        marksRecords.push({
          studentId: student._id,
          subjectId: subject._id,
          facultyId: faculty._id,
          examType: 'Internal',
          internalMarks: Math.floor(obtained * 0.4),
          externalMarks: Math.floor(obtained * 0.6),
          totalMarks: total,
          obtainedMarks: obtained,
          remarks: obtained >= 60 ? 'Good performance' : 'Needs improvement',
        });
      }
    }
    await Marks.insertMany(marksRecords, { ordered: false }).catch(() => {});

    // ─── 6. Assignments ───────────────────────────────────────────
    const assignmentsData = [
      { title: 'Binary Search Tree Implementation', subjectId: subjects[0]._id, dueDate: new Date(Date.now() + 7 * 86400000), maxMarks: 10, totalStudents: 15, submittedCount: 12, submissionStatus: 'active' },
      { title: 'SQL Query Optimization Report',     subjectId: subjects[1]._id, dueDate: new Date(Date.now() + 14 * 86400000), maxMarks: 10, totalStudents: 15, submittedCount: 8, submissionStatus: 'active' },
      { title: 'Process Scheduling Simulation',     subjectId: subjects[2]._id, dueDate: new Date(Date.now() - 3 * 86400000),  maxMarks: 15, totalStudents: 15, submittedCount: 15, submissionStatus: 'closed' },
      { title: 'Linear Regression Implementation',  subjectId: subjects[3]._id, dueDate: new Date(Date.now() + 10 * 86400000), maxMarks: 20, totalStudents: 6, submittedCount: 2, submissionStatus: 'active' },
      { title: 'Software Requirements Document',    subjectId: subjects[4]._id, dueDate: new Date(Date.now() + 21 * 86400000), maxMarks: 25, totalStudents: 6, submittedCount: 0, submissionStatus: 'draft' },
    ];

    await Assignment.insertMany(
      assignmentsData.map(a => ({
        ...a,
        facultyId: faculty._id,
        description: `Complete ${a.title} as per the guidelines shared in class.`,
        uploadedFiles: [],
      }))
    );

    // ─── 7. Notifications ─────────────────────────────────────────
    await Notification.insertMany([
      { title: 'Department Meeting', message: 'Mandatory department meeting on Friday at 3 PM in Conference Room B.', type: 'info', recipientType: 'all', readStatus: false },
      { title: 'Syllabus Alert', message: 'CS502 - Database Management Systems is lagging behind schedule by 15%.', type: 'warning', recipientType: 'faculty', recipientId: faculty._id, readStatus: false },
      { title: 'Grades Submitted', message: 'Internal marks for CS501 have been processed and forwarded to the examination cell.', type: 'success', recipientType: 'faculty', recipientId: faculty._id, readStatus: false },
      { title: 'Weak Student Alert', message: '3 students in CS501 have attendance below 60% — immediate counseling recommended.', type: 'alert', recipientType: 'faculty', recipientId: faculty._id, readStatus: false },
      { title: 'Assignment Deadline', message: 'Binary Search Tree assignment deadline is in 7 days. 3 students have not submitted.', type: 'warning', recipientType: 'faculty', recipientId: faculty._id, readStatus: true },
      { title: 'Result Declaration', message: 'Midterm results for Semester 5 are scheduled to be declared on 15th May 2026.', type: 'info', recipientType: 'all', readStatus: false },
      { title: 'New Policy Update', message: 'Revised academic calendar and attendance policy has been published. Please review by EOD.', type: 'info', recipientType: 'all', readStatus: true },
    ]);

    // ─── 8. Reports ───────────────────────────────────────────────
    await Report.insertMany([
      {
        reportType: 'attendance',
        generatedBy: faculty._id,
        title: 'Monthly Attendance Report - April 2026',
        exportFormat: 'pdf',
        reportData: { month: 'April', avgAttendance: 82, totalLectures: 90 },
      },
      {
        reportType: 'performance',
        generatedBy: faculty._id,
        title: 'Semester 5 Performance Analysis',
        exportFormat: 'excel',
        reportData: { semester: 5, avgScore: 76, passRate: 88 },
      },
    ]);

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully with full production data',
      credentials: {
        email:    'admin@university.edu',
        password: 'password123',
      },
      counts: {
        faculty:       1,
        subjects:      subjects.length,
        students:      students.length,
        attendance:    attendanceRecords.length,
        marks:         marksRecords.length,
        assignments:   assignmentsData.length,
        notifications: 7,
        reports:       2,
      },
    });
  } catch (error) {
    console.error('Seeding error:', error);
    return NextResponse.json({ error: 'Failed to seed database', details: String(error) }, { status: 500 });
  }
}
