<script setup>
import { nextTick, ref, useId, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useConfirmStore } from '@/stores/confirm'
import BaseButton from './BaseButton.vue'

/**
 * Accessible confirmation dialog built on the native <dialog> element
 * (focus is trapped inside, Esc cancels, focus returns afterwards).
 * Opened through the confirm store: `await confirm.ask({...})`.
 */
const confirmStore = useConfirmStore()
const { request } = storeToRefs(confirmStore)

const dialog = ref(null)
const cancelButton = ref(null)
const titleId = useId()
const messageId = useId()
let returnFocusTo = null

watch(request, async (value) => {
  const el = dialog.value
  if (!el) return
  if (value && !el.open) {
    returnFocusTo = document.activeElement
    el.showModal()
    await nextTick()
    // Safer default for destructive actions: focus "Cancel".
    cancelButton.value?.$el?.focus()
  } else if (!value && el.open) {
    el.close()
  }
})

function onClose() {
  if (request.value) confirmStore.respond(false)
  if (returnFocusTo?.isConnected) returnFocusTo.focus()
  returnFocusTo = null
}

function onBackdropClick(event) {
  if (event.target === dialog.value) confirmStore.respond(false)
}
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="messageId"
    @close="onClose"
    @click="onBackdropClick"
  >
    <div v-if="request" class="dialog__panel">
      <h2 :id="titleId" class="dialog__title">{{ request.title }}</h2>
      <p :id="messageId" class="dialog__message">{{ request.message }}</p>
      <div class="dialog__actions">
        <BaseButton ref="cancelButton" variant="secondary" @click="confirmStore.respond(false)">
          {{ request.cancelLabel }}
        </BaseButton>
        <BaseButton
          :variant="request.tone === 'danger' ? 'danger' : 'primary'"
          @click="confirmStore.respond(true)"
        >
          {{ request.confirmLabel }}
        </BaseButton>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(460px, calc(100vw - 2rem));
  padding: 0;
  border: none;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  color: var(--color-text);
}

.dialog::backdrop {
  background: rgba(16, 24, 40, 0.5);
}

.dialog__panel {
  display: grid;
  gap: 0.75rem;
  padding: 1.5rem;
}

.dialog__title {
  font-size: 1.2rem;
}

.dialog__message {
  color: var(--color-text-muted);
}

.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

@media (max-width: 420px) {
  .dialog__actions > * {
    flex: 1;
  }
}
</style>
