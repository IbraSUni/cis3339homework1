<script setup>
import { useId } from 'vue'

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})

const headingId = useId()
</script>

<template>
  <section class="card" :aria-labelledby="headingId">
    <header class="card__header">
      <div class="card__heading">
        <h2 :id="headingId" class="card__title">
          {{ title }}
          <slot name="badge" />
        </h2>
        <p v-if="description" class="card__description">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="card__actions">
        <slot name="actions" />
      </div>
    </header>
    <div class="card__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  min-width: 0;
}

.card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 1.25rem 1.5rem 0;
}

.card__heading {
  min-width: 0;
}

.card__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.2rem;
  font-weight: 700;
}

.card__description {
  margin-top: 0.25rem;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.card__body {
  padding: 1.25rem 1.5rem 1.5rem;
}

@media (max-width: 480px) {
  .card__header {
    padding: 1rem 1rem 0;
  }

  .card__body {
    padding: 1rem;
  }
}
</style>
