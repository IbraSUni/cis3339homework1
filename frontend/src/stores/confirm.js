import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Promise-based confirmation dialog shared by every view.
 *
 *   const ok = await confirm.ask({ title: 'Delete student?', message: '...' })
 */
export const useConfirmStore = defineStore('confirm', () => {
  const request = ref(null)
  let resolvePending = null

  function ask(options) {
    resolvePending?.(false)
    request.value = {
      title: 'Are you sure?',
      message: '',
      confirmLabel: 'Confirm',
      cancelLabel: 'Cancel',
      tone: 'danger',
      ...options,
    }
    return new Promise((resolve) => {
      resolvePending = resolve
    })
  }

  function respond(confirmed) {
    const resolve = resolvePending
    resolvePending = null
    request.value = null
    resolve?.(confirmed)
  }

  return { request, ask, respond }
})
