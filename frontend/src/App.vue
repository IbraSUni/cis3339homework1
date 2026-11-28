<script setup>
import { nextTick, onUnmounted, ref } from 'vue'
import { START_LOCATION, useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import ToastStack from '@/components/ui/ToastStack.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'

const router = useRouter()
const main = ref(null)

// After client-side navigation, move focus to the page content so keyboard and
// screen reader users start at the new page instead of the old link.
const removeHook = router.afterEach((to, from, failure) => {
  if (failure || from === START_LOCATION) return
  nextTick(() => main.value?.focus({ preventScroll: true }))
})
onUnmounted(removeHook)
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <AppHeader />
  <main id="main-content" ref="main" class="main" tabindex="-1">
    <div class="container">
      <RouterView />
    </div>
  </main>
  <AppFooter />
  <ToastStack />
  <ConfirmDialog />
</template>

<style scoped>
.main {
  flex: 1;
  padding-block: clamp(1.25rem, 3vw, 2.25rem) 3rem;
}

.main:focus {
  outline: none;
}
</style>
