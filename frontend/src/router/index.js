import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/pages/Home.vue') },
      { path: 'about', name: 'about', component: () => import('@/pages/About.vue') },
      { path: 'contact', name: 'contact', component: () => import('@/pages/Contact.vue') },
    ],
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/layouts/GuestLayout.vue'),
    children: [
      { path: '', name: 'login-form', component: () => import('@/pages/Login.vue') },
    ],
    meta: { guest: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/layouts/GuestLayout.vue'),
    children: [
      { path: '', name: 'register-form', component: () => import('@/pages/Register.vue') },
    ],
    meta: { guest: true },
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresRole: 'admin' },
    children: [
      { path: '', name: 'admin-dashboard', component: () => import('@/pages/admin/Dashboard.vue') },
      { path: 'users', name: 'admin-users', component: () => import('@/pages/admin/UserManagement.vue') },
      // ── GraphQL learning pages (inside admin layout) ──────────────
      { path: 'graphql/users',    name: 'graphql-users',    component: () => import('@/pages/graphql/UsersPage.vue') },
      { path: 'graphql/posts',    name: 'graphql-posts',    component: () => import('@/pages/graphql/PostsPage.vue') },
      { path: 'graphql/comments', name: 'graphql-comments', component: () => import('@/pages/graphql/CommentsPage.vue') },
    ],
  },
  {
    // Keep /graphql/* as a redirect to the admin versions
    path: '/graphql/:page(.*)',
    redirect: to => ({ path: `/admin/graphql/${to.params.page}` }),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFound.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // If user data is not loaded yet, try fetching from session
  // This is safe - it won't cause errors even if user is not authenticated
  if (authStore.isAuthenticated === false && authStore.user === null) {
    try {
      await authStore.fetchUser()
    } catch (error) {
      // User is not authenticated - continue normally
      // They'll stay on public pages or be redirected to login if accessing protected routes
    }
  }

  // Redirect authenticated users away from guest pages
  if (to.meta.guest && authStore.isAuthenticated) {
    if (authStore.isAdmin) {
      return next({ name: 'admin-dashboard' })
    }
    return next({ name: 'home' })
  }

  // Protect routes that require authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login' })
  }

  // Protect routes that require a specific role
  if (to.meta.requiresRole && authStore.user) {
    const requiredRole = to.meta.requiresRole
    if (authStore.user.role !== requiredRole) {
      // Non-admin authenticated users go to home
      return next({ name: 'home' })
    }
  }

  next()
})

export default router
