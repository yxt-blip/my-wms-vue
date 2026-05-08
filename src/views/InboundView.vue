<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createInboundOrder,
  deleteInboundOrder,
  getInboundOrderById,
  listInboundOrders,
  updateInboundOrder,
} from '@/services/api'
import type { InboundOrder } from '@/types/wms'

const rows = ref<InboundOrder[]>([])
const loading = ref(false)
const page = ref(0)
const size = ref(20)
const total = ref(0)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const submitting = ref(false)

const form = reactive<Partial<InboundOrder>>({
  orderNo: '',
  supplier: '',
  type: '采购入库',
  quantity: 0,
  eta: '',
  operator: '',
})

const orderTypes = ['采购入库', '退货入库', '调拨入库'] as const

async function loadData() {
  loading.value = true
  try {
    const result = await listInboundOrders({ page: page.value, size: size.value, sort: 'created_at,desc' })
    rows.value = result.data
    total.value = result.page?.totalElements ?? result.data.length
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '加载入库单失败')
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function openCreateDialog() {
  isEdit.value = false
  editingId.value = null
  form.orderNo = ''
  form.supplier = ''
  form.type = '采购入库'
  form.quantity = 0
  form.eta = ''
  form.operator = ''
  dialogVisible.value = true
}

async function openEditDialog(id: number) {
  try {
    const detail = await getInboundOrderById(id)
    isEdit.value = true
    editingId.value = id
    form.orderNo = detail.orderNo
    form.supplier = detail.supplier
    form.type = detail.type
    form.quantity = detail.quantity
    form.eta = detail.eta
    form.operator = detail.operator
    dialogVisible.value = true
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '获取入库单详情失败')
  }
}

async function submitForm() {
  if (!form.orderNo || !form.supplier || !form.type || !form.operator) {
    ElMessage.warning('请填写完整必填项')
    return
  }

  submitting.value = true
  try {
    const payload = {
      orderNo: form.orderNo,
      supplier: form.supplier,
      type: form.type,
      quantity: form.quantity,
      eta: form.eta,
      operator: form.operator,
    }

    if (isEdit.value && editingId.value !== null) {
      await updateInboundOrder(editingId.value, payload)
      ElMessage.success('入库单更新成功')
    } else {
      await createInboundOrder(payload)
      ElMessage.success('入库单创建成功')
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
    await ElMessageBox.confirm('确认删除该入库单吗？该操作不可恢复。', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteInboundOrder(id)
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
        <h2 class="wms-title">入库管理</h2>
        <p class="wms-subtitle">支持入库单查询、创建、编辑、删除与分页。</p>
      </div>
      <el-button type="success" @click="openCreateDialog">新增入库单</el-button>
    </div>

    <el-card class="wms-card" shadow="never">
      <div class="table-shell">
        <el-table class="orders-table" :data="rows" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="orderNo" label="单号" min-width="180" />
        <el-table-column prop="supplier" label="供应商" min-width="160" />
        <el-table-column prop="type" label="类型" width="120" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="eta" label="预计到达" width="180" />
        <el-table-column prop="operator" label="操作员" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已完成' ? 'success' : row.status === '执行中' ? 'warning' : 'info'" effect="light">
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑入库单' : '新增入库单'" width="560px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="单号" required>
          <el-input v-model="form.orderNo" placeholder="例如 IN-202605-010" />
        </el-form-item>
        <el-form-item label="供应商" required>
          <el-input v-model="form.supplier" placeholder="请输入供应商" />
        </el-form-item>
        <el-form-item label="入库类型" required>
          <el-select v-model="form.type" style="width: 100%">
            <el-option v-for="item in orderTypes" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="form.quantity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="预计到达">
          <el-date-picker
            v-model="form.eta"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="选择预计到达时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="操作员" required>
          <el-input v-model="form.operator" placeholder="请输入操作员" />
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

.orders-table {
  min-width: 1120px;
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
