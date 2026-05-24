<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { exportStagnantItems, getStagnantItems, refreshStagnantItems } from '@/services/api'
import type { StagnantItem } from '@/types/wms'

const loading = ref(false)
const refreshing = ref(false)
const exporting = ref(false)
const rows = ref<StagnantItem[]>([])

const keyword = ref('')
const statusFilter = ref('')
const minDays = ref<number | null>(null)
const maxDays = ref<number | null>(null)
const sort = ref('daysIdle,desc')
const refreshDays = ref(180)

const page = ref(0)
const size = ref(20)

const filteredRows = computed(() => {
  const keywordText = keyword.value.trim().toLowerCase()

  const result = rows.value.filter((item) => {
    const keywordMatch =
      !keywordText ||
      [item.sku, String(item.itemId), item.status, item.remark ?? ''].some((field) => field.toLowerCase().includes(keywordText))

    const statusMatch = !statusFilter.value || item.status === statusFilter.value
    const minMatch = minDays.value === null || item.daysIdle >= minDays.value
    const maxMatch = maxDays.value === null || item.daysIdle <= maxDays.value

    return keywordMatch && statusMatch && minMatch && maxMatch
  })

  const sorted = [...result].sort((left, right) => {
    const direction = sort.value.endsWith('asc') ? 1 : -1
    const sortKey = sort.value.split(',')[0]

    if (sortKey === 'daysIdle') {
      return (left.daysIdle - right.daysIdle) * direction
    }

    if (sortKey === 'detectedAt') {
      return ((new Date(left.detectedAt ?? '').getTime() || 0) - (new Date(right.detectedAt ?? '').getTime() || 0)) * direction
    }

    const leftTime = new Date(left.lastActivity ?? '').getTime() || 0
    const rightTime = new Date(right.lastActivity ?? '').getTime() || 0
    return (leftTime - rightTime) * direction
  })

  return sorted
})

const pagedRows = computed(() => filteredRows.value.slice(page.value * size.value, page.value * size.value + size.value))
const total = computed(() => filteredRows.value.length)

const statusOptions = computed(() => Array.from(new Set(rows.value.map((item) => item.status).filter(Boolean))))

const totalCount = computed(() => rows.value.length)
const stagnantCount = computed(() => rows.value.filter((item) => item.daysIdle >= refreshDays.value).length)
const maxIdleDays = computed(() => (rows.value.length ? Math.max(...rows.value.map((item) => item.daysIdle)) : 0))
const latestDetectedAt = computed(() => {
  if (!rows.value.length) return '-'
  return [...rows.value]
    .sort((left, right) => (new Date(right.detectedAt ?? '').getTime() || 0) - (new Date(left.detectedAt ?? '').getTime() || 0))[0]
    ?.detectedAt ?? '-'
})

function buildExportParams() {
  return {
    keyword: keyword.value.trim() || undefined,
    status: statusFilter.value || undefined,
    minDays: minDays.value ?? undefined,
    maxDays: maxDays.value ?? undefined,
    sort: sort.value,
  }
}

function csvCell(value: unknown) {
  const text = String(value ?? '')
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function downloadLocalCsv() {
  const header = ['sku', 'item_id', 'last_in_time', 'last_out_time', 'last_inv_time', 'last_activity', 'days_idle', 'status', 'detected_at', 'updated_at', 'remark']
  const body = filteredRows.value.map((item) => [
    item.sku,
    item.itemId,
    item.lastInTime ?? '',
    item.lastOutTime ?? '',
    item.lastInvTime ?? '',
    item.lastActivity ?? '',
    item.daysIdle,
    item.status,
    item.detectedAt ?? '',
    item.updatedAt ?? '',
    item.remark ?? '',
  ])

  const csv = [header, ...body].map((row) => row.map(csvCell).join(',')).join('\n')
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `stagnant-items-${new Date().toISOString().slice(0, 10)}.csv`)
}

async function loadData() {
  loading.value = true
  try {
    rows.value = await getStagnantItems()
    if (page.value * size.value >= Math.max(filteredRows.value.length, 1)) {
      page.value = 0
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '加载呆滞物料失败')
    rows.value = []
    page.value = 0
  } finally {
    loading.value = false
  }
}

function search() {
  page.value = 0
  void loadData()
}

function reset() {
  keyword.value = ''
  statusFilter.value = ''
  minDays.value = null
  maxDays.value = null
  sort.value = 'daysIdle,desc'
  refreshDays.value = 180
  page.value = 0
  size.value = 20
  void loadData()
}

async function refreshNow() {
  refreshing.value = true
  try {
    await refreshStagnantItems(refreshDays.value || 180)
    ElMessage.success('检测已触发，正在刷新列表')
    await loadData()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '刷新检测失败')
  } finally {
    refreshing.value = false
  }
}

async function exportCsv() {
  exporting.value = true
  try {
    const blob = await exportStagnantItems(buildExportParams())
    if (blob && blob.size > 0) {
      downloadBlob(blob, `stagnant-items-${new Date().toISOString().slice(0, 10)}.csv`)
      ElMessage.success('CSV 已导出')
      return
    }
    downloadLocalCsv()
    ElMessage.success('CSV 已导出')
  } catch (error) {
    downloadLocalCsv()
    ElMessage.warning('后端导出不可用，已改为导出当前筛选结果')
  } finally {
    exporting.value = false
  }
}

function onPageChange(nextPage: number) {
  page.value = nextPage - 1
}

function onSizeChange(nextSize: number) {
  size.value = nextSize
  page.value = 0
}

function formatCellDate(value?: string | null) {
  return value || '-'
}

function statusTagType(status: string) {
  if (/呆滞|超期|异常/.test(status)) return 'danger'
  if (/观察|关注|预警/.test(status)) return 'warning'
  if (/正常|已处理/.test(status)) return 'success'
  return 'info'
}

onMounted(() => {
  void loadData()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">呆滞物料查询</h2>
        <p class="wms-subtitle">按 SKU、状态和呆滞天数筛选连续长时间无活动的物料，并支持手动刷新与 CSV 导出。</p>
      </div>
      <el-space wrap>
        <el-input v-model="keyword" placeholder="SKU / 批次 / 备注" clearable style="width: 220px" />
        <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 140px">
          <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <el-input-number v-model="minDays" :min="0" :max="9999" placeholder="最小天数" controls-position="right" style="width: 150px" />
        <el-input-number v-model="maxDays" :min="0" :max="9999" placeholder="最大天数" controls-position="right" style="width: 150px" />
        <el-select v-model="sort" style="width: 170px">
          <el-option label="呆滞天数降序" value="daysIdle,desc" />
          <el-option label="最后活动时间降序" value="lastActivity,desc" />
          <el-option label="检测时间降序" value="detectedAt,desc" />
        </el-select>
        <el-button type="primary" :loading="loading" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="warning" :loading="refreshing" @click="refreshNow">手动刷新</el-button>
        <el-button type="success" :loading="exporting" @click="exportCsv">导出 CSV</el-button>
      </el-space>
    </div>

    <div class="wms-grid wms-grid--4 stagnant-summary">
      <el-card class="wms-card" shadow="never">
        <el-statistic title="记录总数" :value="totalCount" />
      </el-card>
      <el-card class="wms-card" shadow="never">
        <el-statistic :title="`超过 ${refreshDays} 天`" :value="stagnantCount" />
      </el-card>
      <el-card class="wms-card" shadow="never">
        <el-statistic title="最长呆滞天数" :value="maxIdleDays" />
      </el-card>
      <el-card class="wms-card" shadow="never">
        <el-statistic title="最新检测时间" :value="latestDetectedAt" />
      </el-card>
    </div>

    <el-card class="wms-card" shadow="never">
      <div class="table-shell">
        <el-table :data="pagedRows" stripe border v-loading="loading" empty-text="暂无呆滞物料数据">
          <el-table-column prop="sku" label="SKU" width="160" />
          <el-table-column prop="itemId" label="物料ID" width="110" />
          <el-table-column prop="lastInTime" label="最近入库" min-width="170">
            <template #default="{ row }">{{ formatCellDate(row.lastInTime) }}</template>
          </el-table-column>
          <el-table-column prop="lastOutTime" label="最近出库" min-width="170">
            <template #default="{ row }">{{ formatCellDate(row.lastOutTime) }}</template>
          </el-table-column>
          <el-table-column prop="lastInvTime" label="最近盘点/移动" min-width="170">
            <template #default="{ row }">{{ formatCellDate(row.lastInvTime) }}</template>
          </el-table-column>
          <el-table-column prop="lastActivity" label="最后活动" min-width="170">
            <template #default="{ row }">{{ formatCellDate(row.lastActivity) }}</template>
          </el-table-column>
          <el-table-column prop="daysIdle" label="呆滞天数" width="110" />
          <el-table-column prop="status" label="状态" width="110">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row.status)" effect="light">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="detectedAt" label="检测时间" min-width="170">
            <template #default="{ row }">{{ formatCellDate(row.detectedAt) }}</template>
          </el-table-column>
          <el-table-column prop="updatedAt" label="更新时间" min-width="170">
            <template #default="{ row }">{{ formatCellDate(row.updatedAt) }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="220" show-overflow-tooltip />
        </el-table>
      </div>

      <div class="wms-pagination">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :current-page="page + 1"
          :page-size="size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          @current-change="onPageChange"
          @size-change="onSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.stagnant-summary {
  align-items: stretch;
}
</style>