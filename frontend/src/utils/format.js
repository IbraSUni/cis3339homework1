const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

/** Sort students by name, then student ID. */
export const byStudentName = (a, b) =>
  collator.compare(a.name, b.name) || collator.compare(a.studentId, b.studentId)

/** Sort courses by course ID. */
export const byCourseId = (a, b) => collator.compare(a.courseId, b.courseId)

/** "1 student" / "3 students" */
export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`

export const studentLabel = (student) => `${student.name} (${student.studentId})`

export const courseLabel = (course) => `${course.courseName} (${course.courseId})`
