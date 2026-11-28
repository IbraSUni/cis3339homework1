<script setup>
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useForm } from '@/composables/useForm'
import { enrollmentRules } from '@/utils/validators'
import { useStudentsStore } from '@/stores/students'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import { useToastStore } from '@/stores/toast'
import SelectField from '@/components/ui/SelectField.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'

const studentsStore = useStudentsStore()
const coursesStore = useCoursesStore()
const enrollmentsStore = useEnrollmentsStore()
const toast = useToastStore()

// Dropdown options come from the students and courses loaded from the API.
const { options: studentOptions } = storeToRefs(studentsStore)
const { options: courseOptions } = storeToRefs(coursesStore)
const { enrolling } = storeToRefs(enrollmentsStore)

const { values, errors, validate, touch, reset } = useForm(
  { studentId: '', courseId: '' },
  enrollmentRules,
)

const formError = ref('')
const inputs = {}
const setInput = (name) => (el) => {
  inputs[name] = el
}
const focusField = (name) => inputs[name]?.focus()

// If a selected student or course is deleted elsewhere, clear the selection.
watch(studentOptions, (options) => {
  if (values.studentId && !options.some((o) => o.value === values.studentId)) values.studentId = ''
})
watch(courseOptions, (options) => {
  if (values.courseId && !options.some((o) => o.value === values.courseId)) values.courseId = ''
})

async function onSubmit() {
  formError.value = ''
  const firstInvalid = validate()
  if (firstInvalid) {
    focusField(firstInvalid)
    return
  }

  try {
    const { message } = await enrollmentsStore.enroll({
      studentId: values.studentId,
      courseId: values.courseId,
    })
    toast.success(message)
    // Keep the course selected so several students can be enrolled quickly.
    const courseId = values.courseId
    reset()
    values.courseId = courseId
    focusField('studentId')
  } catch (err) {
    formError.value = err.message
    // A 404 means our lists are out of date (deleted in another tab): refresh them.
    if (err.status === 404) {
      studentsStore.fetchStudents()
      coursesStore.fetchCourses()
    }
  }
}
</script>

<template>
  <form class="stack" novalidate @submit.prevent="onSubmit">
    <SelectField
      :ref="setInput('studentId')"
      v-model="values.studentId"
      label="Select Student"
      placeholder="-- Select Student --"
      :options="studentOptions"
      required
      :error="errors.studentId"
      @blur="touch('studentId')"
    />
    <SelectField
      :ref="setInput('courseId')"
      v-model="values.courseId"
      label="Select Course"
      placeholder="-- Select Course --"
      :options="courseOptions"
      required
      :error="errors.courseId"
      @blur="touch('courseId')"
    />

    <AlertMessage v-if="formError" :message="formError" title="The student was not enrolled" />

    <div class="form-actions">
      <BaseButton type="submit" :loading="enrolling">Enroll Student</BaseButton>
    </div>
  </form>
</template>
