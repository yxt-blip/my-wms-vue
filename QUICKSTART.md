# 快速启动

## 前端启动（5173 端口）

```bash
npm install
npm run dev
```

访问：`http://localhost:5173`

## 后端要求

- 运行在 `http://localhost:8080`
- 实现 `/wms/*` 接口（见 API 文档）
- 返回 JSON 格式响应

## 工作流程

```
浏览器 (5173)
    ↓ (请求 /api/wms/*)
Vite 代理
    ↓ (转发到)
后端 (8080)
    ↓ (返回 /wms/* 响应)
Vite 代理
    ↓ (转发到)
浏览器 (处理数据)
```

## 核心接口

- `GET /wms/dashboard` - 仓储总览
- `GET /wms/inventory` - 库存查询
- `POST /wms/inbound-orders` - 创建入库单
- `GET /wms/inbound-orders` - 入库单列表
- `POST /wms/outbound-orders` - 创建出库单
- `GET /wms/outbound-orders` - 出库单列表
- `GET /wms/locations` - 库位列表
- `GET /wms/traces/{batchNo}` - 质量追溯
- `GET /wms/dispatch-tasks` - 作业任务

## 故障排查

| 现象 | 原因 | 解决方案 |
| --- | --- | --- |
| 前端无法加载数据 | 后端未启动 | 启动后端服务 |
| CORS 错误 | 代理配置问题 | 检查 vite.config.ts |
| 404 错误 | 接口不存在 | 检查接口路径 |
| 超时 | 网络或后端慢 | 增加 timeout 或检查后端性能 |

## 前端架构

- **框架**：Vue 3 + Vite
- **UI**：Element Plus
- **图表**：ECharts
- **状态**：Pinia
- **路由**：Vue Router
- **HTTP**：Axios

## 文件结构

```
src/
├── views/          # 8 个功能模块页面
├── components/     # UI 组件
├── stores/         # Pinia 状态管理
├── services/       # API 接口层
├── types/          # TypeScript 类型
├── layouts/        # 页面布局
├── styles/         # 全局样式
└── router/         # 路由配置
```
