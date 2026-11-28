<script setup>
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '@/stores/students'
import FormField from '@/components/ui/FormField.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const studentsStore = useStudentsStore()
const { searchStatus, isSearching, searchQuery } = storeToRefs(studentsStore)

// Keep the last search text when the user comes back to this page.
const query = ref(searchQuery.value)
const error = ref('')
const field = ref(null)

watch(query, (value) => {
  if (error.value && value.trim()) error.value = ''
})

function onSubmit() {
  if (!query.value.trim()) {
    error.value = 'Enter a student name or ID to search.'
    field.value?.focus()
    return
  }
  error.value = ''
  studentsStore.searchStudents(query.value)
}

function onClear() {
  query.value = ''
  error.value = ''
  studentsStore.clearSearch()
  field.value?.focus()
}
</script>

<template>
  <form class="stack" role="search" aria-label="Search students" novalidate @submit.prevent="onSubmit">
    <FormField
      ref="field"
      v-model="query"
      label="Student Name"
      type="search"
      placeholder="e.g. John or 1001"
      hint="Full or partial name, or a student ID. Not case-sensitive."
      maxlength="100"
      :error="error"
    />
    <div class="form-actions">
      <BaseButton type="submit" :loading="searchStatus === 'loading'">Search</BaseButton>
      <BaseButton v-if="isSearching" variant="secondary" @click="onClear">Clear search</BaseButton>
    </div>
  </form>
</template>
