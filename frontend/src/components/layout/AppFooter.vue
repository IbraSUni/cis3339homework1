<template>
  <footer class="app-footer">
    <div class="container app-footer__inner">
      <p>CIS 3339 Homework 1 · Student Management System</p>
      <p>Vue 3 · Vue Router · Pinia · Express · MongoDB</p>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  margin-top: auto;
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.app-footer__inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  padding-block: 1.25rem;
}
</style>
