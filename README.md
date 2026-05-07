# WMS 前端系统

基于 Vue 3 + Element Plus + Pinia + Vue Router + ECharts 构建的仓储管理前端。

## 核心模块

- 仓储总览：KPI、趋势图、库存结构图、作业进度图
- 库存管理：查询、分类筛选、低库存预警
- 入库管理：采购入库、退货入库、调拨入库
- 出库管理：销售出库、调拨出库、波次发运
- 库位管理：容量、占用率、状态可视化
- 质量追溯：批次追踪、检验结果、流转时间轴
- 作业调度：上架、拣货、盘点、补货任务
- API 文档：前后端 RESTful 接口约定

## 开发说明

### 环境变量

前端已配置实际后端对接 (`http://localhost:8080`)。

```env
VITE_USE_MOCK_API=false    # 禁用 Mock 数据，使用真实后端
VITE_API_BASE_URL=http://localhost:8080/api    # 开发环境直接访问后端
```

开发服务器也保留了 `/api/wms/*` 的代理配置，但默认请求会直接发到 8080。

### 本地运行

需先启动后端服务（8080 端口）：

```bash
# 后端启动后
npm install
npm run dev
```

访问 `http://localhost:5173`

## 构建校验

```sh
npm run build
```

## 详细说明

- [API 文档](docs/API文档.md) - RESTful 接口规范
- [系统测试报告](docs/系统测试报告.md) - 功能测试覆盖
- [后端对接说明](docs/后端对接说明.md) - 对接指南
- [交接文档](docs/交接文档.md) - 完整交接清单
- [快速启动](QUICKSTART.md) - 快速启动指南
