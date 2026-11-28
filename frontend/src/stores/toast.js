import { defineStore } from 'pinia'
import { ref } from 'vue'

const MAX_TOASTS = 4

/** App-wide success / error / info notifications shown by <ToastStack>. */
export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  const timers = new Map()
  let nextId = 1

  function dismiss(id) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function show(message, { type = 'info', timeout = 5000 } = {}) {
    const id = nextId++
    toasts.value = [...toasts.value, { id, type, message }]
    while (toasts.value.length > MAX_TOASTS) dismiss(toasts.value[0].id)
    if (timeout > 0) timers.set(id, setTimeout(() => dismiss(id), timeout))
    return id
  }

  const success = (message, options) => show(message, { ...options, type: 'success' })
  const error = (message, options) => show(message, { timeout: 8000, ...options, type: 'error' })
  const info = (message, options) => show(message, { ...options, type: 'info' })

  return { toasts, show, success, error, info, dismiss }
})
