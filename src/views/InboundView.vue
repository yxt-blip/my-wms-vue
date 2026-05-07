<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { useWmsStore } from '@/stores/wms'

const store = useWmsStore()
const form = reactive<{ supplier: string; type: '采购入库' | '退货入库' | '调拨入库'; quantity: number; eta: string; operator: string }>({
  supplier: '',
  type: '采购入库',
  quantity: 0,
  eta: '',
  operator: '',
})

const orderTypes = ['采购入库', '退货入库', '调拨入库'] as const

async function submit() {
  await store.addInboundOrder({ ...form })
  form.supplier = ''
  form.type = '采购入库'
  form.quantity = 0
  form.eta = ''
  form.operator = ''
}

onMounted(() => {
  void store.loadInboundOrders()
})
</script>

<template>
  <div class="wms-page">
    <div class="wms-page__header">
      <div>
        <h2 class="wms-title">入库管理</h2>
        <p class="wms-subtitle">采购入库、退货入库与调拨入库统一处理。</p>
      </div>
    </div>

    <div class="wms-grid wms-grid--2">
      <el-card class="wms-card" shadow="never">
        <template #header>新增入库单</template>
        <el-form :model="form" label-width="90px">
          <el-form-item label="供应商">
            <el-input v-model="form.supplier" placeholder="请输入供应商名称" />
          </el-form-item>
          <el-form-item label="入库类型">
            <el-select v-model="form.type" style="width: 100%">
              <el-option v-for="item in orderTypes" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="数量">
            <el-input-number v-model="form.quantity" :min="0" style="width: 100%" />
          </el-form-item>
          <el-form-item label="预计到达">
            <el-input v-model="form.eta" placeholder="2026-05-06 16:00" />
          </el-form-item>
          <el-form-item label="操作员">
            <el-input v-model="form.operator" placeholder="请输入操作员" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submit">创建入库单</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card class="wms-card" shadow="never">
        <template #header>入库单列表</template>
        <el-table :data="store.inboundOrders" border>
          <el-table-column prop="orderNo" label="单号" min-width="160" />
          <el-table-column prop="supplier" label="供应商" min-width="140" />
          <el-table-column prop="type" label="类型" width="100" />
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
