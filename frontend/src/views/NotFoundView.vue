<script setup>
import { useRoute } from 'vue-router'
import PageHeader from '@/components/ui/PageHeader.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const route = useRoute()
</script>

<template>
  <div class="page">
    <PageHeader title="Page not found" />
    <EmptyState title="There is no page at this address" :message="`“${route.fullPath}” does not exist.`">
      <RouterLink class="link-button" :to="{ name: 'students' }">Go to Students</RouterLink>
      <RouterLink class="link-button" :to="{ name: 'courses' }">Go to Courses</RouterLink>
      <RouterLink class="link-button" :to="{ name: 'enrollments' }">Go to Enrollments</RouterLink>
    </EmptyState>
  </div>
</template>
