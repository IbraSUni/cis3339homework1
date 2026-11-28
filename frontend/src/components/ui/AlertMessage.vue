<script setup>
defineProps({
  /** 'error' | 'info' | 'success' */
  type: { type: String, default: 'error' },
  title: { type: String, default: '' },
  message: { type: String, required: true },
})
</script>

<template>
  <div class="alert" :class="`alert--${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <div class="alert__text">
      <p v-if="title" class="alert__title">{{ title }}</p>
      <p>{{ message }}</p>
    </div>
    <div v-if="$slots.default" class="alert__actions">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.alert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 0.875rem 1rem;
  border: 1px solid;
  border-left-width: 4px;
  border-radius: var(--radius);
  font-size: 0.9375rem;
}

.alert__title {
  font-weight: 700;
}

.alert--error {
  background: var(--color-danger-soft);
  border-color: #f4c7c3;
  border-left-color: var(--color-danger);
  color: #7a271a;
}

.alert--info {
  background: var(--color-info-soft);
  border-color: #c7d7fe;
  border-left-color: var(--color-info);
  color: #1d2939;
}

.alert--success {
  background: var(--color-success-soft);
  border-color: #abefc6;
  border-left-color: var(--color-success);
  color: #054f31;
}

.alert__actions {
  display: flex;
  gap: 0.5rem;
}
</style>
