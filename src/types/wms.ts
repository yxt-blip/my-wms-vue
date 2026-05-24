export type OrderStatus = '待审核' | '执行中' | '已完成' | '已取消' | '待出库' | '待入库' | '待分配'

export interface KpiCard {
  label: string
  value: string
  unit?: string
  trend: string
  color: string
}

export interface DashboardTrendPoint {
  date: string
  inbound: number
  outbound: number
  inventory: number
}

export interface CategoryStat {
  name: string
  value: number
}

export interface WarehouseOverview {
  kpis: KpiCard[]
  trends: DashboardTrendPoint[]
  categories: CategoryStat[]
  progress: Array<{ name: string; value: number }>
  alertCount: number
}

export interface InventoryItem {
  id: number
  sku: string
  name: string
  category: string
  warehouse?: string
  location?: string
  locationId?: number
  batchNo: string
  quantity: number
  unit?: string
  safetyStock?: number
  status: '正常' | '低库存' | '冻结'
  lastUpdate?: string
  createdAt?: string
}

export interface InboundOrder {
  id: number
  orderNo: string
  supplier: string
  type: '采购入库' | '退货入库' | '调拨入库'
  quantity: number
  status: OrderStatus
  eta: string
  operator: string
  createdAt: string
}

export interface OutboundOrder {
  id: number
  orderNo: string
  customer: string
  priority?: '高' | '中' | '低'
  type?: '销售出库' | '调拨出库' | '其他出库'
  destination?: string
  quantity: number
  status: OrderStatus
  shippingAt?: string
  operator: string
  createdAt: string
}

export interface WarehouseLocation {
  id: number
  code: string
  warehouse: string
  zone: string
  capacity: number
  occupied: number
  status: '空闲' | '占用' | '预留'
}

// New Location type matching backend /api/wms/locations
export interface Location {
  id?: number
  locationCode: string
  zone: string
  capacity: number
  used: number
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'UNAVAILABLE' | string
  lastInventoryAt?: string
  createdAt?: string
}

export interface TraceRecord {
  id: number
  batchNo: string
  productName: string
  source: string
  destination: string
  inspectionResult: '合格' | '复检' | '异常'
  timeline: Array<{ time: string; title: string; content: string }>
}

export interface DispatchTask {
  id: number
  taskNo: string
  type: 'PICK' | 'MOVE' | 'COUNT' | 'PUTAWAY' | 'REPLENISH' | '上架' | '拣货' | '盘点' | '补货' | string
  priority?: number
  status: 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | OrderStatus | string
  relatedOrderNo?: string
  locationFrom?: string
  locationTo?: string
  assignedTo?: string
  createdAt?: string

  // Legacy UI fields kept for backward compatibility
  assignee?: string
  dueAt?: string
  progress?: number
}

export interface ApiDocItem {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  path: string
  description: string
}

// Auth related types
export interface User {
  id: number
  username: string
  fullName: string
  email: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthResponse {
  token: string
  expiresAt: string
  user: User
}

export interface ApiResponse<T> {
  code: number
  message?: string
  data: T
}

export interface PageInfo {
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface AuditLog {
  id: number
  userId: number
  username: string
  action: string
  resourceType: string
  resourceId: string
  ip: string
  userAgent: string
  createdAt: string
}

export interface AuditLogQuery {
  action?: string
  username?: string
  from?: string
  to?: string
  page?: number
  size?: number
  sort?: string
}

export interface StagnantItem {
  id: number
  itemId: number
  sku: string
  lastInTime?: string | null
  lastOutTime?: string | null
  lastInvTime?: string | null
  lastActivity?: string | null
  daysIdle: number
  status: string
  detectedAt?: string | null
  updatedAt?: string | null
  remark?: string | null
}
