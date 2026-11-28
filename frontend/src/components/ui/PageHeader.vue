<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <header class="page-header">
    <h1 class="page-header__title">{{ title }}</h1>
    <p v-if="description" class="page-header__description">{{ description }}</p>
  </header>
</template>

<style scoped>
.page-header {
  display: grid;
  gap: 0.375rem;
}

.page-header__title {
  font-size: clamp(1.6rem, 1.2rem + 1.5vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.01em;
}

.page-header__description {
  color: var(--color-text-muted);
  font-size: 1.0625rem;
}
</style>
