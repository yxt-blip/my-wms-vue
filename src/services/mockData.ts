import type {
  ApiDocItem,
  CategoryStat,
  DashboardTrendPoint,
  DispatchTask,
  InboundOrder,
  InventoryItem,
  OutboundOrder,
  StagnantItem,
  TraceRecord,
  WarehouseLocation,
  WarehouseOverview,
} from '@/types/wms'

export const apiDocs: ApiDocItem[] = [
  { method: 'GET', path: '/api/wms/dashboard', description: '获取仓储看板数据' },
  { method: 'GET', path: '/api/wms/inventory', description: '查询库存列表' },
  { method: 'POST', path: '/api/wms/inbound-orders', description: '创建入库单' },
  { method: 'GET', path: '/api/wms/inbound-orders', description: '查询入库单列表' },
  { method: 'POST', path: '/api/wms/outbound-orders', description: '创建出库单' },
  { method: 'GET', path: '/api/wms/outbound-orders', description: '查询出库单列表' },
  { method: 'GET', path: '/api/wms/locations', description: '查询库位状态' },
  { method: 'GET', path: '/api/wms/traces/:batchNo', description: '根据批次号查询追溯链路' },
  { method: 'GET', path: '/api/wms/dispatch-tasks', description: '查询作业调度任务' },
  { method: 'GET', path: '/api/stagnant-items', description: '查询呆滞物料列表' },
  { method: 'GET', path: '/api/stagnant-items/export', description: '导出呆滞物料 CSV' },
  { method: 'POST', path: '/api/stagnant-items/refresh', description: '手动触发呆滞物料检测' },
]

const trends: DashboardTrendPoint[] = [
  { date: '05-01', inbound: 180, outbound: 150, inventory: 980 },
  { date: '05-02', inbound: 220, outbound: 165, inventory: 1010 },
  { date: '05-03', inbound: 190, outbound: 178, inventory: 1002 },
  { date: '05-04', inbound: 240, outbound: 210, inventory: 1038 },
  { date: '05-05', inbound: 210, outbound: 232, inventory: 1021 },
  { date: '05-06', inbound: 260, outbound: 245, inventory: 1046 },
]

const categories: CategoryStat[] = [
  { name: '原材料', value: 36 },
  { name: '半成品', value: 24 },
  { name: '成品', value: 28 },
  { name: '备件', value: 12 },
]

export const dashboardMock: WarehouseOverview = {
  kpis: [
    { label: '总库存', value: '10,462', unit: '件', trend: '+6.8%', color: '#3b82f6' },
    { label: '今日入库', value: '260', unit: '单', trend: '+12.4%', color: '#10b981' },
    { label: '今日出库', value: '245', unit: '单', trend: '+8.1%', color: '#f59e0b' },
    { label: '库位利用率', value: '78.6', unit: '%', trend: '+3.2%', color: '#8b5cf6' },
    { label: '良品率', value: '99.3', unit: '%', trend: '+0.4%', color: '#ef4444' },
  ],
  trends,
  categories,
  progress: [
    { name: '采购到货', value: 92 },
    { name: '上架完成', value: 88 },
    { name: '拣货完成', value: 79 },
    { name: '盘点完成', value: 84 },
  ],
  alertCount: 7,
}

export const inventoryMock: InventoryItem[] = [
  {
    id: 1,
    sku: 'RM-24001',
    name: '冷轧钢卷',
    category: '原材料',
    warehouse: 'A1',
    location: 'A1-01-02',
    batchNo: 'BATCH-20260501-01',
    quantity: 1260,
    unit: 'kg',
    safetyStock: 800,
    status: '正常',
    lastUpdate: '2026-05-06 09:20',
  },
  {
    id: 2,
    sku: 'IP-33011',
    name: '半成品壳体',
    category: '半成品',
    warehouse: 'A2',
    location: 'A2-03-05',
    batchNo: 'BATCH-20260503-02',
    quantity: 420,
    unit: 'pcs',
    safetyStock: 500,
    status: '低库存',
    lastUpdate: '2026-05-06 08:40',
  },
  {
    id: 3,
    sku: 'FG-12009',
    name: '成品装配件',
    category: '成品',
    warehouse: 'B1',
    location: 'B1-02-08',
    batchNo: 'BATCH-20260504-03',
    quantity: 680,
    unit: 'pcs',
    safetyStock: 300,
    status: '正常',
    lastUpdate: '2026-05-06 10:05',
  },
  {
    id: 4,
    sku: 'SP-55108',
    name: '传感器配件',
    category: '备件',
    warehouse: 'B2',
    location: 'B2-01-01',
    batchNo: 'BATCH-20260505-04',
    quantity: 58,
    unit: 'pcs',
    safetyStock: 120,
    status: '低库存',
    lastUpdate: '2026-05-06 09:55',
  },
]

export const inboundMock: InboundOrder[] = [
  {
    id: 1,
    orderNo: 'IN-20260506-001',
    supplier: '华东钢材有限公司',
    type: '采购入库',
    quantity: 1260,
    status: '待审核',
    eta: '2026-05-06 16:00',
    operator: '张倩',
    createdAt: '2026-05-06 09:00',
  },
  {
    id: 2,
    orderNo: 'IN-20260505-004',
    supplier: '装配车间A',
    type: '退货入库',
    quantity: 120,
    status: '已完成',
    eta: '2026-05-05 18:00',
    operator: '李晨',
    createdAt: '2026-05-05 14:20',
  },
]

export const outboundMock: OutboundOrder[] = [
  {
    id: 1,
    orderNo: 'OUT-20260506-011',
    customer: '华南制造中心',
    priority: '高',
    quantity: 480,
    status: '执行中',
    shippingAt: '2026-05-06 17:30',
    operator: '王浩',
    createdAt: '2026-05-06 08:30',
  },
  {
    id: 2,
    orderNo: 'OUT-20260505-015',
    customer: '江苏分拨仓',
    priority: '中',
    quantity: 260,
    status: '已完成',
    shippingAt: '2026-05-05 15:00',
    operator: '刘敏',
    createdAt: '2026-05-05 09:10',
  },
]

export const locationsMock: WarehouseLocation[] = [
  { id: 1, code: 'A1-01-02', warehouse: 'A1', zone: '原材料区', capacity: 1500, occupied: 1260, status: '占用' },
  { id: 2, code: 'A1-02-03', warehouse: 'A1', zone: '原材料区', capacity: 1200, occupied: 840, status: '占用' },
  { id: 3, code: 'A2-03-05', warehouse: 'A2', zone: '半成品区', capacity: 900, occupied: 420, status: '预留' },
  { id: 4, code: 'B1-02-08', warehouse: 'B1', zone: '成品区', capacity: 1000, occupied: 680, status: '占用' },
  { id: 5, code: 'B2-01-01', warehouse: 'B2', zone: '备件区', capacity: 200, occupied: 58, status: '空闲' },
]

export const traceMock: TraceRecord[] = [
  {
    id: 1,
    batchNo: 'BATCH-20260504-03',
    productName: '成品装配件',
    source: '原材料采购单 PO-20260428-008',
    destination: '客户订单 SO-20260506-002',
    inspectionResult: '合格',
    timeline: [
      { time: '2026-05-04 08:10', title: '原料入库', content: '冷轧钢卷验收通过，进入A1仓库。' },
      { time: '2026-05-04 13:20', title: '生产领料', content: '半成品车间完成领料并上线。' },
      { time: '2026-05-05 09:45', title: '成品入库', content: '成品检验合格后完成上架。' },
      { time: '2026-05-06 10:30', title: '订单出库', content: '已分配至出库波次，等待发运。' },
    ],
  },
]

export const dispatchMock: DispatchTask[] = [
  { id: 1, taskNo: 'TSK-240501', type: '上架', assignee: '赵强', status: '执行中', dueAt: '2026-05-06 12:00', progress: 68 },
  { id: 2, taskNo: 'TSK-240502', type: '拣货', assignee: '陈琳', status: '待分配', dueAt: '2026-05-06 14:00', progress: 20 },
  { id: 3, taskNo: 'TSK-240503', type: '盘点', assignee: '孙凯', status: '已完成', dueAt: '2026-05-05 18:00', progress: 100 },
  { id: 4, taskNo: 'TSK-240504', type: '补货', assignee: '周雅', status: '执行中', dueAt: '2026-05-06 16:30', progress: 54 },
]

export const stagnantItemsMock: StagnantItem[] = [
  {
    id: 1,
    itemId: 101,
    sku: 'RM-24001',
    lastInTime: '2025-11-05 09:12:00',
    lastOutTime: '2025-10-18 15:30:00',
    lastInvTime: '2025-10-02 10:00:00',
    lastActivity: '2025-11-05 09:12:00',
    daysIdle: 200,
    status: '呆滞',
    detectedAt: '2026-05-24 02:00:00',
    updatedAt: '2026-05-24 02:00:00',
    remark: '超过默认 180 天阈值，建议复核库存计划。',
  },
  {
    id: 2,
    itemId: 208,
    sku: 'SP-55108',
    lastInTime: '2025-12-20 11:00:00',
    lastOutTime: '2025-12-15 16:25:00',
    lastInvTime: '2025-12-10 09:40:00',
    lastActivity: '2025-12-20 11:00:00',
    daysIdle: 155,
    status: '观察',
    detectedAt: '2026-05-24 02:00:00',
    updatedAt: '2026-05-24 02:00:00',
    remark: '接近阈值，建议持续跟踪。',
  },
]
