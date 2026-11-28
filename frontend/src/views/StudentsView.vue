<script setup>
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '@/stores/students'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toast'
import { pluralize } from '@/utils/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import SectionCard from '@/components/ui/SectionCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingState from '@/components/ui/LoadingState.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AlertMessage from '@/components/ui/AlertMessage.vue'
import StudentSearchForm from '@/components/students/StudentSearchForm.vue'
import StudentForm from '@/components/students/StudentForm.vue'
import StudentTable from '@/components/students/StudentTable.vue'

const studentsStore = useStudentsStore()
const confirm = useConfirmStore()
const toast = useToastStore()

const {
  sortedStudents,
  status,
  error,
  loaded,
  count,
  isInitialLoading,
  isSearching,
  searchQuery,
  searchResults,
  searchStatus,
  searchError,
  deletingIds,
} = storeToRefs(studentsStore)

onMounted(() => {
  studentsStore.fetchStudents()
  // Re-run an active search so results reflect changes made on other pages.
  if (isSearching.value) studentsStore.searchStudents(searchQuery.value)
})

const visibleStudents = computed(() => (isSearching.value ? searchResults.value : sortedStudents.value))

const resultTitle = computed(() => (isSearching.value ? 'Search Results' : 'All Students'))
const resultDescription = computed(() =>
  isSearching.value
    ? `Students matching “${searchQuery.value}”.`
    : 'Every student in the database, sorted by name.',
)
const resultCount = computed(() => (isSearching.value ? searchResults.value?.length ?? 0 : count.value))

const announcement = computed(() =>
  isSearching.value && searchStatus.value === 'ready'
    ? `${pluralize(resultCount.value, 'student')} found for “${searchQuery.value}”.`
    : '',
)

function retrySearch() {
  studentsStore.searchStudents(searchQuery.value)
}

async function handleDelete(student) {
  const ok = await confirm.ask({
    title: 'Delete student?',
    message: `Delete ${student.name} (${student.studentId})? They will also be removed from every course they are enrolled in. This cannot be undone.`,
    confirmLabel: 'Delete student',
  })
  if (!ok) return

  try {
    const { message, removedEnrollments } = await studentsStore.deleteStudent(student.studentId)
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
    <PageHeader title="Students" description="Search for, add, and delete student records." />

    <div class="grid grid--two">
      <SectionCard title="Search for a Student" description="Find a student by name or student ID.">
        <StudentSearchForm />
      </SectionCard>

      <SectionCard title="Add a Student" description="All fields are required. Student IDs must be unique.">
        <StudentForm />
      </SectionCard>
    </div>

    <SectionCard :title="resultTitle" :description="resultDescription">
      <template #badge>
        <span v-if="isSearching ? searchStatus === 'ready' : loaded" class="badge">{{ resultCount }}</span>
      </template>
      <template #actions>
        <BaseButton v-if="isSearching" variant="secondary" size="sm" @click="studentsStore.clearSearch()">
          Show all students
        </BaseButton>
        <BaseButton
          v-else
          variant="secondary"
          size="sm"
          :loading="status === 'loading' && loaded"
          @click="studentsStore.fetchStudents()"
        >
          Refresh
        </BaseButton>
      </template>

      <p class="sr-only" aria-live="polite">{{ announcement }}</p>

      <!-- Search results -->
      <template v-if="isSearching">
        <LoadingState v-if="searchStatus === 'loading'" label="Searching..." />
        <AlertMessage v-else-if="searchStatus === 'error'" :message="searchError" title="Search failed">
          <BaseButton size="sm" variant="secondary" @click="retrySearch">Try again</BaseButton>
        </AlertMessage>
        <EmptyState
          v-else-if="!visibleStudents.length"
          title="Cannot find the student"
          :message="`No students match “${searchQuery}”. Check the spelling or search by student ID.`"
        >
          <BaseButton variant="secondary" size="sm" @click="studentsStore.clearSearch()">Show all students</BaseButton>
        </EmptyState>
        <StudentTable
          v-else
          :students="visibleStudents"
          :caption="`Students matching ${searchQuery}`"
          :busy-keys="deletingIds"
          @action="handleDelete"
        />
      </template>

      <!-- All students -->
      <template v-else>
        <LoadingState v-if="isInitialLoading" label="Loading students..." />
        <AlertMessage v-else-if="status === 'error' && !loaded" :message="error" title="Could not load students">
          <BaseButton size="sm" variant="secondary" @click="studentsStore.fetchStudents()">Try again</BaseButton>
        </AlertMessage>
        <template v-else>
          <AlertMessage
            v-if="status === 'error'"
            class="refresh-error"
            :message="error"
            title="Could not refresh the list"
          />
          <EmptyState
            v-if="!visibleStudents.length"
            title="No students yet"
            message="Add your first student with the “Add a Student” form."
          />
          <StudentTable
            v-else
            :students="visibleStudents"
            caption="All students"
            :busy-keys="deletingIds"
            @action="handleDelete"
          />
        </template>
      </template>
    </SectionCard>
  </div>
</template>

<style scoped>
.refresh-error {
  margin-bottom: 1rem;
}
</style>
