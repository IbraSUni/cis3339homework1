<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useForm } from '@/composables/useForm'
import { courseRules, normalizeCourseId } from '@/utils/validators'
import { useCoursesStore } from '@/stores/courses'
import { useToastStore } from '@/stores/toast'
import FormField from '@/components/ui/FormField.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'

const coursesStore = useCoursesStore()
const toast = useToastStore()
const { saving } = storeToRefs(coursesStore)

const { values, errors, validate, touch, setServerErrors, setError, reset } = useForm(
  { courseId: '', courseName: '' },
  courseRules,
)

const formError = ref('')
const inputs = {}
const setInput = (name) => (el) => {
  inputs[name] = el
}
const focusField = (name) => inputs[name]?.focus()

async function onSubmit() {
  formError.value = ''
  const firstInvalid = validate()
  if (firstInvalid) {
    focusField(firstInvalid)
    return
  }

  const payload = {
    courseId: normalizeCourseId(values.courseId),
    courseName: values.courseName.trim().replace(/\s+/g, ' '),
  }

  // Quick duplicate check against the loaded list (the server enforces it too).
  if (coursesStore.hasCourseId(payload.courseId)) {
    setError('courseId', `A course with ID ${payload.courseId} already exists.`)
    focusField('courseId')
    return
  }

  try {
    const { message } = await coursesStore.addCourse(payload)
    toast.success(message)
    reset()
    focusField('courseId')
  } catch (err) {
    const field = setServerErrors(err.details)
    if (field) {
      focusField(field)
    } else {
      formError.value = err.message
    }
  }
}
</script>

<template>
  <form class="stack" novalidate @submit.prevent="onSubmit">
    <FormField
      :ref="setInput('courseId')"
      v-model="values.courseId"
      label="Course ID"
      placeholder="e.g. CIS 3339"
      hint="Saved in upper case, e.g. cis3339 becomes CIS 3339."
      maxlength="20"
      required
      :error="errors.courseId"
      @blur="touch('courseId')"
    />
    <FormField
      :ref="setInput('courseName')"
      v-model="values.courseName"
      label="Course Name"
      placeholder="e.g. Enterprise Applications Development"
      maxlength="120"
      required
      :error="errors.courseName"
      @blur="touch('courseName')"
    />

    <AlertMessage v-if="formError" :message="formError" title="The course was not added" />

    <div class="form-actions">
      <BaseButton type="submit" :loading="saving">Add Course</BaseButton>
    </div>
  </form>
</template>
