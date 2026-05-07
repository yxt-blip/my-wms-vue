# my-wms-back API 文档（供前端对接）

>> 说明
- 所有响应均为统一包装类型：ApiResponse<T>
  - 成功：{ "code": 0, "message": "ok", "data": ..., "page": ... }
  - 失败：{ "code": 非0 错误码, "message": "错误信息", "data": null, "page": null }
- 分页信息由 PageInfo 返回（可选字段 page/size/totalElements/totalPages）
- 所有 API 基础路径都以 `/api/wms` 开头

---

## 1. 仪表盘
### GET /api/wms/dashboard
- 描述：获取页面展示用的仪表盘数据（KPIs、趋势、分类、进度、告警数）
- 请求参数：无
- 返回示例：
```
{
  "code": 0,
  "message": "ok",
  "data": {
    "kpis": [ { "label": "总库存", "value": "10,462", "unit": "件", "trend": "+6.8%" } ],
    "trends": [ { "date": "05-06", "inbound": 260, "outbound": 245, "inventory": 1046 } ],
    "categories": [ { "name": "原材料", "value": 36 } ],
    "progress": [ { "name": "采购到货", "value": 92 } ],
    "alertCount": 7
  },
  "page": null
}
```

---

## 2. 库存（Inventory）
基础路径：`/api/wms/inventory`

### GET /api/wms/inventory
- 描述：按关键字/类别搜索库存并分页
- Query 参数：
  - keyword (string, optional) — 搜索关键词（匹配 name / sku / batchNo）
  - category (string, optional) — 类别过滤
  - page (int, default=0) — 页码（从0开始）
  - size (int, default=20) — 每页大小
  - sort (string, optional) — 排序字段（目前后端未实现复杂排序，保留参数）
- 成功返回：ApiResponse<List<InventoryItem>>，并带 PageInfo
- 错误情况：page < 0 或 size <=0 返回 code 1001
- InventoryItem 字段示例:
```
{
  "id": 1001,
  "name": "电阻 AA-100",
  "sku": "AA-100",
  "category": "电子",
  "quantity": 500,
  "locationId": 12,
  "batchNo": "BATCH-20260501",
  "createdAt": "2026-05-07T..."
}
```
- 返回示例：
```
{
  "code": 0,
  "message": "ok",
  "data": [ /* InventoryItem 列表 */ ],
  "page": { "page":0, "size":20, "totalElements": 123, "totalPages":7 }
}
```

---

## 3. 入库单（Inbound Orders）
基础路径：`/api/wms/inbound-orders`

### GET /api/wms/inbound-orders
- 描述：分页获取所有入库单（后端从 mapper.selectList(null) 取全部并做 subList）
- Query 参数：
  - page (int, default=0)
  - size (int, default=20)
- 返回：ApiResponse<List<InboundOrder>>，带 PageInfo

### POST /api/wms/inbound-orders
- 描述：创建入库单（直接使用请求体映射为 InboundOrder 并 insert）
- 请求体（JSON）：InboundOrder 对象（至少需要 orderNo）
- 校验：若 orderNo 为空返回 ApiResponse.error(400, "orderNo required")
- 后端会在 createdAt 为空时设置为当前时间
- 返回：创建后的 InboundOrder（包含数据库生成的 id）

---

## 4. 出库单（Outbound Orders）
基础路径：`/api/wms/outbound-orders`

### GET /api/wms/outbound-orders
- 描述：分页获取出库单（实现同入库单）
- Query 参数：page, size
- 返回：ApiResponse<List<OutboundOrder>>，带 PageInfo

### POST /api/wms/outbound-orders
- 描述：创建出库单（请求体为 OutboundOrder，需 orderNo）
- 校验：若 orderNo 缺失返回 400
- 返回：创建后的 OutboundOrder

---

## 5. 位置（Locations）
基础路径：`/api/wms/locations`

### GET /api/wms/locations
- 描述：返回所有仓位信息
- 返回：ApiResponse<List<Location>>
- Location 字段示例：
```
{
  "id": 1,
  "locationCode": "A01",
  "zone": "A区",
  "capacity": 1000,
  "used": 200,
  "status": "ACTIVE",
  "lastInventoryAt": "2026-05-01T10:00:00"
}
```

---

## 6. 调度任务（Dispatch Tasks）
基础路径：`/api/wms/dispatch-tasks`

### GET /api/wms/dispatch-tasks
- 描述：分页获取调度任务，可按 type 过滤
- Query 参数：
  - type (string, optional) — 任务类型过滤
  - page (int, default=0)
  - size (int, default=20)
- 返回：ApiResponse<List<DispatchTask>>，带 PageInfo
- DispatchTask 示例字段：{ "id":..., "type":"PICK", "status":"OPEN", ... }

---

## 7. 跟踪事件（Trace Events）
基础路径：`/api/wms/traces`

### GET /api/wms/traces/{batchNo}
- 描述：按批次号查询 TraceEvent 列表（按 timestamp 升序）
- Path 参数：
  - batchNo (string) — 批次号
- 返回：ApiResponse<List<TraceEvent>>
- 如果没有找到事件，返回 ApiResponse.error(404, "not found")
- TraceEvent 示例字段：
```
{
  "id": 1,
  "batchNo": "BATCH-20260501",
  "eventType": "INBOUND",
  "timestamp": "2026-05-01T10:00:00",
  "ref": "PO-12345",
  "location": "A区-01",
  "qty": 100
}
```

---

## 错误码汇总（后端当前实现）
- 0: 成功
- 1001: 分页参数错误（page/size）
- 400: 请求体缺少必需字段（e.g. orderNo）
- 404: 资源未找到（TraceEvent 查询为空的情况）

---

## 前端对接建议
1. 所有请求使用 Content-Type: application/json。
2. 对于分页接口，page 从 0 开始。
3. 后端返回的时间字段为 ISO-8601 字符串（LocalDateTime 的默认序列化），请按需处理为本地时区或显示格式。
4. 对于可能返回大量数据的接口（mapper.selectList(null) 直接返回全部），请在前端谨慎使用大页 size，或联系后端优化接口增加数据库级分页。

---
