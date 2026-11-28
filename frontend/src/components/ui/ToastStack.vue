<script setup>
import { storeToRefs } from 'pinia'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()
const { toasts } = storeToRefs(toastStore)

const ICONS = { success: '✓', error: '!', info: 'i' }
</script>

<template>
  <!-- The live region always exists so screen readers announce new messages. -->
  <div class="toasts" aria-live="polite" aria-relevant="additions">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.type}`"
        :role="toast.type === 'error' ? 'alert' : 'status'"
      >
        <span class="toast__icon" aria-hidden="true">{{ ICONS[toast.type] }}</span>
        <p class="toast__message">{{ toast.message }}</p>
        <button type="button" class="toast__close" @click="toastStore.dismiss(toast.id)">
          <span aria-hidden="true">×</span>
          <span class="sr-only">Dismiss notification</span>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  z-index: 50;
  right: 1rem;
  bottom: 1rem;
  display: grid;
  gap: 0.625rem;
  width: min(420px, calc(100vw - 2rem));
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.875rem 0.875rem 0.875rem 1rem;
  border-radius: var(--radius);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-left: 4px solid var(--color-info);
  box-shadow: var(--shadow-lg);
  pointer-events: auto;
}

.toast--success {
  border-left-color: var(--color-success);
}

.toast--error {
  border-left-color: var(--color-danger);
}

.toast__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #fff;
  background: var(--color-info);
}

.toast--success .toast__icon {
  background: var(--color-success);
}

.toast--error .toast__icon {
  background: var(--color-danger);
}

.toast__message {
  flex: 1;
  font-size: 0.9375rem;
  padding-top: 0.1rem;
}

.toast__close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 1.75rem;
  height: 1.75rem;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-muted);
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

.toast__close:hover {
  background: var(--color-surface-muted);
  color: var(--color-text);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 480px) {
  .toasts {
    left: 1rem;
    right: 1rem;
    width: auto;
  }
}
</style>
