import { encode, request } from './http'

export { ApiError } from './http'

export const studentsApi = {
  list: ({ search } = {}, options) => request('/students', { query: { search }, ...options }),
  get: (studentId) => request(`/students/${encode(studentId)}`),
  create: (student) => request('/students', { method: 'POST', body: student }),
  remove: (studentId) => request(`/students/${encode(studentId)}`, { method: 'DELETE' }),
}

export const coursesApi = {
  list: (options) => request('/courses', options),
  get: (courseId) => request(`/courses/${encode(courseId)}`),
  roster: (courseId, options) => request(`/courses/${encode(courseId)}/students`, options),
  create: (course) => request('/courses', { method: 'POST', body: course }),
  remove: (courseId) => request(`/courses/${encode(courseId)}`, { method: 'DELETE' }),
}

export const enrollmentsApi = {
  list: (filters = {}) => request('/enrollments', { query: filters }),
  create: ({ studentId, courseId }) =>
    request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
  remove: (enrollmentId) => request(`/enrollments/${encode(enrollmentId)}`, { method: 'DELETE' }),
}
