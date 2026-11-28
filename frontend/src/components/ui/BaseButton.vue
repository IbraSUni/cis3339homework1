<script setup>
defineProps({
  /** 'primary' | 'secondary' | 'danger' | 'danger-outline' | 'ghost' */
  variant: { type: String, default: 'primary' },
  /** 'md' | 'sm' */
  size: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
})
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span v-if="loading" class="spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.5rem 1.1rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.btn:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.btn--sm {
  min-height: 2.25rem;
  padding: 0.3rem 0.8rem;
  font-size: 0.875rem;
}

.btn--block {
  width: 100%;
}

.btn--primary {
  background: var(--color-brand);
  color: #fff;
}

.btn--primary:not(:disabled):hover {
  background: var(--color-brand-hover);
}

.btn--secondary {
  background: var(--color-surface);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.btn--secondary:not(:disabled):hover {
  background: var(--color-surface-muted);
  border-color: var(--color-text-muted);
}

.btn--danger {
  background: var(--color-danger);
  color: #fff;
}

.btn--danger:not(:disabled):hover {
  background: var(--color-danger-hover);
}

.btn--danger-outline {
  background: var(--color-surface);
  border-color: #f1b5b0;
  color: var(--color-danger);
}

.btn--danger-outline:not(:disabled):hover {
  background: var(--color-danger-soft);
  border-color: var(--color-danger);
}

.btn--ghost {
  background: transparent;
  color: var(--color-text-muted);
}

.btn--ghost:not(:disabled):hover {
  background: var(--color-surface-muted);
  color: var(--color-text);
}
</style>
