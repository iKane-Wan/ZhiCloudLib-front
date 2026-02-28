# 智图云图书馆管理系统（前端）

面向图书馆管理员的后台管理系统，实现图书、分类、借阅记录的全生命周期管理，以及核心数据可视化展示。

## 技术栈

- **Vue 3.5** - 渐进式 JavaScript 框架
- **TypeScript 5.9** - 类型安全的 JavaScript 超集
- **Vite 7.3** - 下一代前端构建工具
- **Vue Router 5** - Vue.js 官方路由管理器
- **Pinia 3** - Vue.js 状态管理库
- **Element Plus 2.13** - 基于 Vue 3 的组件库
- **Axios** - HTTP 请求库

## 项目结构

```
src/
├── api/                    # API 接口层
│   ├── axios.ts           # Axios 实例配置与拦截器
│   └── index.ts           # API 接口定义
├── assets/                 # 静态资源
├── router/                 # 路由配置
│   └── index.ts           # 路由定义
├── store/                  # 状态管理
│   └── user.ts            # 用户状态
├── types/                  # TypeScript 类型定义
│   └── index.ts           # 全局类型
├── views/                  # 页面组件
│   ├── Login.vue          # 登录页面
│   ├── Dashboard.vue      # 控制台页面
│   ├── Books.vue          # 图书管理页面
│   ├── Categories.vue     # 分类管理页面
│   └── BorrowRecords.vue  # 借阅记录页面
├── App.vue                 # 根组件
├── main.ts                 # 入口文件
└── style.css              # 全局样式
```

## 功能模块

### 1. 登录模块
- 支持账号密码登录
- 支持手机验证码登录
- 记住密码功能
- Token 自动刷新机制

### 2. 控制台
- 书籍总数统计
- 外借数量统计
- 可借数量统计
- 最近借阅记录展示
- 功能导航入口

### 3. 图书管理
- 图书列表展示（分页）
- 图书新增/编辑/删除
- 多条件搜索（名称、作者、ISBN、分类）
- 图书状态管理（可借、借出、维修、丢失）

### 4. 分类管理
- 树形结构展示分类层级
- 分类新增/编辑/删除
- 支持父子分类关联
- 分类搜索过滤

### 5. 借阅记录管理
- 借阅记录列表（分页）
- 新增借阅
- 归还图书
- 续借图书
- 借阅状态展示（借阅中、已归还、超期、丢失）

## 主题色规范

| 用途 | 色值 | 说明 |
|------|------|------|
| 主色调 | `#165DFF` | 导航栏、按钮、选中状态 |
| 辅助色 | `#6B92F2` | hover 状态、次要按钮 |
| 成功色 | `#00B42A` | 成功提示、可借状态 |
| 警示色 | `#F53F3F` | 删除确认、超期提示 |
| 背景色 | `#F2F3F5` | 主内容区背景 |
| 选中背景 | `#E8F3FF` | 菜单选中状态 |

## 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 生产构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## API 接口说明

### 认证相关
- `POST /api/user/auth/accountLogin` - 账号密码登录
- `POST /api/user/auth/phoneLogin/{phone}` - 手机验证码登录
- `GET /api/user/auth/phone/code` - 获取手机验证码

### 图书相关
- `GET /api/book` - 分页查询图书列表
- `GET /api/book/{id}` - 获取图书详情
- `POST /api/book` - 新增图书
- `PUT /api/book` - 更新图书
- `DELETE /api/book/{id}` - 删除图书

### 分类相关
- `GET /api/book/category` - 查询所有分类
- `GET /api/book/category/{id}` - 获取分类详情
- `POST /api/book/category` - 新增分类
- `PUT /api/book/category` - 更新分类
- `DELETE /api/book/category/{id}` - 删除分类

### 借阅记录相关
- `GET /api/book/borrowRecord` - 分页查询借阅记录
- `GET /api/book/borrowRecord/{id}` - 获取借阅详情
- `POST /api/book/borrowRecord` - 新增借阅
- `PUT /api/book/borrowRecord/return/{id}` - 归还图书
- `PUT /api/book/borrowRecord/renew/{id}` - 续借图书

## Token 认证机制

- `accessToken` 存储在 `sessionStorage`，用于接口认证
- `refreshToken` 存储在 `localStorage`，用于刷新 token
- 请求头自动携带 `Authorization` 和 `Refresh-Token`
- Token 过期时自动刷新，无需用户重新登录

## 浏览器支持

| 浏览器 | 版本 |
|--------|------|
| Chrome | 最新版 |
| Firefox | 最新版 |
| Safari | 最新版 |
| Edge | 最新版 |

## 许可证

© 2026 智图云科技 版权所有
