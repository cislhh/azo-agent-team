import { randomUUID } from "node:crypto";
import { Hono, type MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";
import {
  apiErrorSchema,
  createProjectRequestSchema,
  healthResponseSchema,
  projectListResponseSchema,
  projectResponseSchema,
  requestIdSchema,
  updateProjectRequestSchema,
} from "@agent-team/contracts";
import type { ProjectModule } from "./modules/projects/project-module.js";
import { ProjectError } from "./modules/projects/errors.js";
import { resolveActorId, type ApiConfig } from "./config.js";

export type AppEnv = {
  Variables: {
    requestId: string;
  };
};

type AppOptions = {
  config?: ApiConfig;
  projects?: ProjectModule;
};

export class AppError extends Error {
  public readonly status: ContentfulStatusCode;

  constructor(
    public readonly code: string,
    message: string,
    status: ContentfulStatusCode = 400,
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

const requestIdMiddleware: MiddlewareHandler<AppEnv> = async (context, next) => {
  const incomingRequestId = context.req.header("X-Request-ID");
  const requestId = requestIdSchema.safeParse(incomingRequestId).success
    ? incomingRequestId!
    : randomUUID();

  context.set("requestId", requestId);
  context.header("X-Request-ID", requestId);
  await next();
};

export function createApp(options: AppOptions = {}): Hono<AppEnv> {
  const app = new Hono<AppEnv>();

  // API 边界统一建立 requestId，后续路由和错误日志通过它关联一次请求。
  app.use("*", requestIdMiddleware);

  // 基础设施能力只证明 Node/Hono 进程存活，不访问数据库或业务模块。
  app.get("/health", (context) => {
    const response = healthResponseSchema.parse({
      status: "ok",
      service: "api",
      timestamp: new Date().toISOString(),
      requestId: context.get("requestId"),
    });

    return context.json(response, 200);
  });

  const config = options.config;
  const projects = options.projects;
  const actorId = (request: Request) => {
    if (!config) throw new AppError("ACTOR_CONTEXT_UNAVAILABLE", "当前服务未配置身份上下文。", 503);
    try {
      return resolveActorId(config, request);
    } catch {
      throw new AppError("ACTOR_CONTEXT_UNAVAILABLE", "无法建立当前用户身份。", 401);
    }
  };

  // 项目列表是 Portfolio 的 HTTP 适配器：校验路径、建立 actor 上下文，再调用项目查询。
  app.get("/v1/workspaces/:workspaceId/projects", async (context) => {
    if (!projects) throw new AppError("PROJECTS_UNAVAILABLE", "项目服务暂不可用。", 503);
    const workspaceId = requestIdSchema.parse(context.req.param("workspaceId"));
    const result = await projects.listProjects({ workspaceId, actorId: actorId(context.req.raw) });
    return context.json(projectListResponseSchema.parse({ projects: result.map(serializeProject) }), 200);
  });

  // 创建项目只负责解析输入和映射已知失败，名称唯一性和管理员权限由项目模块负责。
  app.post("/v1/workspaces/:workspaceId/projects", async (context) => {
    if (!projects) throw new AppError("PROJECTS_UNAVAILABLE", "项目服务暂不可用。", 503);
    const workspaceId = requestIdSchema.parse(context.req.param("workspaceId"));
    const input = createProjectRequestSchema.parse(await context.req.json());
    const project = await projects.createProject({ workspaceId, actorId: actorId(context.req.raw), name: input.name });
    return context.json(projectResponseSchema.parse({ project: serializeProject(project) }), 201);
  });

  // 状态更新依赖 expectedVersion；过期请求由模块返回冲突而不会覆盖新状态。
  app.patch("/v1/projects/:projectId", async (context) => {
    if (!projects) throw new AppError("PROJECTS_UNAVAILABLE", "项目服务暂不可用。", 503);
    const projectId = requestIdSchema.parse(context.req.param("projectId"));
    const input = updateProjectRequestSchema.parse(await context.req.json());
    const project = await projects.updateProject({ projectId, actorId: actorId(context.req.raw), ...input });
    return context.json(projectResponseSchema.parse({ project: serializeProject(project) }), 200);
  });

  app.onError((error, context) => {
    // HTTP 适配层把已知失败映射为安全契约；未知异常只记录类型和 requestId，
    // 客户端永远拿不到堆栈、连接串或其他实现细节。
    const requestId = context.get("requestId");
    let code = "INTERNAL_ERROR";
    let message = "Internal server error.";
    let status: ContentfulStatusCode = 500;

    if (error instanceof ProjectError) {
      code = error.code;
      message = error.message;
      status = error.status;
    } else if (error instanceof AppError) {
      code = error.code;
      message = error.message;
      status = error.status;
    } else if (error instanceof HTTPException) {
      code = "HTTP_ERROR";
      status = error.status;
      message = "The request could not be completed.";
    } else if (error instanceof z.ZodError) {
      code = "VALIDATION_ERROR";
      message = "请求参数不符合要求。";
      status = 400;
    }

    if (!(error instanceof ProjectError) && !(error instanceof AppError) && !(error instanceof HTTPException) && !(error instanceof z.ZodError)) {
      console.error("[api] unhandled error", {
        requestId,
        error: error instanceof Error ? error.name : "UnknownError",
      });
    }

    const response = apiErrorSchema.parse({ code, message, requestId });
    return context.json(response, status);
  });

  return app;
}

function serializeProject(project: {
  id: string;
  workspaceId: string;
  name: string;
  status: "ACTIVE" | "ARCHIVED";
  version: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return { ...project, createdAt: project.createdAt.toISOString(), updatedAt: project.updatedAt.toISOString() };
}
