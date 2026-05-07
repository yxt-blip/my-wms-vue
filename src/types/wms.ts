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
  warehouse: string
  location: string
  batchNo: string
  quantity: number
  unit: string
  safetyStock: number
  status: '正常' | '低库存' | '冻结'
  lastUpdate: string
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
  priority: '高' | '中' | '低'
  quantity: number
  status: OrderStatus
  shippingAt: string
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
  type: '上架' | '拣货' | '盘点' | '补货'
  assignee: string
  status: OrderStatus
  dueAt: string
  progress: number
}

export interface ApiDocItem {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  path: string
  description: string
}
