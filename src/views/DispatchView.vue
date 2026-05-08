<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createDispatchTask, deleteDispatchTask, getDispatchTaskById, listDispatchTasks, updateDispatchTask } from '@/services/api'
import type { DispatchTask } from '@/types/wms'

const loading = ref(false)
const rows = ref<DispatchTask[]>([])

const typeFilter = ref('')
const sort = ref('createdAt,desc')

const page = ref(0)
const size = ref(20)
const total = ref(0)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const submitting = ref(false)

const typeOptions = [
  { label: '拣货', value: 'PICK' },
  { label: '移库', value: 'MOVE' },
  { label: '盘点', value: 'COUNT' },
  { label: '上架', value: 'PUTAWAY' },
  { label: '补货', value: 'REPLENISH' },
]

const statusOptions = [
  { label: '新建', value: 'NEW' },
  { label: '已分配', value: 'ASSIGNED' },
  { label: '执行中', value: 'IN_PROGRESS' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' },
]

const form = reactive<Partial<DispatchTask>>({
  taskNo: '',
  type: 'PICK',
  priority: 5,
  status: 'NEW',
  relatedOrderNo: '',
  locationFrom: '',
  locationTo: '',
  assignedTo: '',
})

const totalTasks = computed(() => rows.value.length)

function getTypeLabel(type?: string) {
  return typeOptions.find((item) => item.value === type)?.label ?? type ?? '-'
}

function getStatusTagType(status?: string) {
  if (status === 'COMPLETED' || status === '已完成') return 'success'
  if (status === 'IN_PROGRESS' || status === '执行中') return 'warning'
  if (status === 'CANCELLED' || status === '已取消') return 'danger'
  if (status === 'ASSIGNED' || status === '待分配') return 'info'
  return 'primary'
}

async function loadData() {
  loading.value = true
  try {
    const result = await listDispatchTasks({
      type: typeFilter.value || undefined,
      page: page.value,
      size: size.value,
      sort: sort.value,
    })
    rows.value = result.data
    total.value = result.page?.totalElements ?? result.data.length
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '加载作业调度失败')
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
  typeFilter.value = ''
  sort.value = 'createdAt,desc'
  page.value = 0
  size.value = 20
  void loadData()
}

function openCreateDialog() {
  isEdit.value = false
  editingId.value = null
  form.taskNo = ''
  form.type = 'PICK'
  form.priority = 5
  form.status = 'NEW'
  form.relatedOrderNo = ''
  form.locationFrom = ''
  form.locationTo = ''
  form.assignedTo = ''
  dialogVisible.value = true
}

async function openEditDialog(id: number) {
  try {
    const detail = await getDispatchTaskById(id)
    isEdit.value = true
    editingId.value = id
    form.taskNo = detail.taskNo
    form.type = detail.type
    form.priority = detail.priority ?? 5
    form.status = detail.status
    form.relatedOrderNo = detail.relatedOrderNo ?? ''
    form.locationFrom = detail.locationFrom ?? ''
    form.locationTo = detail.locationTo ?? ''
    form.assignedTo = detail.assignedTo ?? detail.assignee ?? ''
    dialogVisible.value = true
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || error?.message || '获取任务详情失败')
  }
}

async function submitForm() {
  if (!form.taskNo || !form.type || !form.status) {
    ElMessage.warning('请填写完整必填项')
    return
  }

  submitting.value = true
  try {
    const payload = {
      taskNo: form.taskNo,
      type: form.type,
      priority: form.priority,
      status: form.status,
      relatedOrderNo: form.relatedOrderNo,
      locationFrom: form.locationFrom,
      locationTo: form.locationTo,
      assignedTo: form.assignedTo,
    }

    if (isEdit.value && editingId.value !== null) {
      await updateDispatchTask(editingId.value, payload)
      ElMessage.success('作业任务更新成功')
    } else {
      await createDispatchTask(payload)
      ElMessage.success('作业任务创建成功')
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
    await ElMessageBox.confirm('确认删除该作业任务吗？该操作不可恢复。', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteDispatchTask(id)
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
        <h2 class="wms-title">作业调度</h2>
        <p class="wms-subtitle">支持调度任务查询、分页筛选、创建、编辑与删除。</p>
      </div>
      <el-space wrap>
        <el-select v-model="typeFilter" placeholder="全部类型" clearable style="width: 150px">
          <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="sort" style="width: 170px">
          <el-option label="创建时间降序" value="createdAt,desc" />
          <el-option label="创建时间升序" value="createdAt,asc" />
          <el-option label="优先级降序" value="priority,desc" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="success" @click="openCreateDialog">新增任务</el-button>
      </el-space>
    </div>

    <el-card class="wms-card" shadow="never">
      <div class="table-shell">
        <el-table class="dispatch-table" :data="rows" stripe border v-loading="loading">
          <el-table-column prop="id" label="ID" width="90" />
          <el-table-column prop="taskNo" label="任务号" min-width="150" />
          <el-table-column label="类型" width="110">
            <template #default="{ row }">{{ getTypeLabel(row.type) }}</template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="100" />
          <el-table-column prop="relatedOrderNo" label="关联单号" min-width="160" />
          <el-table-column prop="locationFrom" label="来源库位" min-width="140" />
          <el-table-column prop="locationTo" label="目标库位" min-width="140" />
          <el-table-column prop="assignedTo" label="执行人" width="120" />
          <el-table-column label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" effect="light">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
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

    <el-card class="wms-card" shadow="never">
      <el-statistic title="当前页任务数量" :value="totalTasks" />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑任务' : '新增任务'" width="560px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="任务号" required>
          <el-input v-model="form.taskNo" placeholder="例如 DT-202605-001" />
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-select v-model="form.type" style="width: 100%">
            <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-input-number v-model="form.priority" :min="1" :max="10" style="width: 100%" />
        </el-form-item>
        <el-form-item label="关联单号">
          <el-input v-model="form.relatedOrderNo" placeholder="例如 OUT-202605-010" />
        </el-form-item>
        <el-form-item label="来源库位">
          <el-input v-model="form.locationFrom" placeholder="例如 A-01-01" />
        </el-form-item>
        <el-form-item label="目标库位">
          <el-input v-model="form.locationTo" placeholder="例如 Packing-01" />
        </el-form-item>
        <el-form-item label="执行人">
          <el-input v-model="form.assignedTo" placeholder="例如 picker01" />
        </el-form-item>
        <el-form-item label="状态" required>
          <el-select v-model="form.status" style="width: 100%">
            <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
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

.dispatch-table {
  min-width: 1320px;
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
