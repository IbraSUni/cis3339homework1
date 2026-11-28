import { createRouter, createWebHistory } from 'vue-router'
import StudentsView from '@/views/StudentsView.vue'
import CoursesView from '@/views/CoursesView.vue'
import EnrollmentsView from '@/views/EnrollmentsView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const APP_NAME = 'Student Management System'

const router = createRouter({
  // HTML5 history mode: clean URLs like /courses. Express serves index.html for
  // these paths, so refreshing any page works in the production build.
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'students' } },
    {
      path: '/students',
      name: 'students',
      component: StudentsView,
      meta: { title: 'Students' },
    },
    {
      path: '/courses',
      name: 'courses',
      component: CoursesView,
      meta: { title: 'Courses' },
    },
    {
      path: '/enrollments',
      name: 'enrollments',
      component: EnrollmentsView,
      meta: { title: 'Enrollments' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
      meta: { title: 'Page not found' },
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | ${APP_NAME}` : APP_NAME
})

export default router
