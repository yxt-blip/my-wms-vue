<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listLocations, getLocationById, createLocation, updateLocation, deleteLocation } from '@/services/api'
import type { Location } from '@/types/wms'

const loading = ref(false)
const rows = ref<Location[]>([])

const keyword = ref('')
const zone = ref('')
const sort = ref('createdAt,desc')

const page = ref(0)
const size = ref(20)
const total = ref(0)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const submitting = ref(false)

const form = reactive<Partial<Location>>({
  locationCode: '',
  zone: '',
  capacity: 0,
  used: 0,
  status: 'AVAILABLE',
  lastInventoryAt: undefined,
})

async function loadData() {
  loading.value = true
  try {
    const result = await listLocations({
      keyword: keyword.value || undefined,
      zone: zone.value || undefined,
      page: page.value,
      size: size.value,
      sort: sort.value,
    })
    rows.value = result.data
    total.value = result.page?.totalElements ?? result.data.length
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '加载库位失败')
    rows.value = []
    total.value = 0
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
  zone.value = ''
  sort.value = 'createdAt,desc'
  page.value = 0
  size.value = 20
  void loadData()
}

function openCreateDialog() {
  isEdit.value = false
  editingId.value = null
  form.locationCode = ''
  form.zone = ''
  form.capacity = 0
  form.used = 0
  form.status = 'AVAILABLE'
  form.lastInventoryAt = undefined
  dialogVisible.value = true
}

async function openEditDialog(id: number) {
  try {
    const detail = await getLocationById(id)
    isEdit.value = true
    editingId.value = id
    form.locationCode = detail.locationCode
    form.zone = detail.zone
    form.capacity = detail.capacity
    form.used = detail.used
    form.status = detail.status
    form.lastInventoryAt = detail.lastInventoryAt
    dialogVisible.value = true
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '获取库位详情失败')
  }
}

async function submitForm() {
  if (!form.locationCode || !form.zone || form.capacity == null) {
    ElMessage.warning('请填写完整必填项')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && editingId.value !== null) {
      await updateLocation(editingId.value, {
        locationCode: form.locationCode,
        zone: form.zone,
        capacity: form.capacity,
        used: form.used ?? 0,
        status: form.status,
        lastInventoryAt: form.lastInventoryAt,
      })
      ElMessage.success('库位更新成功')
    } else {
      await createLocation({
        locationCode: form.locationCode,
        zone: form.zone,
        capacity: form.capacity,
        used: form.used ?? 0,
        status: form.status,
        lastInventoryAt: form.lastInventoryAt,
      })
      ElMessage.success('库位创建成功')
    }
    dialogVisible.value = false
    void loadData()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

async function removeItem(id: number) {
  try {
    await ElMessageBox.confirm('确认删除该库位记录吗？该操作不可恢复。', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteLocation(id)
    ElMessage.success('删除成功')
    if (rows.value.length === 1 && page.value > 0) {
      page.value -= 1
    }
    void loadData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error?.response?.data?.message || error?.message || '删除失败')
    }
  }
}

function onPageChange(nextPage: number) {
  page.value = nextPage - 1
  void loadData()
}

function onSizeChange(nextSize: number) {
  size.value = nextSize
  page.value = 0
  void loadData()
}

onMounted(() => {
  void loadData()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">库位管理</h2>
        <p class="wms-subtitle">管理仓库货位，支持分页与增删改查。</p>
      </div>
      <el-space wrap>
        <el-input v-model="keyword" placeholder="输入库位编码" clearable style="width: 220px" />
        <el-input v-model="zone" placeholder="输入库区" clearable style="width: 140px" />
        <el-select v-model="sort" style="width: 160px">
          <el-option label="创建时间降序" value="createdAt,desc" />
          <el-option label="创建时间升序" value="createdAt,asc" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="success" @click="openCreateDialog">新增库位</el-button>
      </el-space>
    </div>

    <el-card class="wms-card" shadow="never">
      <div class="table-shell">
        <el-table class="locations-table" :data="rows" stripe border v-loading="loading">
          <el-table-column prop="id" label="ID" width="90" />
          <el-table-column prop="locationCode" label="库位编码" min-width="160" />
          <el-table-column prop="zone" label="库区" width="120" />
          <el-table-column prop="capacity" label="容量" width="100" />
          <el-table-column prop="used" label="已用" width="100" />
          <el-table-column label="利用率" width="140">
            <template #default="{ row }">
              <el-progress :percentage="row.capacity ? Math.round((row.used / row.capacity) * 100) : 0" />
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="row.status === 'AVAILABLE' ? 'success' : row.status === 'RESERVED' ? 'warning' : 'danger'" effect="light">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lastInventoryAt" label="最近盘点" width="180" />
          <el-table-column prop="createdAt" label="创建时间" width="180" />
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-space>
                <el-button link type="primary" @click="openEditDialog(row.id)">编辑</el-button>
                <el-button link type="danger" @click="removeItem(row.id)">删除</el-button>
              </el-space>
            </template>
          </el-table-column>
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑库位' : '新增库位'" width="520px" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="库位编码" required>
          <el-input v-model="form.locationCode" placeholder="例如 A-01-01" />
        </el-form-item>
        <el-form-item label="库区" required>
          <el-input v-model="form.zone" placeholder="例如 A" />
        </el-form-item>
        <el-form-item label="容量" required>
          <el-input-number v-model="form.capacity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="已用">
          <el-input-number v-model="form.used" :min="0" :max="form.capacity ?? undefined" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="可用" value="AVAILABLE" />
            <el-option label="占用" value="OCCUPIED" />
            <el-option label="预留" value="RESERVED" />
            <el-option label="不可用" value="UNAVAILABLE" />
          </el-select>
        </el-form-item>
        <el-form-item label="最近盘点">
          <el-date-picker v-model="form.lastInventoryAt" type="datetime" placeholder="选择时间" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.table-shell {
  width: 100%;
  overflow-x: auto;
}

.locations-table {
  min-width: 1100px;
}

.wms-pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .wms-pagination {
    justify-content: flex-start;
  }
}
</style>
