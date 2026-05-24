import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', component: () => import('@/views/LoginView.vue'), meta: { requiresAuth: false } },
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', component: () => import('@/views/DashboardView.vue'), meta: { requiresAuth: true } },
    { path: '/inventory', component: () => import('@/views/InventoryView.vue'), meta: { requiresAuth: true } },
    { path: '/inbound', component: () => import('@/views/InboundView.vue'), meta: { requiresAuth: true } },
    { path: '/outbound', component: () => import('@/views/OutboundView.vue'), meta: { requiresAuth: true } },
    { path: '/locations', component: () => import('@/views/LocationsView.vue'), meta: { requiresAuth: true } },
    { path: '/stagnant-items', component: () => import('@/views/StagnantItemsView.vue'), meta: { requiresAuth: true } },
    { path: '/dispatch', component: () => import('@/views/DispatchView.vue'), meta: { requiresAuth: true } },
    { path: '/audit-logs', component: () => import('@/views/AuditLogsView.vue'), meta: { requiresAuth: true } },
    { path: '/api-docs', component: () => import('@/views/ApiDocsView.vue'), meta: { requiresAuth: true } },
  ],
})

// Navigation guard for authentication
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login if trying to access protected route without authentication
    next('/login')
  } else if (to.path === '/login' && authStore.isAuthenticated) {
    // Redirect to dashboard if already logged in and trying to access login
    next('/dashboard')
  } else {
    next()
  }
})

export default router

