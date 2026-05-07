<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Box,
  DataAnalysis,
  Document,
  Operation,
  Postcard,
  Search,
  Shop,
  TrendCharts,
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const menus = [
  { path: '/dashboard', title: '仓储总览', icon: TrendCharts },
  { path: '/inventory', title: '库存管理', icon: Box },
  { path: '/inbound', title: '入库管理', icon: Shop },
  { path: '/outbound', title: '出库管理', icon: Operation },
  { path: '/locations', title: '库位管理', icon: Postcard },
  { path: '/traceability', title: '质量追溯', icon: Search },
  { path: '/dispatch', title: '作业调度', icon: DataAnalysis },
  { path: '/api-docs', title: 'API文档', icon: Document },
]

const activeMenu = computed(() => route.path)

function go(path: string) {
  router.push(path)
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
        <!-- <div class="layout-header__actions">
          <el-tag type="success" effect="light">RESTful API Ready</el-tag>
          <el-tag type="info" effect="light">Mock / API 可切换</el-tag>
        </div> -->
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
}

.layout-main {
  padding: 20px;
}
</style>
