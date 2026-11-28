<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCoursesStore } from '@/stores/courses'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toast'
import { pluralize } from '@/utils/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import SectionCard from '@/components/ui/SectionCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingState from '@/components/ui/LoadingState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'
import CourseForm from '@/components/courses/CourseForm.vue'
import CourseTable from '@/components/courses/CourseTable.vue'

const coursesStore = useCoursesStore()
const confirm = useConfirmStore()
const toast = useToastStore()

const { sortedCourses, status, error, loaded, count, isInitialLoading, deletingIds } =
  storeToRefs(coursesStore)

onMounted(() => coursesStore.fetchCourses())

async function handleDelete(course) {
  const enrolled = course.enrollmentCount ?? 0
  const ok = await confirm.ask({
    title: 'Delete course?',
    message: enrolled
      ? `Delete ${course.courseId} (${course.courseName})? ${pluralize(enrolled, 'student')} will be removed from this course. This cannot be undone.`
      : `Delete ${course.courseId} (${course.courseName})? This cannot be undone.`,
    confirmLabel: 'Delete course',
  })
  if (!ok) return

  try {
    const { message, removedEnrollments } = await coursesStore.deleteCourse(course.courseId)
    toast.success(
      removedEnrollments
        ? `${message} Also removed ${pluralize(removedEnrollments, 'enrollment')}.`
        : message,
    )
  } catch (err) {
    toast.error(err.message)
  }
}
</script>

<template>
  <div class="page">
    <PageHeader title="Courses" description="Add courses, list every course, and delete courses." />

    <div class="grid grid--sidebar">
      <SectionCard title="Add a Course" description="Both fields are required. Course IDs must be unique.">
        <CourseForm />
      </SectionCard>

      <SectionCard title="Courses List" description="Every course with the number of enrolled students.">
        <template #badge>
          <span v-if="loaded" class="badge">{{ count }}</span>
        </template>
        <template #actions>
          <BaseButton
            variant="secondary"
            size="sm"
            :loading="status === 'loading' && loaded"
            @click="coursesStore.fetchCourses()"
          >
            List Courses
          </BaseButton>
        </template>

        <LoadingState v-if="isInitialLoading" label="Loading courses..." />
        <AlertMessage v-else-if="status === 'error' && !loaded" :message="error" title="Could not load courses">
          <BaseButton size="sm" variant="secondary" @click="coursesStore.fetchCourses()">Try again</BaseButton>
        </AlertMessage>
        <template v-else>
          <AlertMessage
            v-if="status === 'error'"
            class="refresh-error"
            :message="error"
            title="Could not refresh the list"
          />
          <EmptyState
            v-if="!sortedCourses.length"
            title="No courses yet"
            message="Add your first course with the “Add a Course” form."
          />
          <CourseTable v-else :courses="sortedCourses" :deleting-ids="deletingIds" @delete="handleDelete" />
        </template>
      </SectionCard>
    </div>
  </div>
</template>

<style scoped>
.refresh-error {
  margin-bottom: 1rem;
}
</style>
