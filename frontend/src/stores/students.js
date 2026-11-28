import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { studentsApi } from '@/api'
import { byStudentName, studentLabel } from '@/utils/format'
import { useEnrollmentsStore } from './enrollments'

function matchesSearch(student, query) {
  const q = query.trim().toLowerCase()
  return student.name.toLowerCase().includes(q) || student.studentId === query.trim()
}

/**
 * Students shared by the Students view (search, add, delete) and the
 * Enrollments view (student dropdown).
 */
export const useStudentsStore = defineStore('students', () => {
  // ---- state ----
  const students = ref([])
  const status = ref('idle') // 'idle' | 'loading' | 'ready' | 'error'
  const error = ref('')
  const loaded = ref(false)

  const searchQuery = ref('')
  const searchResults = ref(null) // null means "no active search"
  const searchStatus = ref('idle')
  const searchError = ref('')

  const saving = ref(false)
  const deletingIds = ref([])

  // ---- getters ----
  const sortedStudents = computed(() => [...students.value].sort(byStudentName))
  const count = computed(() => students.value.length)
  const isSearching = computed(() => searchResults.value !== null)
  const isInitialLoading = computed(() => status.value === 'loading' && !loaded.value)
  const options = computed(() =>
    sortedStudents.value.map((student) => ({ value: student.studentId, label: studentLabel(student) })),
  )

  function hasStudentId(studentId) {
    const id = String(studentId ?? '').trim()
    return students.value.some((student) => student.studentId === id)
  }

  function findById(studentId) {
    return students.value.find((student) => student.studentId === studentId) ?? null
  }

  function removeLocal(studentId) {
    students.value = students.value.filter((student) => student.studentId !== studentId)
    if (searchResults.value) {
      searchResults.value = searchResults.value.filter((student) => student.studentId !== studentId)
    }
  }

  // ---- actions ----
  let listController = null
  async function fetchStudents() {
    listController?.abort()
    const controller = new AbortController()
    listController = controller
    status.value = 'loading'
    error.value = ''
    try {
      students.value = await studentsApi.list({}, { signal: controller.signal })
      status.value = 'ready'
      loaded.value = true
    } catch (err) {
      if (err.name === 'AbortError') return
      status.value = 'error'
      error.value = err.message
    }
  }

  let searchController = null
  async function searchStudents(query) {
    const q = String(query ?? '').trim()
    if (!q) {
      clearSearch()
      return
    }
    searchController?.abort()
    const controller = new AbortController()
    searchController = controller
    searchQuery.value = q
    searchStatus.value = 'loading'
    searchError.value = ''
    try {
      searchResults.value = await studentsApi.list({ search: q }, { signal: controller.signal })
      searchStatus.value = 'ready'
    } catch (err) {
      if (err.name === 'AbortError') return
      searchResults.value = []
      searchStatus.value = 'error'
      searchError.value = err.message
    }
  }

  function clearSearch() {
    searchController?.abort()
    searchQuery.value = ''
    searchResults.value = null
    searchStatus.value = 'idle'
    searchError.value = ''
  }

  /** Throws ApiError (with field `details` for 400/409) so the form can show it. */
  async function addStudent(payload) {
    saving.value = true
    try {
      const result = await studentsApi.create(payload)
      students.value = [...students.value, result.student]
      if (searchResults.value && matchesSearch(result.student, searchQuery.value)) {
        searchResults.value = [...searchResults.value, result.student].sort(byStudentName)
      }
      return result
    } finally {
      saving.value = false
    }
  }

  /** Deletes the student; the server also removes all of their enrollments. */
  async function deleteStudent(studentId) {
    deletingIds.value = [...deletingIds.value, studentId]
    try {
      const result = await studentsApi.remove(studentId)
      removeLocal(studentId)
      useEnrollmentsStore().handleStudentDeleted(studentId)
      return result
    } catch (err) {
      if (err.status === 404) removeLocal(studentId) // already gone on the server
      throw err
    } finally {
      deletingIds.value = deletingIds.value.filter((id) => id !== studentId)
    }
  }

  return {
    students,
    status,
    error,
    loaded,
    searchQuery,
    searchResults,
    searchStatus,
    searchError,
    saving,
    deletingIds,
    sortedStudents,
    count,
    isSearching,
    isInitialLoading,
    options,
    hasStudentId,
    findById,
    fetchStudents,
    searchStudents,
    clearSearch,
    addStudent,
    deleteStudent,
  }
})
