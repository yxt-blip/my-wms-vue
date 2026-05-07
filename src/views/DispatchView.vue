<script setup lang="ts">
import { onMounted } from 'vue'
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()

onMounted(() => {
  void store.loadDispatchTasks()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">作业调度</h2>
        <p class="wms-subtitle">用于上架、拣货、盘点与补货任务的统一分配和跟踪。</p>
      </div>
    </div>

    <el-card class="wms-card" shadow="never">
      <el-table :data="store.dispatchTasks" border>
        <el-table-column prop="taskNo" label="任务号" min-width="130" />
        <el-table-column prop="type" label="任务类型" width="100" />
        <el-table-column prop="assignee" label="负责人" width="100" />
        <el-table-column prop="dueAt" label="截止时间" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已完成' ? 'success' : row.status === '执行中' ? 'warning' : 'info'" effect="light">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进度" min-width="220">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>
