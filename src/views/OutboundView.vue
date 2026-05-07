<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()
const form = reactive<{ customer: string; priority: '高' | '中' | '低'; quantity: number; shippingAt: string; operator: string }>({
  customer: '',
  priority: '中',
  quantity: 0,
  shippingAt: '',
  operator: '',
})

const priorities = ['高', '中', '低'] as const

async function submit() {
  await store.addOutboundOrder({ ...form })
  form.customer = ''
  form.priority = '中'
  form.quantity = 0
  form.shippingAt = ''
  form.operator = ''
}

onMounted(() => {
  void store.loadOutboundOrders()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">出库管理</h2>
        <p class="wms-subtitle">销售出库、调拨出库与波次发运管理。</p>
      </div>
    </div>

    <div class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header>新增出库单</template>
        <el-form :model="form" label-width="90px">
          <el-form-item label="客户">
            <el-input v-model="form.customer" placeholder="请输入客户名称" />
          </el-form-item>
          <el-form-item label="优先级">
            <el-select v-model="form.priority" style="width: 100%">
              <el-option v-for="item in priorities" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="数量">
            <el-input-number v-model="form.quantity" :min="0" style="width: 100%" />
          </el-form-item>
          <el-form-item label="发运时间">
            <el-input v-model="form.shippingAt" placeholder="2026-05-06 17:30" />
          </el-form-item>
          <el-form-item label="操作员">
            <el-input v-model="form.operator" placeholder="请输入操作员" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submit">创建出库单</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card class="wms-card" shadow="never">
        <template #header>出库单列表</template>
        <el-table :data="store.outboundOrders" border>
          <el-table-column prop="orderNo" label="单号" min-width="160" />
          <el-table-column prop="customer" label="客户" min-width="140" />
          <el-table-column prop="priority" label="优先级" width="90" />
          <el-table-column prop="quantity" label="数量" width="90" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === '已完成' ? 'success' : row.status === '执行中' ? 'warning' : 'info'" effect="light">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>
