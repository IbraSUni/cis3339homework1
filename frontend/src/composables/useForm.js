import { computed, reactive, ref, watch } from 'vue'

/**
 * Reusable form state + validation (Composition API).
 *
 *   const { values, errors, validate, setServerErrors, reset } = useForm(
 *     { name: '', studentId: '' },
 *     { name: [required('Name is required.')] },
 *   )
 *
 * Errors appear after the first submit attempt or after leaving a filled-in field,
 * and then update live while the user corrects the value.
 */
export function useForm(initialValues, rules = {}) {
  const fields = Object.keys(initialValues)
  const values = reactive({ ...initialValues })
  const errors = reactive(Object.fromEntries(fields.map((field) => [field, ''])))
  const touched = reactive(Object.fromEntries(fields.map((field) => [field, false])))
  const submitAttempted = ref(false)

  function validateField(field) {
    for (const rule of rules[field] ?? []) {
      const message = rule(values[field], values)
      if (message) {
        errors[field] = message
        return false
      }
    }
    errors[field] = ''
    return true
  }

  /** Validates every field. Returns the first invalid field name, or null. */
  function validate() {
    submitAttempted.value = true
    let firstInvalid = null
    for (const field of fields) {
      if (!validateField(field) && !firstInvalid) firstInvalid = field
    }
    return firstInvalid
  }

  /** Call on blur: only validate once the user has typed something. */
  function touch(field) {
    if (String(values[field] ?? '').trim() !== '') touched[field] = true
    if (touched[field] || submitAttempted.value) validateField(field)
  }

  /** Apply per-field messages returned by the API (400/409 `details`). */
  function setServerErrors(details) {
    let firstField = null
    for (const [field, message] of Object.entries(details ?? {})) {
      if (field in errors) {
        errors[field] = message
        firstField ??= field
      }
    }
    return firstField
  }

  function setError(field, message) {
    errors[field] = message
  }

  function reset() {
    Object.assign(values, initialValues)
    for (const field of fields) {
      errors[field] = ''
      touched[field] = false
    }
    submitAttempted.value = false
  }

  // Re-validate a field as it changes once its error could be visible.
  for (const field of fields) {
    watch(
      () => values[field],
      () => {
        if (touched[field] || submitAttempted.value) validateField(field)
      },
    )
  }

  const isValid = computed(() => fields.every((field) => !errors[field]))

  return { values, errors, isValid, validate, validateField, touch, setServerErrors, setError, reset }
}
