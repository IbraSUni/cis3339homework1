import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { coursesApi } from '@/api'
import { byCourseId, courseLabel } from '@/utils/format'
import { normalizeCourseId } from '@/utils/validators'
import { useEnrollmentsStore } from './enrollments'

/**
 * Courses shared by the Courses view (add, list, delete) and the Enrollments
 * view (course dropdowns).
 */
export const useCoursesStore = defineStore('courses', () => {
  // ---- state ----
  const courses = ref([])
  const status = ref('idle') // 'idle' | 'loading' | 'ready' | 'error'
  const error = ref('')
  const loaded = ref(false)
  const saving = ref(false)
  const deletingIds = ref([])

  // ---- getters ----
  const sortedCourses = computed(() => [...courses.value].sort(byCourseId))
  const count = computed(() => courses.value.length)
  const isInitialLoading = computed(() => status.value === 'loading' && !loaded.value)
  const options = computed(() =>
    sortedCourses.value.map((course) => ({ value: course.courseId, label: courseLabel(course) })),
  )

  function hasCourseId(courseId) {
    const id = normalizeCourseId(courseId)
    return courses.value.some((course) => course.courseId === id)
  }

  function findById(courseId) {
    return courses.value.find((course) => course.courseId === courseId) ?? null
  }

  function removeLocal(courseId) {
    courses.value = courses.value.filter((course) => course.courseId !== courseId)
  }

  /** Keep the "Enrolled" column in sync after enrolling / removing students. */
  function adjustEnrollmentCount(courseId, delta) {
    courses.value = courses.value.map((course) =>
      course.courseId === courseId
        ? { ...course, enrollmentCount: Math.max(0, (course.enrollmentCount ?? 0) + delta) }
        : course,
    )
  }

  // ---- actions ----
  let listController = null
  async function fetchCourses() {
    listController?.abort()
    const controller = new AbortController()
    listController = controller
    status.value = 'loading'
    error.value = ''
    try {
      courses.value = await coursesApi.list({ signal: controller.signal })
      status.value = 'ready'
      loaded.value = true
    } catch (err) {
      if (err.name === 'AbortError') return
      status.value = 'error'
      error.value = err.message
    }
  }

  /** Throws ApiError (with field `details` for 400/409) so the form can show it. */
  async function addCourse(payload) {
    saving.value = true
    try {
      const result = await coursesApi.create(payload)
      courses.value = [...courses.value, result.course]
      return result
    } finally {
      saving.value = false
    }
  }

  /** Deletes the course; the server also removes all of its enrollments. */
  async function deleteCourse(courseId) {
    deletingIds.value = [...deletingIds.value, courseId]
    try {
      const result = await coursesApi.remove(courseId)
      removeLocal(courseId)
      useEnrollmentsStore().handleCourseDeleted(courseId)
      return result
    } catch (err) {
      if (err.status === 404) {
        removeLocal(courseId)
        useEnrollmentsStore().handleCourseDeleted(courseId)
      }
      throw err
    } finally {
      deletingIds.value = deletingIds.value.filter((id) => id !== courseId)
    }
  }

  return {
    courses,
    status,
    error,
    loaded,
    saving,
    deletingIds,
    sortedCourses,
    count,
    isInitialLoading,
    options,
    hasCourseId,
    findById,
    removeLocal,
    adjustEnrollmentCount,
    fetchCourses,
    addCourse,
    deleteCourse,
  }
})
