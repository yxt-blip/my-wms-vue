<script setup lang="ts">
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">API 文档</h2>
        <p class="wms-subtitle">前后端对接接口清单，默认路径前缀为 /api/wms。</p>
      </div>
    </div>

    <el-card class="wms-card" shadow="never">
      <el-table :data="store.apiDocs" border>
        <el-table-column prop="method" label="方法" width="90">
          <template #default="{ row }">
            <el-tag :type="row.method === 'GET' ? 'success' : row.method === 'POST' ? 'primary' : row.method === 'PUT' ? 'warning' : 'danger'" effect="dark">
              {{ row.method }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="接口路径" min-width="240" />
        <el-table-column prop="description" label="说明" min-width="260" />
      </el-table>
    </el-card>
  </div>
</template>
