import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { coursesApi, enrollmentsApi } from '@/api'
import { useCoursesStore } from './courses'

/**
 * Enrollment actions and the "Students in Course" roster. Student and course
 * deletions in the other stores call handleStudentDeleted / handleCourseDeleted
 * so the roster never shows records the server has cascaded away.
 */
export const useEnrollmentsStore = defineStore('enrollments', () => {
  // ---- state ----
  const rosterCourseId = ref('')
  const roster = ref(null) // { course, students: [...] }
  const rosterStatus = ref('idle') // 'idle' | 'loading' | 'ready' | 'error'
  const rosterError = ref('')
  const enrolling = ref(false)
  const removingIds = ref([])

  // ---- getters ----
  const rosterStudents = computed(() => roster.value?.students ?? [])
  const rosterCount = computed(() => rosterStudents.value.length)

  // ---- actions ----
  let rosterController = null
  async function loadRoster(courseId) {
    rosterController?.abort()
    rosterCourseId.value = courseId ?? ''

    if (!courseId) {
      roster.value = null
      rosterStatus.value = 'idle'
      rosterError.value = ''
      return
    }

    const controller = new AbortController()
    rosterController = controller
    rosterStatus.value = 'loading'
    rosterError.value = ''
    try {
      roster.value = await coursesApi.roster(courseId, { signal: controller.signal })
      rosterStatus.value = 'ready'
    } catch (err) {
      if (err.name === 'AbortError') return
      roster.value = null
      rosterStatus.value = 'error'
      rosterError.value = err.message
      if (err.status === 404) useCoursesStore().removeLocal(courseId)
    }
  }

  /** Throws ApiError (400 / 404 / 409) so the form can show it. */
  async function enroll({ studentId, courseId }) {
    enrolling.value = true
    try {
      const result = await enrollmentsApi.create({ studentId, courseId })
      const enrolledCourseId = result.enrollment.course.courseId
      useCoursesStore().adjustEnrollmentCount(enrolledCourseId, 1)
      // Show the updated roster for the course the student was just added to.
      loadRoster(enrolledCourseId)
      return result
    } finally {
      enrolling.value = false
    }
  }

  async function unenroll(enrollmentId) {
    removingIds.value = [...removingIds.value, enrollmentId]
    try {
      const result = await enrollmentsApi.remove(enrollmentId)
      removeFromRoster((student) => student.enrollmentId === enrollmentId)
      const courseId = result.enrollment?.course?.courseId
      if (courseId) useCoursesStore().adjustEnrollmentCount(courseId, -1)
      return result
    } catch (err) {
      if (err.status === 404) removeFromRoster((student) => student.enrollmentId === enrollmentId)
      throw err
    } finally {
      removingIds.value = removingIds.value.filter((id) => id !== enrollmentId)
    }
  }

  function removeFromRoster(predicate) {
    if (!roster.value) return
    roster.value = { ...roster.value, students: roster.value.students.filter((s) => !predicate(s)) }
  }

  /** Called after a student is deleted (the server removed their enrollments). */
  function handleStudentDeleted(studentId) {
    removeFromRoster((student) => student.studentId === studentId)
  }

  /** Called after a course is deleted (the server removed its enrollments). */
  function handleCourseDeleted(courseId) {
    if (rosterCourseId.value === courseId) loadRoster('')
  }

  return {
    rosterCourseId,
    roster,
    rosterStatus,
    rosterError,
    enrolling,
    removingIds,
    rosterStudents,
    rosterCount,
    loadRoster,
    enroll,
    unenroll,
    handleStudentDeleted,
    handleCourseDeleted,
  }
})
