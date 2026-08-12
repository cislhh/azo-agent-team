import type { ContentfulStatusCode } from "hono/utils/http-status";

/** 项目模块的可预期失败；HTTP 层只依赖这些稳定码，不读取 Prisma 细节。 */
export class ProjectError extends Error {
  constructor(
    public readonly code:
    | "WORKSPACE_ACCESS_DENIED"
    | "PROJECT_NOT_FOUND"
    | "PROJECT_NAME_CONFLICT"
    | "PROJECT_VERSION_CONFLICT"
    | "PROJECT_INVALID_TRANSITION",
    message: string,
    public readonly status: ContentfulStatusCode = 409,
  ) {
    super(message);
    this.name = "ProjectError";
  }
}
