<script setup>
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '@/stores/students'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import PageHeader from '@/components/ui/PageHeader.vue'
import SectionCard from '@/components/ui/SectionCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingState from '@/components/ui/LoadingState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'
import EnrollmentForm from '@/components/enrollments/EnrollmentForm.vue'
import CourseRoster from '@/components/enrollments/CourseRoster.vue'

const studentsStore = useStudentsStore()
const coursesStore = useCoursesStore()
const enrollmentsStore = useEnrollmentsStore()

const {
  count: studentCount,
  loaded: studentsLoaded,
  status: studentsStatus,
  error: studentsError,
} = storeToRefs(studentsStore)
const {
  count: courseCount,
  loaded: coursesLoaded,
  status: coursesStatus,
  error: coursesError,
} = storeToRefs(coursesStore)

function loadLists() {
  studentsStore.fetchStudents()
  coursesStore.fetchCourses()
}

onMounted(() => {
  loadLists()
  // Refresh an already selected roster (data may have changed on other pages).
  if (enrollmentsStore.rosterCourseId) enrollmentsStore.loadRoster(enrollmentsStore.rosterCourseId)
})

const isLoading = computed(
  () => (studentsStatus.value === 'loading' && !studentsLoaded.value)
    || (coursesStatus.value === 'loading' && !coursesLoaded.value),
)
const loadError = computed(() => {
  if (studentsStatus.value === 'error' && !studentsLoaded.value) return studentsError.value
  if (coursesStatus.value === 'error' && !coursesLoaded.value) return coursesError.value
  return ''
})
const ready = computed(() => studentsLoaded.value && coursesLoaded.value)
</script>

<template>
  <div class="page">
    <PageHeader
      title="Enrollments"
      description="Enroll students in courses and list the students enrolled in each course."
    />

    <AlertMessage v-if="loadError" :message="loadError" title="Could not load students and courses">
      <BaseButton size="sm" variant="secondary" @click="loadLists">Try again</BaseButton>
    </AlertMessage>

    <div class="grid grid--two">
      <SectionCard
        title="Enroll Student in Course"
        description="Pick an existing student and course. A student can be enrolled in a course only once."
      >
        <LoadingState v-if="isLoading" label="Loading students and courses..." />
        <template v-else-if="ready">
          <EmptyState
            v-if="!studentCount || !courseCount"
            title="Nothing to enroll yet"
            :message="!studentCount && !courseCount
              ? 'Add at least one student and one course first.'
              : !studentCount ? 'Add at least one student first.' : 'Add at least one course first.'"
          >
            <RouterLink v-if="!studentCount" class="link-button" :to="{ name: 'students' }">Add a student</RouterLink>
            <RouterLink v-if="!courseCount" class="link-button" :to="{ name: 'courses' }">Add a course</RouterLink>
          </EmptyState>
          <EnrollmentForm v-else />
        </template>
      </SectionCard>

      <SectionCard title="Students in Course" description="Select a course to list its enrolled students.">
        <LoadingState v-if="isLoading" label="Loading courses..." />
        <template v-else-if="coursesLoaded">
          <EmptyState v-if="!courseCount" title="No courses yet" message="Add a course to see its roster here.">
            <RouterLink class="link-button" :to="{ name: 'courses' }">Add a course</RouterLink>
          </EmptyState>
          <CourseRoster v-else />
        </template>
      </SectionCard>
    </div>
  </div>
</template>
