<script setup>
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
})
</script>

<template>
  <div class="empty">
    <svg class="empty__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm4 3h8M8 12h8M8 16h5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
    <p class="empty__title">{{ title }}</p>
    <p v-if="message" class="empty__message">{{ message }}</p>
    <div v-if="$slots.default" class="empty__actions">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty {
  display: grid;
  justify-items: center;
  gap: 0.375rem;
  padding: 2rem 1rem;
  text-align: center;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius);
  background: var(--color-surface-muted);
}

.empty__icon {
  width: 2.25rem;
  height: 2.25rem;
  color: var(--color-text-muted);
  margin-bottom: 0.25rem;
}

.empty__title {
  font-weight: 600;
}

.empty__message {
  max-width: 42ch;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.empty__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
</style>
