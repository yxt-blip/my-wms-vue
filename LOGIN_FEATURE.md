# 登录功能实现说明

## 功能概述
已成功实现完整的登录和登出功能，包括以下内容：

## 核心组件

### 1. 登录页面 (`views/LoginView.vue`)
- 美观的登录界面，支持用户名和密码输入
- 表单验证
- 错误提示和加载状态
- 支持Enter键快速登录
- 演示账户: `admin/admin123`

### 2. 认证存储 (`stores/auth.ts`)
- 管理用户认证状态
- Token和用户信息的本地存储
- login 和 logout 方法
- 计算属性：`isAuthenticated` 检查用户是否已登录

### 3. API 服务 (`services/api.ts`)
新增接口：
- `login(credentials)` - 发送登录请求
- `logout()` - 发送登出请求

#### 请求拦截器
自动在所有请求的 Authorization 头中添加 Bearer token：
```
Authorization: Bearer <token>
```

### 4. 路由守卫 (`router/index.ts`)
- 保护需要认证的路由（除 `/login` 外的所有路由）
- 未认证用户被重定向到登录页面
- 已认证用户访问登录页面会重定向到仪表板

### 5. 用户界面更新
- **MainLayout.vue**: 顶部导航栏增加用户信息菜单，支持快速登出
- **App.vue**: 应用启动时检查认证状态

## 使用流程

1. **首次访问应用**
   - 自动重定向到 `/login` 登录页面

2. **登录**
   - 输入用户名: `admin`
   - 输入密码: `admin123`
   - 点击"登 录"按钮或按Enter键

3. **已登录状态**
   - 访问任何受保护的页面无需再次登录
   - 用户信息显示在顶部导航栏
   - Token自动保存在本地存储中

4. **登出**
   - 点击顶部用户菜单
   - 选择"登出"选项
   - 自动返回登录页面

## 技术细节

### Token 管理
- Token 保存在 `localStorage` 中，键为 `wms_token`
- 用户信息保存在 `localStorage` 中，键为 `wms_user`
- 刷新页面后会自动恢复登录状态

### API 响应格式
登录响应格式：
```json
{
  "code": 0,
  "data": {
    "token": "JWT_TOKEN_STRING",
    "expiresAt": "2026-05-08T20:00:00",
    "user": {
      "id": 1,
      "username": "admin",
      "fullName": "Administrator",
      "email": "admin@example.com"
    }
  }
}
```

### Mock API 模式
当 `VITE_USE_MOCK_API=true` 时：
- 演示账户 `admin/admin123` 可成功登录
- 其他账户登录会返回错误

## 后端对接说明
当连接到真实后端时，确保：
1. 后端服务运行在正确的地址（配置在 `VITE_API_BASE_URL`）
2. 登录端点返回格式符合上述 API 响应格式
3. 登出端点实现或返回 null 即可（Token 在客户端管理）

## 文件修改清单
- ✅ `src/types/wms.ts` - 添加认证相关类型
- ✅ `src/stores/auth.ts` - 新创建认证store
- ✅ `src/services/api.ts` - 添加登录接口和请求拦截器
- ✅ `src/views/LoginView.vue` - 新创建登录页面
- ✅ `src/router/index.ts` - 添加登录路由和守卫
- ✅ `src/layouts/MainLayout.vue` - 添加用户菜单和登出功能
- ✅ `src/App.vue` - 添加认证检查逻辑
