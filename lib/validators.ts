/** Simple runtime validators — no external dependency needed */

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

export function isPositiveNumber(val: unknown): val is number {
  return typeof val === 'number' && val > 0;
}

export function isNumberInRange(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && val >= min && val <= max;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateStudentPayload(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!isNonEmptyString(body.enrollmentNumber)) errors.push('enrollmentNumber is required');
  if (!isNonEmptyString(body.fullName))         errors.push('fullName is required');
  if (!isNonEmptyString(body.email))            errors.push('email is required');
  else if (!isValidEmail(body.email as string)) errors.push('Invalid email format');
  if (!isNonEmptyString(body.branch))           errors.push('branch is required');
  if (!isNonEmptyString(body.batch))            errors.push('batch is required');
  if (!isNumberInRange(body.semester, 1, 8))    errors.push('semester must be 1-8');
  return { valid: errors.length === 0, errors };
}

export function validateSubjectPayload(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!isNonEmptyString(body.subjectName)) errors.push('subjectName is required');
  if (!isNonEmptyString(body.code))        errors.push('code is required');
  if (!isNonEmptyString(body.department))  errors.push('department is required');
  if (!isNumberInRange(body.semester, 1, 8)) errors.push('semester must be 1-8');
  return { valid: errors.length === 0, errors };
}

export function validateAttendancePayload(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!isNonEmptyString(body.classId)) errors.push('classId is required');
  if (!isNonEmptyString(body.date))      errors.push('date is required');
  if (!Array.isArray(body.records) || (body.records as unknown[]).length === 0) {
    errors.push('records array is required and must not be empty');
  }
  return { valid: errors.length === 0, errors };
}

export function validateMarksPayload(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!isNonEmptyString(body.studentId))  errors.push('studentId is required');
  if (!isNonEmptyString(body.subjectId))  errors.push('subjectId is required');
  if (!isNonEmptyString(body.examType))   errors.push('examType is required');
  if (typeof body.totalMarks !== 'number' || body.totalMarks <= 0) errors.push('totalMarks must be positive');
  if (typeof body.obtainedMarks !== 'number' || body.obtainedMarks < 0) errors.push('obtainedMarks must be >= 0');
  return { valid: errors.length === 0, errors };
}

export function validateAssignmentPayload(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!isNonEmptyString(body.title))     errors.push('title is required');
  if (!isNonEmptyString(body.subjectId)) errors.push('subjectId is required');
  if (!isNonEmptyString(body.dueDate))   errors.push('dueDate is required');
  return { valid: errors.length === 0, errors };
}

export function validateNotificationPayload(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!isNonEmptyString(body.title))   errors.push('title is required');
  if (!isNonEmptyString(body.message)) errors.push('message is required');
  return { valid: errors.length === 0, errors };
}
