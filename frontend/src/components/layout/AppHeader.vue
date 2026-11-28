<script setup>
const links = [
  { to: { name: 'students' }, label: 'Students' },
  { to: { name: 'courses' }, label: 'Courses' },
  { to: { name: 'enrollments' }, label: 'Enrollments' },
]
</script>

<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <RouterLink :to="{ name: 'students' }" class="brand">
        <img src="/favicon.svg" alt="" width="36" height="36" class="brand__logo" />
        <span class="brand__text">
          <span class="brand__name">Student Management System</span>
          <span class="brand__tagline">CIS 3339 · Homework 1</span>
        </span>
      </RouterLink>

      <nav class="nav" aria-label="Main">
        <ul class="nav__list">
          <li v-for="link in links" :key="link.label">
            <RouterLink :to="link.to" class="nav__link">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}

.app-header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding-block: 0.75rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text);
  text-decoration: none;
  border-radius: var(--radius-sm);
}

.brand:hover {
  color: var(--color-text);
}

.brand__logo {
  flex-shrink: 0;
}

.brand__text {
  display: grid;
  line-height: 1.2;
}

.brand__name {
  font-weight: 800;
  font-size: 1.05rem;
}

.brand__tagline {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.nav__list {
  display: flex;
  gap: 0.25rem;
  margin: 0;
  padding: 0.25rem;
  list-style: none;
  background: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: 999px;
}

.nav__link {
  display: inline-flex;
  align-items: center;
  min-height: 2.5rem;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  font-weight: 600;
  color: var(--color-text-muted);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav__link:hover {
  color: var(--color-text);
  background: var(--color-surface);
}

/* RouterLink adds this class and aria-current="page" to the active link. */
.nav__link.router-link-active {
  background: var(--color-brand);
  color: #fff;
}

@media (max-width: 600px) {
  .nav,
  .nav__list {
    width: 100%;
  }

  .nav__list li {
    flex: 1;
  }

  .nav__link {
    justify-content: center;
    width: 100%;
    padding-inline: 0.5rem;
  }
}
</style>
