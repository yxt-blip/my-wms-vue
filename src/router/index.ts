import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', component: () => import('@/views/DashboardView.vue') },
    { path: '/inventory', component: () => import('@/views/InventoryView.vue') },
    { path: '/inbound', component: () => import('@/views/InboundView.vue') },
    { path: '/outbound', component: () => import('@/views/OutboundView.vue') },
    { path: '/locations', component: () => import('@/views/LocationsView.vue') },
    { path: '/traceability', component: () => import('@/views/TraceabilityView.vue') },
    { path: '/dispatch', component: () => import('@/views/DispatchView.vue') },
    { path: '/api-docs', component: () => import('@/views/ApiDocsView.vue') },
  ],
})

export default router
