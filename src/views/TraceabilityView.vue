<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()
const batchNo = ref('')

async function search() {
  await store.loadTraces(batchNo.value)
}

function reset() {
  batchNo.value = ''
  void store.loadTraces()
}

onMounted(() => {
  void store.loadTraces()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">质量追溯</h2>
        <p class="wms-subtitle">按批次查询来源、流转路径与检验结果。</p>
      </div>
      <el-space>
        <el-input v-model="batchNo" placeholder="请输入批次号" clearable style="width: 300px" />
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-space>
    </div>

    <div v-for="trace in store.traces" :key="trace.id" class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header>{{ trace.batchNo }}</template>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="产品名称">{{ trace.productName }}</el-descriptions-item>
          <el-descriptions-item label="来源">{{ trace.source }}</el-descriptions-item>
          <el-descriptions-item label="去向">{{ trace.destination }}</el-descriptions-item>
          <el-descriptions-item label="检验结果">
            <el-tag :type="trace.inspectionResult === '合格' ? 'success' : trace.inspectionResult === '复检' ? 'warning' : 'danger'">
              {{ trace.inspectionResult }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card class="wms-card" shadow="never">
        <template #header>追溯时间轴</template>
        <el-timeline>
          <el-timeline-item v-for="item in trace.timeline" :key="item.time" :timestamp="item.time">
            <strong>{{ item.title }}</strong>
            <div>{{ item.content }}</div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>
  </div>
</template>
