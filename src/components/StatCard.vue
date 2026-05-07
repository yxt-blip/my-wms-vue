<script setup lang="ts">
import type { KpiCard } from '@/types/wms'

defineProps<{
  item: KpiCard
}>()
</script>

<template>
  <el-card class="wms-card stat-card" shadow="never">
    <div class="stat-card__label">{{ item.label }}</div>
    <div class="stat-card__value">
      <span>{{ item.value }}</span>
      <small v-if="item.unit">{{ item.unit }}</small>
    </div>
    <el-tag effect="light" :style="{ backgroundColor: `${item.color}18`, color: item.color, borderColor: `${item.color}30` }">
      {{ item.trend }}
    </el-tag>
  </el-card>
</template>

<style scoped>
.stat-card {
  min-height: 128px;
}

.stat-card__label {
  color: #64748b;
  font-size: 14px;
}

.stat-card__value {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 12px 0 14px;
  font-size: 30px;
  font-weight: 700;
  color: #0f172a;
}

.stat-card__value small {
  font-size: 13px;
  color: #64748b;
}
</style>
