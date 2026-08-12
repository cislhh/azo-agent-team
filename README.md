# 资源规划平台

这是一个面向真实交付运营的资源规划平台。功能通过 OpenSpec 逐步交付，项目数据使用真实
PostgreSQL 持久化，不用静态记录模拟业务状态。

## 系统边界

`浏览器 -> apps/web (Next.js) -> apps/api (Hono/Node.js) -> packages/db (Prisma/PostgreSQL)`

- `apps/web` 负责 Next.js 路由、统一应用壳层和页面组合。
- `apps/api` 使用 Hono 负责 HTTP 适配、请求关联和安全错误映射。
- `packages/contracts` 负责共享 Zod 请求、响应和错误契约。
- `packages/db` 只在服务端提供 Prisma 客户端、schema 和迁移；浏览器不能访问它。

## 环境要求

- Node.js 20.9 or newer (verified locally with Node.js 24.13.0)
- pnpm 10.28.2
- PostgreSQL 15 or newer (项目工作流需要真实数据库)

在仓库根目录安装依赖：

```bash
pnpm install
```

准备本地数据库并配置连接串：

```bash
createdb resource_planning
export DATABASE_URL='postgresql://planner:planner@localhost:5432/resource_planning'
pnpm --filter @agent-team/db db:migrate
pnpm --filter @agent-team/db db:seed
```

开发环境默认使用 `DEV_ACTOR_ID=00000000-0000-4000-8000-000000000001` 作为显式本地身份。
它只用于本地和测试，生产环境必须切换到真实认证适配器；API 会拒绝生产环境的开发身份模式。

`.env.example` 记录了非敏感变量。API 在本地默认使用
`NODE_ENV=development` 和 `API_PORT=4000`。如需覆盖，可在命令前设置环境变量，
例如 `API_PORT=4100 pnpm dev:api`。

## 本地开发

同时启动 Web 和 API：

```bash
pnpm dev
```

也可以分别启动：

```bash
pnpm dev:web   # Next.js Web: http://localhost:3000
pnpm dev:api   # Hono API: http://localhost:4000
```

存活检查接口是 `GET http://localhost:4000/health`。成功响应包含 `status: "ok"`、
`service: "api"`、ISO-8601 时间戳和 UUID `requestId`；相同 request ID 也会出现在
`X-Request-ID` 响应头中。

Web 根路由在服务器端读取 health 契约，并在工作区侧栏显示连接状态。API 运行在非默认地址时
设置 `API_BASE_URL`；浏览器代码不会直接访问数据库或服务凭据。

## 验证

根命令会逐个运行 workspace 包，并保留失败状态：

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

API 测试覆盖 request ID、health 契约、安全错误、项目授权、唯一名称和并发版本冲突。

## 故障排查

如果 `http://localhost:4000/health` 不可用，请先确认 PostgreSQL 已启动、`DATABASE_URL`
已设置并完成迁移，再用 `pnpm dev:api` 单独启动 API。确认 4000 端口未被占用，或设置有效的
`API_PORT`。仅启动 Web 时，Portfolio 会显示服务不可用，不会伪造项目记录。
