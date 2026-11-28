<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useForm } from '@/composables/useForm'
import { studentRules } from '@/utils/validators'
import { useStudentsStore } from '@/stores/students'
import { useToastStore } from '@/stores/toast'
import FormField from '@/components/ui/FormField.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'

const studentsStore = useStudentsStore()
const toast = useToastStore()
const { saving } = storeToRefs(studentsStore)

const { values, errors, validate, touch, setServerErrors, setError, reset } = useForm(
  { name: '', studentId: '', phone: '', zip: '' },
  studentRules,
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
    name: values.name.trim(),
    studentId: values.studentId.trim(),
    phone: values.phone.trim(),
    zip: values.zip.trim(),
  }

  // Quick duplicate check against the loaded list (the server enforces it too).
  if (studentsStore.hasStudentId(payload.studentId)) {
    setError('studentId', `A student with ID ${payload.studentId} already exists.`)
    focusField('studentId')
    return
  }

  try {
    const { message } = await studentsStore.addStudent(payload)
    toast.success(message)
    reset()
    focusField('name')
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
    <div class="form-grid form-grid--two">
      <FormField
        :ref="setInput('name')"
        v-model="values.name"
        label="Name"
        placeholder="e.g. John"
        maxlength="100"
        required
        :error="errors.name"
        @blur="touch('name')"
      />
      <FormField
        :ref="setInput('studentId')"
        v-model="values.studentId"
        label="ID"
        placeholder="e.g. 1001"
        inputmode="numeric"
        maxlength="10"
        required
        :error="errors.studentId"
        @blur="touch('studentId')"
      />
      <FormField
        :ref="setInput('phone')"
        v-model="values.phone"
        label="Phone"
        type="tel"
        placeholder="e.g. 555-123-4567"
        maxlength="25"
        required
        :error="errors.phone"
        @blur="touch('phone')"
      />
      <FormField
        :ref="setInput('zip')"
        v-model="values.zip"
        label="Zip"
        placeholder="e.g. 77004"
        inputmode="numeric"
        maxlength="10"
        required
        :error="errors.zip"
        @blur="touch('zip')"
      />
    </div>

    <AlertMessage v-if="formError" :message="formError" title="The student was not added" />

    <div class="form-actions">
      <BaseButton type="submit" :loading="saving">Add Student</BaseButton>
    </div>
  </form>
</template>
