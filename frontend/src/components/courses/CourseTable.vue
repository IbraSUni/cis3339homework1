<script setup>
import DataTable from '@/components/ui/DataTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps({
  courses: { type: Array, required: true },
  /** Course IDs currently being deleted (shows a spinner). */
  deletingIds: { type: Array, default: () => [] },
})

const emit = defineEmits(['delete'])

const columns = [
  { key: 'courseId', label: 'Course ID', class: 'col-nowrap' },
  { key: 'courseName', label: 'Course Name' },
  { key: 'enrollmentCount', label: 'Enrolled', class: 'col-nowrap' },
  { key: 'action', label: 'Action', class: 'col-action' },
]
</script>

<template>
  <DataTable :columns="columns" :rows="courses" row-key="courseId" caption="All courses">
    <template #cell-courseId="{ row }">
      <strong>{{ row.courseId }}</strong>
    </template>
    <template #cell-enrollmentCount="{ row }">
      <span class="mono">{{ row.enrollmentCount ?? 0 }}</span>
    </template>
    <template #cell-action="{ row }">
      <BaseButton
        size="sm"
        variant="danger-outline"
        :loading="deletingIds.includes(row.courseId)"
        @click="emit('delete', row)"
      >
        Delete<span class="sr-only"> {{ row.courseId }} {{ row.courseName }}</span>
      </BaseButton>
    </template>
  </DataTable>
</template>
