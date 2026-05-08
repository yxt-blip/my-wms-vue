<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createOutboundOrder,
  deleteOutboundOrder,
  getOutboundOrderById,
  listOutboundOrders,
  updateOutboundOrder,
} from '@/services/api'
import type { OutboundOrder } from '@/types/wms'

const rows = ref<OutboundOrder[]>([])
const loading = ref(false)
const page = ref(0)
const size = ref(20)
const total = ref(0)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const submitting = ref(false)

const form = reactive<Partial<OutboundOrder>>({
  orderNo: '',
  customer: '',
  type: '销售出库',
  quantity: 0,
  destination: '',
  operator: '',
})

const orderTypes = ['销售出库', '调拨出库', '其他出库'] as const

async function loadData() {
  loading.value = true
  try {
    const result = await listOutboundOrders({ page: page.value, size: size.value, sort: 'created_at,desc' })
    rows.value = result.data
    total.value = result.page?.totalElements ?? result.data.length
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '加载出库单失败')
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
  form.customer = ''
  form.type = '销售出库'
  form.quantity = 0
  form.destination = ''
  form.operator = ''
  dialogVisible.value = true
}

async function openEditDialog(id: number) {
  try {
    const detail = await getOutboundOrderById(id)
    isEdit.value = true
    editingId.value = id
    form.orderNo = detail.orderNo
    form.customer = detail.customer
    form.type = detail.type ?? '销售出库'
    form.quantity = detail.quantity
    form.destination = detail.destination ?? ''
    form.operator = detail.operator
    dialogVisible.value = true
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '获取出库单详情失败')
  }
}

async function submitForm() {
  if (!form.orderNo || !form.customer || !form.type || !form.operator) {
    ElMessage.warning('请填写完整必填项')
    return
  }

  submitting.value = true
  try {
    const payload = {
      orderNo: form.orderNo,
      customer: form.customer,
      type: form.type,
      quantity: form.quantity,
      destination: form.destination,
      operator: form.operator,
    }

    if (isEdit.value && editingId.value !== null) {
      await updateOutboundOrder(editingId.value, payload)
      ElMessage.success('出库单更新成功')
    } else {
      await createOutboundOrder(payload)
      ElMessage.success('出库单创建成功')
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
    await ElMessageBox.confirm('确认删除该出库单吗？该操作不可恢复。', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteOutboundOrder(id)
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
        <h2 class="wms-title">出库管理</h2>
        <p class="wms-subtitle">支持出库单查询、创建、编辑、删除与分页。</p>
      </div>
      <el-button type="success" @click="openCreateDialog">新增出库单</el-button>
    </div>

    <el-card class="wms-card" shadow="never">
      <div class="table-shell">
        <el-table class="orders-table" :data="rows" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="orderNo" label="单号" min-width="180" />
        <el-table-column prop="customer" label="客户" min-width="140" />
        <el-table-column prop="type" label="类型" width="120" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="destination" label="目的地" min-width="160" />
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑出库单' : '新增出库单'" width="560px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="单号" required>
          <el-input v-model="form.orderNo" placeholder="例如 OUT-202605-010" />
        </el-form-item>
        <el-form-item label="客户" required>
          <el-input v-model="form.customer" placeholder="请输入客户" />
        </el-form-item>
        <el-form-item label="出库类型" required>
          <el-select v-model="form.type" style="width: 100%">
            <el-option v-for="item in orderTypes" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="form.quantity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="目的地">
          <el-input v-model="form.destination" placeholder="例如 上海仓库" />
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
