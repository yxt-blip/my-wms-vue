<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getAuditLogs } from '@/services/api'
import type { AuditLog } from '@/types/wms'

const loading = ref(false)
const rows = ref<AuditLog[]>([])

const action = ref('')
const username = ref('')
const from = ref('')
const to = ref('')
const sort = ref('created_at,desc')

const page = ref(0)
const size = ref(20)
const total = ref(0)

async function loadLogs() {
  loading.value = true
  try {
    const result = await getAuditLogs({
      action: action.value || undefined,
      username: username.value || undefined,
      from: from.value || undefined,
      to: to.value || undefined,
      page: page.value,
      size: size.value,
      sort: sort.value,
    })

    rows.value = result.data
    total.value = result.page?.totalElements ?? 0
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || '加载日志失败'
    ElMessage.error(message)
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function onSearch() {
  page.value = 0
  void loadLogs()
}

function onReset() {
  action.value = ''
  username.value = ''
  from.value = ''
  to.value = ''
  sort.value = 'created_at,desc'
  page.value = 0
  size.value = 20
  void loadLogs()
}

function onPageChange(nextPage: number) {
  page.value = nextPage - 1
  void loadLogs()
}

function onSizeChange(nextSize: number) {
  size.value = nextSize
  page.value = 0
  void loadLogs()
}

onMounted(() => {
  void loadLogs()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">用户行为日志</h2>
        <p class="wms-subtitle">按操作类型、用户名和时间范围筛选审计日志，支持分页查询。</p>
      </div>
    </div>

    <el-card class="wms-card" shadow="never">
      <el-form label-width="80px" class="audit-filter">
        <div class="audit-filter__row">
          <el-form-item label="操作类型">
            <el-input v-model="action" placeholder="如 OUTBOUND_CREATE" clearable style="width: 220px" />
          </el-form-item>

          <el-form-item label="用户名">
            <el-input v-model="username" placeholder="如 admin" clearable style="width: 180px" />
          </el-form-item>

          <el-form-item label="开始时间">
            <el-date-picker
              v-model="from"
              type="datetime"
              value-format="YYYY-MM-DDTHH:mm:ss"
              placeholder="选择开始时间"
              style="width: 220px"
            />
          </el-form-item>

          <el-form-item label="结束时间">
            <el-date-picker
              v-model="to"
              type="datetime"
              value-format="YYYY-MM-DDTHH:mm:ss"
              placeholder="选择结束时间"
              style="width: 220px"
            />
          </el-form-item>

          <el-form-item label="排序">
            <el-select v-model="sort" style="width: 180px">
              <el-option label="created_at desc" value="created_at,desc" />
              <el-option label="created_at asc" value="created_at,asc" />
            </el-select>
          </el-form-item>
        </div>

        <el-space>
          <el-button type="primary" :loading="loading" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-space>
      </el-form>
    </el-card>

    <el-card class="wms-card" shadow="never">
      <el-table :data="rows" stripe border v-loading="loading">
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="action" label="操作" min-width="170" />
        <el-table-column prop="resourceType" label="资源类型" width="150" />
        <el-table-column prop="resourceId" label="资源ID" width="120" />
        <el-table-column prop="ip" label="IP" width="140" />
        <el-table-column prop="userAgent" label="User-Agent" min-width="260" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="时间" width="190" />
      </el-table>

      <div class="audit-pagination">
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
.audit-filter {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.audit-filter__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.audit-pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .audit-pagination {
    justify-content: flex-start;
  }
}
</style>
