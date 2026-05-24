import axios from 'axios'

import {
  apiDocs,
  dashboardMock,
  dispatchMock,
  inboundMock,
  inventoryMock,
  locationsMock,
  outboundMock,
  stagnantItemsMock,
  traceMock,
} from './mockData'
import type {
  ApiDocItem,
  AuditLog,
  AuditLogQuery,
  AuthResponse,
  DashboardTrendPoint,
  DispatchTask,
  InboundOrder,
  InventoryItem,
  LoginCredentials,
  OutboundOrder,
  PageInfo,
  StagnantItem,
  TraceRecord,
  WarehouseLocation,
  Location,
  WarehouseOverview,
} from '@/types/wms'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 10000,
})

const useMockApi = false

// Add Authorization header to requests
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('wms_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 添加全局错误处理
http.interceptors.response.use(
  (response) => {
    const payload = response.data
    if (payload && typeof payload === 'object' && 'code' in payload && 'data' in payload) {
      const page = (payload as any).page ?? null
      response.data = payload.data
      ;(response as any).__page = page
    }
    return response
  },
  (error) => {
    console.error('API Error:', error.message)
    if (error.response?.status === 404) {
      console.warn('接口未实现或数据不存在')
    } else if (error.code === 'ERR_NETWORK') {
      console.error('网络连接失败，请确保后端服务运行在 http://localhost:8080')
    }
    return Promise.reject(error)
  },
)

function clone<T>(value: T): T {
  return structuredClone(value)
}

function delay<T>(value: T, ms = 240): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(clone(value)), ms)
  })
}

export async function getDashboard(): Promise<WarehouseOverview> {
  if (useMockApi) return delay(dashboardMock)
  const { data } = await http.get<WarehouseOverview>('/wms/dashboard')
  return data
}

export async function getInventory(params?: { keyword?: string; category?: string }): Promise<InventoryItem[]> {
  if (useMockApi) {
    const keyword = params?.keyword?.trim().toLowerCase() ?? ''
    const category = params?.category?.trim() ?? ''
    const filtered = inventoryMock.filter((item) => {
      const keywordMatch =
        !keyword || [item.sku, item.name, item.batchNo, item.location].some((field) => field?.toLowerCase().includes(keyword) ?? false)
      const categoryMatch = !category || item.category === category
      return keywordMatch && categoryMatch
    })
    return delay(filtered)
  }
  const { data } = await http.get<InventoryItem[]>('/wms/inventory', { params })
  return data
}

export async function listInventory(params?: {
  keyword?: string
  category?: string
  page?: number
  size?: number
  sort?: string
}): Promise<{ data: InventoryItem[]; page: PageInfo | null }> {
  const response = await http.get<InventoryItem[]>('/wms/inventory', { params })
  return {
    data: response.data,
    page: ((response as any).__page as PageInfo | null) ?? null,
  }
}

export async function getInventoryById(id: number): Promise<InventoryItem> {
  const { data } = await http.get<InventoryItem>(`/wms/inventory/${id}`)
  return data
}

export async function createInventory(payload: Partial<InventoryItem>): Promise<InventoryItem> {
  const { data } = await http.post<InventoryItem>('/wms/inventory', payload)
  return data
}

export async function updateInventory(id: number, payload: Partial<InventoryItem>): Promise<InventoryItem> {
  const { data } = await http.put<InventoryItem>(`/wms/inventory/${id}`, payload)
  return data
}

export async function deleteInventory(id: number): Promise<void> {
  await http.delete(`/wms/inventory/${id}`)
}

export async function getInboundOrders(): Promise<InboundOrder[]> {
  if (useMockApi) return delay(inboundMock)
  const { data } = await http.get<InboundOrder[]>('/wms/inbound-orders')
  return data
}

export async function listInboundOrders(params?: { page?: number; size?: number; sort?: string }): Promise<{ data: InboundOrder[]; page: PageInfo | null }> {
  const response = await http.get<InboundOrder[]>('/wms/inbound-orders', { params })
  return {
    data: response.data,
    page: ((response as any).__page as PageInfo | null) ?? null,
  }
}

export async function getInboundOrderById(id: number): Promise<InboundOrder> {
  const { data } = await http.get<InboundOrder>(`/wms/inbound-orders/${id}`)
  return data
}

export async function createInboundOrder(payload: Partial<InboundOrder>): Promise<InboundOrder> {
  if (useMockApi) {
    return delay({
      id: Date.now(),
      orderNo: `IN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 900) + 100)}`,
      supplier: payload.supplier ?? '待填写',
      type: (payload.type as InboundOrder['type']) ?? '采购入库',
      quantity: payload.quantity ?? 0,
      status: '待审核',
      eta: payload.eta ?? new Date().toISOString(),
      operator: payload.operator ?? '系统',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    })
  }
  const { data } = await http.post<InboundOrder>('/wms/inbound-orders', payload)
  return data
}

export async function updateInboundOrder(id: number, payload: Partial<InboundOrder>): Promise<InboundOrder> {
  const { data } = await http.put<InboundOrder>(`/wms/inbound-orders/${id}`, payload)
  return data
}

export async function deleteInboundOrder(id: number): Promise<void> {
  await http.delete(`/wms/inbound-orders/${id}`)
}

export async function getOutboundOrders(): Promise<OutboundOrder[]> {
  if (useMockApi) return delay(outboundMock)
  const { data } = await http.get<OutboundOrder[]>('/wms/outbound-orders')
  return data
}

export async function listOutboundOrders(params?: { page?: number; size?: number; sort?: string }): Promise<{ data: OutboundOrder[]; page: PageInfo | null }> {
  const response = await http.get<OutboundOrder[]>('/wms/outbound-orders', { params })
  return {
    data: response.data,
    page: ((response as any).__page as PageInfo | null) ?? null,
  }
}

export async function getOutboundOrderById(id: number): Promise<OutboundOrder> {
  const { data } = await http.get<OutboundOrder>(`/wms/outbound-orders/${id}`)
  return data
}

export async function createOutboundOrder(payload: Partial<OutboundOrder>): Promise<OutboundOrder> {
  if (useMockApi) {
    return delay({
      id: Date.now(),
      orderNo: `OUT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 900) + 100)}`,
      customer: payload.customer ?? '待填写',
      priority: (payload.priority as OutboundOrder['priority']) ?? '中',
      quantity: payload.quantity ?? 0,
      status: '待出库',
      shippingAt: payload.shippingAt ?? new Date().toISOString(),
      operator: payload.operator ?? '系统',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    })
  }
  const { data } = await http.post<OutboundOrder>('/wms/outbound-orders', payload)
  return data
}

export async function updateOutboundOrder(id: number, payload: Partial<OutboundOrder>): Promise<OutboundOrder> {
  const { data } = await http.put<OutboundOrder>(`/wms/outbound-orders/${id}`, payload)
  return data
}

export async function deleteOutboundOrder(id: number): Promise<void> {
  await http.delete(`/wms/outbound-orders/${id}`)
}

export async function getLocations(): Promise<WarehouseLocation[]> {
  if (useMockApi) return delay(locationsMock)
  const { data } = await http.get<WarehouseLocation[]>('/wms/locations')
  return data
}

export async function listLocations(params?: { keyword?: string; zone?: string; page?: number; size?: number; sort?: string }): Promise<{ data: Location[]; page: PageInfo | null }> {
  const response = await http.get<Location[]>('/wms/locations', { params })
  return {
    data: response.data,
    page: ((response as any).__page as PageInfo | null) ?? null,
  }
}

export async function getLocationById(id: number): Promise<Location> {
  const { data } = await http.get<Location>(`/wms/locations/${id}`)
  return data
}

export async function createLocation(payload: Partial<Location>): Promise<Location> {
  const { data } = await http.post<Location>('/wms/locations', payload)
  return data
}

export async function updateLocation(id: number, payload: Partial<Location>): Promise<Location> {
  const { data } = await http.put<Location>(`/wms/locations/${id}`, payload)
  return data
}

export async function deleteLocation(id: number): Promise<void> {
  await http.delete(`/wms/locations/${id}`)
}

export async function getTraces(batchNo?: string): Promise<TraceRecord[]> {
  if (useMockApi) {
    if (!batchNo) return delay(traceMock)
    return delay(traceMock.filter((item) => item.batchNo.includes(batchNo)))
  }
  const { data } = await http.get<TraceRecord[]>(`/wms/traces/${batchNo ?? ''}`)
  return data
}

export async function getDispatchTasks(): Promise<DispatchTask[]> {
  if (useMockApi) return delay(dispatchMock)
  const { data } = await http.get<DispatchTask[]>('/wms/dispatch-tasks')
  return data
}

export async function listDispatchTasks(params?: { type?: string; page?: number; size?: number; sort?: string }): Promise<{ data: DispatchTask[]; page: PageInfo | null }> {
  const response = await http.get<DispatchTask[]>('/wms/dispatch-tasks', { params })
  return {
    data: response.data,
    page: ((response as any).__page as PageInfo | null) ?? null,
  }
}

export async function getDispatchTaskById(id: number): Promise<DispatchTask> {
  const { data } = await http.get<DispatchTask>(`/wms/dispatch-tasks/${id}`)
  return data
}

export async function createDispatchTask(payload: Partial<DispatchTask>): Promise<DispatchTask> {
  const { data } = await http.post<DispatchTask>('/wms/dispatch-tasks', payload)
  return data
}

export async function updateDispatchTask(id: number, payload: Partial<DispatchTask>): Promise<DispatchTask> {
  const { data } = await http.put<DispatchTask>(`/wms/dispatch-tasks/${id}`, payload)
  return data
}

export async function deleteDispatchTask(id: number): Promise<void> {
  await http.delete(`/wms/dispatch-tasks/${id}`)
}

export function getApiDocumentation(): ApiDocItem[] {
  return clone(apiDocs)
}

export function getProgressTrends(): DashboardTrendPoint[] {
  return clone(dashboardMock.trends)
}

// Auth API
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  if (useMockApi) {
    // Mock login response
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      return delay({
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwidXNlcm5hbWUiOiJhZG1pbiIsImlhdCI6MTcxNDExMzAwMH0.mock_jwt_token',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        user: {
          id: 1,
          username: 'admin',
          fullName: 'Administrator',
          email: 'admin@example.com',
        },
      })
    } else {
      return Promise.reject(new Error('Invalid credentials'))
    }
  }
  const { data } = await http.post<AuthResponse>('/auth/login', credentials)
  return data
}

export async function logout(): Promise<void> {
  if (useMockApi) {
    return delay(undefined)
  }
  await http.post('/auth/logout')
}

export async function getAuditLogs(params?: AuditLogQuery): Promise<{ data: AuditLog[]; page: PageInfo | null }> {
  if (useMockApi) {
    return delay({
      data: [],
      page: { page: 0, size: params?.size ?? 20, totalElements: 0, totalPages: 0 },
    })
  }

  const response = await http.get<AuditLog[]>('/wms/audit-logs', { params })
  return {
    data: response.data,
    page: ((response as any).__page as PageInfo | null) ?? null,
  }
}

export async function getStagnantItems(): Promise<StagnantItem[]> {
  if (useMockApi) return delay(stagnantItemsMock)
  const { data } = await http.get<StagnantItem[]>('/stagnant-items')
  return data
}

export async function refreshStagnantItems(days = 180): Promise<void> {
  if (useMockApi) {
    return delay(undefined)
  }
  await http.post('/stagnant-items/refresh', null, {
    params: { days },
  })
}

export async function exportStagnantItems(params?: {
  keyword?: string
  status?: string
  minDays?: number
  maxDays?: number
  sort?: string
}): Promise<Blob> {
  if (useMockApi) {
    const csv = 'sku,last_activity,days_idle,detected_at\nRM-24001,2025-11-05 09:12:00,200,2026-05-24 02:00:00\n'
    return new Blob([csv], { type: 'text/csv;charset=utf-8' })
  }
  const response = await http.get('/stagnant-items/export', {
    params,
    responseType: 'blob',
  })
  return response.data
}

