<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Box,
  DataAnalysis,
  Document,
  Operation,
  Postcard,
  Search,
  Shop,
  Timer,
  TrendCharts,
  SwitchButton,
  User,
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const menus = [
  { path: '/dashboard', title: '仓储总览', icon: TrendCharts },
  { path: '/inventory', title: '库存管理', icon: Box },
  { path: '/inbound', title: '入库管理', icon: Shop },
  { path: '/outbound', title: '出库管理', icon: Operation },
  { path: '/locations', title: '库位管理', icon: Postcard },
  { path: '/stagnant-items', title: '呆滞物料', icon: Timer },
  { path: '/dispatch', title: '作业调度', icon: DataAnalysis },
  { path: '/audit-logs', title: '用户行为日志', icon: Document },
  { path: '/api-docs', title: 'API文档', icon: Document },
]

const activeMenu = computed(() => route.path)

function go(path: string) {
  router.push(path)
}

async function handleLogout() {
  try {
    await authStore.logout()
    ElMessage.success('已登出')
    router.push('/login')
  } catch (error) {
    ElMessage.error('登出失败')
  }
}
</script>

<template>
  <el-container class="layout-root">
    <el-aside class="layout-aside" width="240px">
      <div class="brand">
        <div class="brand__logo">WMS</div>
        <div>
          <div class="brand__title">智慧仓储管理系统</div>
          <div class="brand__subtitle">Vue3 + Element Plus + ECharts</div>
        </div>
      </div>

      <el-menu :default-active="activeMenu" class="side-menu" router>
        <el-menu-item v-for="menu in menus" :key="menu.path" :index="menu.path" @click="go(menu.path)">
          <el-icon><component :is="menu.icon" /></el-icon>
          <span>{{ menu.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="layout-header">
        <div>
          <h1 class="layout-header__title">WMS 仓储作业控制台</h1>
          <p class="layout-header__desc">统一管理库存、入出库、库位、追溯与调度任务。</p>
        </div>
        <div class="layout-header__actions">
          <el-dropdown trigger="click" @command="handleLogout">
            <div class="user-info">
              <el-icon><User /></el-icon>
              <span class="username">{{ authStore.user?.fullName || authStore.user?.username || '用户' }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>
                  <el-icon><User /></el-icon>
                  <span>{{ authStore.user?.username }} ({{ authStore.user?.email }})</span>
                </el-dropdown-item>
                <el-divider style="margin: 8px 0" />
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  <span>登出</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout-root {
  min-height: 100%;
}

.layout-aside {
  padding: 18px 14px;
  background: rgba(15, 23, 42, 0.96);
  color: #fff;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 10px 18px;
}

.brand__logo {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-weight: 800;
  background: linear-gradient(135deg, #60a5fa, #22c55e);
  color: #fff;
  box-shadow: 0 10px 24px rgba(34, 197, 94, 0.28);
}

.brand__title {
  font-size: 16px;
  font-weight: 700;
}

.brand__subtitle {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.62);
  margin-top: 4px;
}

.side-menu {
  border-right: none;
  background: transparent;
}

.side-menu :deep(.el-menu-item) {
  margin-bottom: 6px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.side-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, rgba(96, 165, 250, 0.18), rgba(34, 197, 94, 0.16));
  color: #fff;
}

.layout-header {
  height: auto;
  padding: 20px 24px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.layout-header__title {
  margin: 0;
  font-size: 22px;
}

.layout-header__desc {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 13px;
}

.layout-header__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  background: rgba(96, 165, 250, 0.1);
  cursor: pointer;
  transition: all 0.3s;
  color: #333;
}

.user-info:hover {
  background: rgba(96, 165, 250, 0.2);
}

.username {
  font-size: 14px;
  font-weight: 500;
}

.layout-main {
  padding: 20px;
}
</style>
