import type { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { generateReport, getReportsByFaculty } from '@/lib/services/reportService';
import { successResponse, handleApiError, validationErrorResponse } from '@/lib/apiResponse';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const result = await getReportsByFaculty(user.id, {
      page:  Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      type:  searchParams.get('type') || undefined,
    });
    return successResponse(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { reportType, title, description, exportFormat, reportData } = body;
    if (!reportType || !title) return validationErrorResponse('reportType and title are required');

    const report = await generateReport({
      reportType,
      facultyId: user.id,
      title,
      description,
      exportFormat,
      reportData: reportData || {},
    });
    return successResponse({ report, message: 'Report generated successfully' }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
