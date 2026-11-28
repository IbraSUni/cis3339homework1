<script setup>
import { computed, ref, useId } from 'vue'

/** Labelled <select> whose options come from data (e.g. students loaded from the API). */
const model = defineModel({ type: String, default: '' })

const props = defineProps({
  label: { type: String, required: true },
  /** [{ value, label }] */
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '-- Select --' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['blur'])

const selectId = useId()
const hintId = `${selectId}-hint`
const errorId = `${selectId}-error`
const select = ref(null)

const describedBy = computed(
  () => [props.hint && hintId, props.error && errorId].filter(Boolean).join(' ') || undefined,
)

defineExpose({ focus: () => select.value?.focus() })
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label :for="selectId" class="field__label">
      {{ label }}
      <span v-if="required" class="field__required" aria-hidden="true">*</span>
    </label>
    <div class="field__select-wrap">
      <select
        :id="selectId"
        ref="select"
        v-model="model"
        class="field__control"
        :required="required"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        @blur="emit('blur')"
      >
        <option value="">{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>
    <p v-if="hint" :id="hintId" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="field__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.field__select-wrap {
  position: relative;
}

.field__select-wrap::after {
  content: '';
  position: absolute;
  right: 0.9rem;
  top: 50%;
  width: 0.5rem;
  height: 0.5rem;
  border-right: 2px solid var(--color-text-muted);
  border-bottom: 2px solid var(--color-text-muted);
  transform: translateY(-70%) rotate(45deg);
  pointer-events: none;
}

.field__control {
  padding-right: 2.25rem;
  appearance: none;
  cursor: pointer;
  text-overflow: ellipsis;
}

.field__control:disabled {
  cursor: not-allowed;
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}
</style>
