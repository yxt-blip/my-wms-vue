import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  createInboundOrder,
  createOutboundOrder,
  getApiDocumentation,
  getDashboard,
  getDispatchTasks,
  getInboundOrders,
  getInventory,
  getLocations,
  getOutboundOrders,
  getProgressTrends,
  getTraces,
} from '@/services/api'
import type {
  ApiDocItem,
  DashboardTrendPoint,
  DispatchTask,
  InboundOrder,
  InventoryItem,
  OutboundOrder,
  TraceRecord,
  WarehouseLocation,
  WarehouseOverview,
} from '@/types/wms'

export const useWmsStore = defineStore('wms', () => {
  const dashboard = ref<WarehouseOverview | null>(null)
  const inventory = ref<InventoryItem[]>([])
  const inboundOrders = ref<InboundOrder[]>([])
  const outboundOrders = ref<OutboundOrder[]>([])
  const locations = ref<WarehouseLocation[]>([])
  const traces = ref<TraceRecord[]>([])
  const dispatchTasks = ref<DispatchTask[]>([])
  const apiDocs = ref<ApiDocItem[]>(getApiDocumentation())
  const trends = ref<DashboardTrendPoint[]>(getProgressTrends())
  const categories = ref<string[]>([])
  const loading = ref(false)

  const lowInventoryCount = computed(() => inventory.value.filter((item) => item.status === '低库存').length)
  const totalInventory = computed(() => inventory.value.reduce((sum, item) => sum + item.quantity, 0))

  async function loadDashboard() {
    loading.value = true
    try {
      const data = await getDashboard()
      dashboard.value = data
      trends.value = data?.trends ?? trends.value
      categories.value = (data?.categories ?? []).map((c) => c.name)
    } catch (e) {
      console.error('loadDashboard failed', e)
    } finally {
      loading.value = false
    }
  }

  async function loadCategories() {
    try {
      const data = await getDashboard()
      categories.value = (data?.categories ?? []).map((c) => c.name)
    } catch (e) {
      console.error('loadCategories failed', e)
      categories.value = []
    }
  }

  async function loadInventory(params?: { keyword?: string; category?: string }) {
    try {
      inventory.value = await getInventory(params)
    } catch (e) {
      console.error('loadInventory failed', e)
      inventory.value = []
    }
  }

  async function loadInboundOrders() {
    try {
      inboundOrders.value = await getInboundOrders()
    } catch (e) {
      console.error('loadInboundOrders failed', e)
      inboundOrders.value = []
    }
  }

  async function addInboundOrder(payload: Partial<InboundOrder>) {
    const created = await createInboundOrder(payload)
    inboundOrders.value = [created, ...inboundOrders.value]
    return created
  }

  async function loadOutboundOrders() {
    try {
      outboundOrders.value = await getOutboundOrders()
    } catch (e) {
      console.error('loadOutboundOrders failed', e)
      outboundOrders.value = []
    }
  }

  async function addOutboundOrder(payload: Partial<OutboundOrder>) {
    const created = await createOutboundOrder(payload)
    outboundOrders.value = [created, ...outboundOrders.value]
    return created
  }

  async function loadLocations() {
    try {
      locations.value = await getLocations()
    } catch (e) {
      console.error('loadLocations failed', e)
      locations.value = []
    }
  }

  async function loadTraces(batchNo?: string) {
    try {
      traces.value = await getTraces(batchNo)
    } catch (e) {
      console.error('loadTraces failed', e)
      traces.value = []
    }
  }

  async function loadDispatchTasks() {
    try {
      dispatchTasks.value = await getDispatchTasks()
    } catch (e) {
      console.error('loadDispatchTasks failed', e)
      dispatchTasks.value = []
    }
  }

  return {
    dashboard,
    inventory,
    inboundOrders,
    outboundOrders,
    locations,
    traces,
    dispatchTasks,
    apiDocs,
    trends,
    categories,
    loading,
    lowInventoryCount,
    totalInventory,
    loadDashboard,
    loadInventory,
    loadCategories,
    loadInboundOrders,
    addInboundOrder,
    loadOutboundOrders,
    addOutboundOrder,
    loadLocations,
    loadTraces,
    loadDispatchTasks,
  }
})
