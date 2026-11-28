<script setup>
import { computed } from 'vue'
import DataTable from '@/components/ui/DataTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

/**
 * Student table used for search results / all students (Delete) and for a
 * course roster (Remove).
 */
const props = defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
  /** Property that uniquely identifies a row, e.g. studentId or enrollmentId. */
  rowKey: { type: String, default: 'studentId' },
  actionLabel: { type: String, default: 'Delete' },
  /** Row keys whose action is in progress (shows a spinner). */
  busyKeys: { type: Array, default: () => [] },
})

const emit = defineEmits(['action'])

const columns = computed(() => [
  { key: 'name', label: 'Name' },
  { key: 'studentId', label: 'ID', class: 'col-nowrap' },
  { key: 'phone', label: 'Phone', class: 'col-nowrap' },
  { key: 'zip', label: 'Zip', class: 'col-nowrap' },
  { key: 'action', label: 'Action', class: 'col-action' },
])

const isBusy = (row) => props.busyKeys.includes(row[props.rowKey])
</script>

<template>
  <DataTable :columns="columns" :rows="students" :row-key="rowKey" :caption="caption">
    <template #cell-name="{ row }">
      <strong>{{ row.name }}</strong>
    </template>
    <template #cell-action="{ row }">
      <BaseButton size="sm" variant="danger-outline" :loading="isBusy(row)" @click="emit('action', row)">
        {{ actionLabel }}<span class="sr-only"> {{ row.name }} ({{ row.studentId }})</span>
      </BaseButton>
    </template>
  </DataTable>
</template>
