<script setup lang="ts">
import { onMounted } from 'vue'
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()

onMounted(() => {
  void store.loadLocations()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">库位管理</h2>
        <p class="wms-subtitle">可视化查看仓库库区、容量和占用状态。</p>
      </div>
    </div>

    <el-card class="wms-card" shadow="never">
      <el-table :data="store.locations" border>
        <el-table-column prop="code" label="库位编码" min-width="140" />
        <el-table-column prop="warehouse" label="仓库" width="90" />
        <el-table-column prop="zone" label="库区" min-width="120" />
        <el-table-column prop="capacity" label="容量" width="100" />
        <el-table-column prop="occupied" label="已占用" width="100" />
        <el-table-column label="利用率" width="120">
          <template #default="{ row }">
            <el-progress :percentage="Math.round((row.occupied / row.capacity) * 100)" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '空闲' ? 'success' : row.status === '预留' ? 'warning' : 'danger'" effect="light">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>
