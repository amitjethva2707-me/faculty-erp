import Report from '@/models/Report';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export async function generateReport(params: {
  reportType: 'attendance' | 'marks' | 'performance' | 'assignment' | 'syllabus' | 'general';
  facultyId: string;
  title: string;
  description?: string;
  exportFormat?: 'pdf' | 'excel' | 'json';
  reportData: Record<string, unknown>;
}) {
  await connectToDatabase();
  return Report.create({
    reportType:    params.reportType,
    generatedBy:   params.facultyId,
    title:         params.title,
    description:   params.description || '',
    exportFormat:  params.exportFormat || 'json',
    reportData:    params.reportData,
    generatedDate: new Date(),
  });
}

export async function getReportsByFaculty(facultyId: string, options: { page?: number; limit?: number; type?: string } = {}) {
  await connectToDatabase();
  const { page = 1, limit = 10, type } = options;
  const filter: Record<string, unknown> = { generatedBy: new mongoose.Types.ObjectId(facultyId) };
  if (type) filter.reportType = type;

  const skip = (page - 1) * limit;
  const [reports, total] = await Promise.all([
    Report.find(filter).sort({ generatedDate: -1 }).skip(skip).limit(limit).lean(),
    Report.countDocuments(filter),
  ]);

  return { reports, total, page, pages: Math.ceil(total / limit) };
}

export async function getReportById(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid report ID');
  return Report.findById(id)
    .populate('generatedBy', 'fullName email')
    .lean();
}

export async function deleteReport(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid report ID');
  return Report.findByIdAndDelete(id);
}
