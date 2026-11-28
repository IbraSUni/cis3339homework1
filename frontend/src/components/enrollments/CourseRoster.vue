<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toast'
import { pluralize } from '@/utils/format'
import SelectField from '@/components/ui/SelectField.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingState from '@/components/ui/LoadingState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'
import StudentTable from '@/components/students/StudentTable.vue'

const coursesStore = useCoursesStore()
const enrollmentsStore = useEnrollmentsStore()
const confirm = useConfirmStore()
const toast = useToastStore()

const { options: courseOptions } = storeToRefs(coursesStore)
const { rosterCourseId, roster, rosterStatus, rosterError, rosterStudents, rosterCount, removingIds } =
  storeToRefs(enrollmentsStore)

const select = ref(null)
const selectError = ref('')

// Choosing a course loads its roster right away; "List Students" reloads it.
const selectedCourseId = computed({
  get: () => rosterCourseId.value,
  set: (courseId) => {
    selectError.value = ''
    enrollmentsStore.loadRoster(courseId)
  },
})

const announcement = computed(() => {
  if (rosterStatus.value !== 'ready' || !roster.value) return ''
  return `${pluralize(rosterCount.value, 'student')} enrolled in ${roster.value.course.courseId}.`
})

function onSubmit() {
  if (!rosterCourseId.value) {
    selectError.value = 'Select a course.'
    select.value?.focus()
    return
  }
  selectError.value = ''
  enrollmentsStore.loadRoster(rosterCourseId.value)
}

async function onRemove(student) {
  const course = roster.value?.course
  const ok = await confirm.ask({
    title: 'Remove student from course?',
    message: `Remove ${student.name} (${student.studentId}) from ${course?.courseId ?? 'this course'}? The student record is kept.`,
    confirmLabel: 'Remove',
  })
  if (!ok) return

  try {
    const { message } = await enrollmentsStore.unenroll(student.enrollmentId)
    toast.success(message)
  } catch (err) {
    toast.error(err.message)
  }
}
</script>

<template>
  <div class="stack">
    <form class="roster-form" novalidate @submit.prevent="onSubmit">
      <SelectField
        ref="select"
        v-model="selectedCourseId"
        class="roster-form__select"
        label="Select Course"
        placeholder="-- Select Course --"
        :options="courseOptions"
        :error="selectError"
      />
      <BaseButton type="submit" variant="secondary" :loading="rosterStatus === 'loading'">
        List Students
      </BaseButton>
    </form>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>

    <LoadingState v-if="rosterStatus === 'loading'" label="Loading students in course..." />

    <AlertMessage v-else-if="rosterStatus === 'error'" :message="rosterError" title="Could not load the roster">
      <BaseButton v-if="rosterCourseId" size="sm" variant="secondary" @click="onSubmit">Try again</BaseButton>
    </AlertMessage>

    <EmptyState
      v-else-if="rosterStatus === 'idle' || !roster"
      title="No course selected"
      message="Choose a course to see the students enrolled in it."
    />

    <EmptyState
      v-else-if="rosterCount === 0"
      :title="`No students in ${roster.course.courseId} yet`"
      message="Use the form to enroll a student in this course."
    />

    <template v-else>
      <p class="roster-summary">
        <strong>{{ roster.course.courseName }}</strong>
        <span class="muted"> ({{ roster.course.courseId }})</span>
        <span class="badge">{{ pluralize(rosterCount, 'student') }}</span>
      </p>
      <StudentTable
        :students="rosterStudents"
        :caption="`Students enrolled in ${roster.course.courseId}`"
        row-key="enrollmentId"
        action-label="Remove"
        :busy-keys="removingIds"
        @action="onRemove"
      />
    </template>
  </div>
</template>

<style scoped>
.roster-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.75rem;
}

.roster-form__select {
  flex: 1 1 240px;
}

/* Line the button up with the select box (below the label). */
.roster-form > :deep(.btn) {
  margin-top: 1.78rem;
}

.roster-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
}

@media (max-width: 480px) {
  .roster-form > :deep(.btn) {
    margin-top: 0;
    width: 100%;
  }
}
</style>
