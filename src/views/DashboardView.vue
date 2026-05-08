<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, unref } from 'vue'
import * as echarts from 'echarts'
import { useWmsStore } from '@/stores/wms'
import StatCard from '@/components/StatCard.vue'

const store = useWmsStore()
const trendRef = ref<HTMLElement | null>(null)
const categoryRef = ref<HTMLElement | null>(null)
const progressRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null
let progressChart: echarts.ECharts | null = null

const overview = computed(() => unref(store.dashboard))

function renderTrend() {
  if (!trendRef.value || !overview.value || !overview.value.trends) return
  trendChart ??= echarts.init(trendRef.value)
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库', '出库', '库存'], top: 8, left: 'center', itemGap: 18 },
    grid: { left: 30, right: 20, top: 78, bottom: 38, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: overview.value.trends.map((item) => item.date),
      axisLabel: { margin: 18 },
    },
    yAxis: { type: 'value' },
    series: [
      { name: '入库', type: 'line', smooth: true, data: overview.value.trends.map((item) => item.inbound), areaStyle: {} },
      { name: '出库', type: 'line', smooth: true, data: overview.value.trends.map((item) => item.outbound), areaStyle: {} },
      { name: '库存', type: 'line', smooth: true, data: overview.value.trends.map((item) => item.inventory) },
    ],
  })
}

function renderCategory() {
  if (!categoryRef.value || !overview.value || !overview.value.categories) return
  categoryChart ??= echarts.init(categoryRef.value)
  categoryChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        name: '库存结构',
        type: 'pie',
        radius: ['42%', '70%'],
        data: overview.value.categories,
      },
    ],
  })
}

function renderProgress() {
  if (!progressRef.value || !overview.value || !overview.value.progress) return
  progressChart ??= echarts.init(progressRef.value)
  progressChart.setOption({
    tooltip: { trigger: 'item' },
    grid: { left: 24, right: 16, top: 20, bottom: 20, containLabel: true },
    xAxis: { type: 'value', max: 100 },
    yAxis: {
      type: 'category',
      data: overview.value.progress.map((item) => item.name),
    },
    series: [
      {
        type: 'bar',
        data: overview.value.progress.map((item) => item.value),
        barWidth: 18,
        itemStyle: { borderRadius: [0, 8, 8, 0] },
      },
    ],
  })
}

function resizeCharts() {
  trendChart?.resize()
  categoryChart?.resize()
  progressChart?.resize()
}

onMounted(async () => {
  await Promise.all([store.loadDashboard(), store.loadInventory(), store.loadLocations(), store.loadDispatchTasks()])
  renderTrend()
  renderCategory()
  renderProgress()
  window.addEventListener('resize', resizeCharts)
})

watch(overview, () => {
  renderTrend()
  renderCategory()
  renderProgress()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts)
  trendChart?.dispose()
  categoryChart?.dispose()
  progressChart?.dispose()
})
</script>

<template>
  <div v-if="overview" class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">仓储总览</h2>
        <p class="wms-subtitle">实时查看库存、入出库、库位利用率和关键预警指标。</p>
      </div>
      <el-alert
        :title="`当前预警 ${overview.alertCount} 条，重点关注低库存与超期任务。`"
        type="warning"
        show-icon
        :closable="false"
      />
    </div>

    <div class="wms-grid wms-grid--4">
      <StatCard v-for="card in overview.kpis" :key="card.label" :item="card" />
    </div>

    <div class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header>
          <div>入库 / 出库 / 库存趋势</div>
        </template>
        <div ref="trendRef" style="height: 320px" />
      </el-card>

      <el-card class="wms-card" shadow="never">
        <template #header>
          <div>库存类别分布</div>
        </template>
        <div ref="categoryRef" style="height: 320px" />
      </el-card>
    </div>

    <div class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header>
          <div>关键作业进度</div>
        </template>
        <div ref="progressRef" style="height: 300px" />
      </el-card>

      <el-card class="wms-card" shadow="never">
        <template #header>
          <div>系统说明</div>
        </template>
        <el-descriptions :column="1" border>
          <!-- <el-descriptions-item label="API模式">RESTful 接口封装，支持 Mock 与真实后端切换</el-descriptions-item> -->
          <el-descriptions-item label="核心模块">库存、入库、出库、库位、追溯、调度</el-descriptions-item>
          <el-descriptions-item label="图表能力">ECharts 实现趋势、占比、进度三类大屏图表</el-descriptions-item>
          <el-descriptions-item label="状态管理">Pinia 统一管理仓储业务状态</el-descriptions-item>
        </el-descriptions>
      </el-card>
    </div>
  </div>
</template>
