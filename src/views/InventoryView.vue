<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createInventory,
  deleteInventory,
  getInventoryById,
  listInventory,
  updateInventory,
} from '@/services/api'
import type { InventoryItem } from '@/types/wms'

const loading = ref(false)
const rows = ref<InventoryItem[]>([])

const keyword = ref('')
const category = ref('')
const sort = ref('created_at,desc')

const page = ref(0)
const size = ref(20)
const total = ref(0)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const submitting = ref(false)

const form = reactive<Partial<InventoryItem>>({
  name: '',
  sku: '',
  category: '',
  quantity: 0,
  locationId: undefined,
  batchNo: '',
})

const categories = computed(() => {
  const set = new Set<string>()
  rows.value.forEach((item) => {
    if (item.category) set.add(item.category)
  })
  return Array.from(set)
})

const totalInventory = computed(() => rows.value.reduce((sum, item) => sum + (item.quantity ?? 0), 0))
const lowInventoryCount = computed(() => rows.value.filter((item) => item.status === '低库存').length)

async function loadData() {
  loading.value = true
  try {
    const result = await listInventory({
      keyword: keyword.value || undefined,
      category: category.value || undefined,
      page: page.value,
      size: size.value,
      sort: sort.value,
    })
    rows.value = result.data
    total.value = result.page?.totalElements ?? result.data.length
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '加载库存失败')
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
  category.value = ''
  sort.value = 'created_at,desc'
  page.value = 0
  size.value = 20
  void loadData()
}

function openCreateDialog() {
  isEdit.value = false
  editingId.value = null
  form.name = ''
  form.sku = ''
  form.category = ''
  form.quantity = 0
  form.locationId = undefined
  form.batchNo = ''
  dialogVisible.value = true
}

async function openEditDialog(id: number) {
  try {
    const detail = await getInventoryById(id)
    isEdit.value = true
    editingId.value = id
    form.name = detail.name
    form.sku = detail.sku
    form.category = detail.category
    form.quantity = detail.quantity
    form.locationId = detail.locationId
    form.batchNo = detail.batchNo
    dialogVisible.value = true
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '获取库存详情失败')
  }
}

async function submitForm() {
  if (!form.name || !form.sku || !form.category || !form.batchNo) {
    ElMessage.warning('请填写完整必填项')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && editingId.value !== null) {
      await updateInventory(editingId.value, {
        name: form.name,
        sku: form.sku,
        category: form.category,
        quantity: form.quantity,
        locationId: form.locationId,
        batchNo: form.batchNo,
      })
      ElMessage.success('库存更新成功')
    } else {
      await createInventory({
        name: form.name,
        sku: form.sku,
        category: form.category,
        quantity: form.quantity,
        locationId: form.locationId,
        batchNo: form.batchNo,
      })
      ElMessage.success('库存创建成功')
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
    await ElMessageBox.confirm('确认删除该库存记录吗？该操作不可恢复。', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteInventory(id)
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
        <h2 class="wms-title">库存管理</h2>
        <p class="wms-subtitle">支持库存查询、分页筛选，并提供库存记录的增删改操作。</p>
      </div>
      <el-space wrap>
        <el-input v-model="keyword" placeholder="输入 SKU / 品名 / 批次" clearable style="width: 260px" />
        <el-select v-model="category" placeholder="全部类别" clearable style="width: 160px">
          <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
        </el-select>
        <el-select v-model="sort" style="width: 170px">
          <el-option label="created_at desc" value="created_at,desc" />
          <el-option label="created_at asc" value="created_at,asc" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="success" @click="openCreateDialog">新增库存</el-button>
      </el-space>
    </div>

    <el-card class="wms-card" shadow="never">
      <div class="table-shell">
        <el-table class="inventory-table" :data="rows" stripe border v-loading="loading">
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="sku" label="SKU" width="140" />
        <el-table-column prop="name" label="物料名称" min-width="180" />
        <el-table-column prop="category" label="类别" width="120" />
        <el-table-column prop="quantity" label="数量" width="110" />
        <el-table-column prop="locationId" label="库位ID" width="110" />
        <el-table-column prop="batchNo" label="批次号" min-width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '正常' ? 'success' : row.status === '低库存' ? 'warning' : 'danger'" effect="light">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="170" fixed="right">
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

    <div class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header><div>库存概览</div></template>
        <el-statistic title="当前页库存总数量" :value="totalInventory" />
      </el-card>
      <el-card class="wms-card" shadow="never">
        <template #header><div>预警信息</div></template>
        <el-statistic title="当前页低库存条目" :value="lowInventoryCount" />
      </el-card>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑库存' : '新增库存'" width="520px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="物料名称" required>
          <el-input v-model="form.name" placeholder="请输入物料名称" />
        </el-form-item>
        <el-form-item label="SKU" required>
          <el-input v-model="form.sku" placeholder="请输入 SKU" />
        </el-form-item>
        <el-form-item label="类别" required>
          <el-input v-model="form.category" placeholder="请输入类别" />
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="form.quantity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="库位ID">
          <el-input-number v-model="form.locationId" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="批次号" required>
          <el-input v-model="form.batchNo" placeholder="例如 BATCH-20260501" />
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

.inventory-table {
  min-width: 1180px;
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
