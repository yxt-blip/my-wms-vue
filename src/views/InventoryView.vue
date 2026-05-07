<script setup lang="ts">
import { computed, onMounted, ref, watch, unref } from 'vue'
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()
const keyword = ref('')
const category = ref('')

const categories = computed(() => unref(store.categories) ?? [])
const rows = computed(() => unref(store.inventory) ?? [])

async function search() {
  await store.loadInventory({ keyword: keyword.value, category: category.value })
}

function reset() {
  keyword.value = ''
  category.value = ''
  void store.loadInventory()
}

onMounted(() => {
  void store.loadInventory()
  void store.loadCategories()
})

watch([keyword, category], () => {
  void search()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">库存管理</h2>
        <p class="wms-subtitle">支持库存查询、分类筛选、低库存预警与批次定位。</p>
      </div>
      <el-space>
        <el-input v-model="keyword" placeholder="输入 SKU / 品名 / 批次 / 库位" clearable style="width: 320px" />
        <el-select v-model="category" placeholder="全部类别" clearable style="width: 160px">
          <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-space>
    </div>

    <el-card class="wms-card" shadow="never">
      <el-table :data="rows" stripe border>
        <el-table-column prop="sku" label="SKU" width="130" />
        <el-table-column prop="name" label="物料名称" min-width="160" />
        <el-table-column prop="category" label="类别" width="100" />
        <el-table-column prop="warehouse" label="仓库" width="90" />
        <el-table-column prop="location" label="库位" width="120" />
        <el-table-column prop="batchNo" label="批次号" min-width="180" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="safetyStock" label="安全库存" width="110" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '正常' ? 'success' : row.status === '低库存' ? 'warning' : 'danger'" effect="light">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdate" label="更新时间" width="150" />
      </el-table>
    </el-card>

    <div class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header>
          <div>库存概览</div>
        </template>
        <el-statistic title="总库存数量" :value="store.totalInventory" />
      </el-card>
      <el-card class="wms-card" shadow="never">
        <template #header>
          <div>预警信息</div>
        </template>
        <el-statistic title="低库存物料" :value="store.lowInventoryCount" />
      </el-card>
    </div>
  </div>
</template>
