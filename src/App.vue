<script setup lang="ts">
import { onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import MainLayout from '@/layouts/MainLayout.vue'

const router = useRouter()
const authStore = useAuthStore()

onBeforeMount(() => {
  // Check if user is logged in on app load
  if (!authStore.isAuthenticated && router.currentRoute.value.path !== '/login') {
    router.push('/login')
  }
})
</script>

<template>
  <MainLayout v-if="authStore.isAuthenticated" />
  <router-view v-else />
</template>

<style scoped></style>
