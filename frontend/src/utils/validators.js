/**
 * Client-side validation rules. They mirror the Mongoose schemas on the server so
 * users get instant feedback; the server still validates every request.
 * Each rule returns an error message, or '' when the value is valid.
 */

export const PATTERNS = {
  studentId: /^\d{1,10}$/,
  phone: /^(?=(?:\D*\d){7,15}\D*$)\+?[0-9().\-\s]+$/,
  zip: /^\d{5}(?:-\d{4})?$/,
  courseId: /^[A-Z0-9][A-Z0-9 -]*$/,
}

const text = (value) => String(value ?? '').trim()

/** "cis3339" -> "CIS 3339" (same normalization as the server). */
export function normalizeCourseId(value) {
  const cleaned = text(value).replace(/\s+/g, ' ').toUpperCase()
  const match = cleaned.match(/^([A-Z]+)\s?(\d.*)$/)
  return match ? `${match[1]} ${match[2]}` : cleaned
}

export const required = (message) => (value) => (text(value) ? '' : message)

export const matches = (pattern, message, transform = text) => (value) => {
  const normalized = transform(value)
  return !normalized || pattern.test(normalized) ? '' : message
}

export const maxLength = (max, message) => (value) => (text(value).length <= max ? '' : message)

export const minLength = (min, message) => (value) => {
  const length = text(value).length
  return length === 0 || length >= min ? '' : message
}

export const studentRules = {
  name: [required('Name is required.'), maxLength(100, 'Name must be 100 characters or fewer.')],
  studentId: [
    required('Student ID is required.'),
    matches(PATTERNS.studentId, 'Student ID must be 1 to 10 digits (e.g. 1001).'),
  ],
  phone: [
    required('Phone number is required.'),
    matches(PATTERNS.phone, 'Phone must contain 7 to 15 digits (e.g. 555-1234 or 713-555-1234).'),
  ],
  zip: [
    required('ZIP code is required.'),
    matches(PATTERNS.zip, 'ZIP code must be 5 digits (e.g. 77004) or ZIP+4 (e.g. 77004-1234).'),
  ],
}

export const courseRules = {
  courseId: [
    required('Course ID is required.'),
    minLength(2, 'Course ID must be at least 2 characters.'),
    maxLength(20, 'Course ID must be 20 characters or fewer.'),
    matches(
      PATTERNS.courseId,
      'Course ID may only contain letters, numbers, spaces, and dashes (e.g. CIS 3339).',
      normalizeCourseId,
    ),
  ],
  courseName: [
    required('Course name is required.'),
    maxLength(120, 'Course name must be 120 characters or fewer.'),
  ],
}

export const enrollmentRules = {
  studentId: [required('Select a student.')],
  courseId: [required('Select a course.')],
}
