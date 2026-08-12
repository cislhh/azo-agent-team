import {
  createProjectRequestSchema,
  projectListResponseSchema,
  projectResponseSchema,
  updateProjectRequestSchema,
  type CreateProjectRequest,
  type ProjectListResponse,
  type ProjectResponse,
  type UpdateProjectRequest,
} from "@agent-team/contracts";

const DEFAULT_API_ORIGIN = "http://localhost:4000";
const DEFAULT_WORKSPACE_ID = "00000000-0000-4000-8000-000000000010";

export type ProjectClientError = { code: string; message: string; status: number };

function apiOrigin() { return process.env.API_BASE_URL ?? DEFAULT_API_ORIGIN; }

async function request(input: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2_000);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch {
    throw { code: "API_UNAVAILABLE", message: "项目服务暂时不可用，请稍后重试。", status: 503 } satisfies ProjectClientError;
  } finally {
    clearTimeout(timeout);
  }
}

async function readResponse<T>(response: Response, parse: (value: unknown) => T): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = body && typeof body === "object" && "code" in body && "message" in body
      ? body as { code: string; message: string }
      : { code: "API_ERROR", message: "项目请求暂时无法完成。" };
    throw { code: error.code, message: error.message, status: response.status } satisfies ProjectClientError;
  }
  return parse(body);
}

/** Web 数据边界只调用 Hono 公开接口；网络和 API 错误会被 Portfolio 转成中文状态。 */
export async function listProjects(workspaceId = DEFAULT_WORKSPACE_ID): Promise<ProjectListResponse> {
  const response = await request(`${apiOrigin()}/v1/workspaces/${workspaceId}/projects`, { cache: "no-store", headers: { Accept: "application/json" } });
  return readResponse(response, (body) => projectListResponseSchema.parse(body));
}

export async function createProject(input: CreateProjectRequest, workspaceId = DEFAULT_WORKSPACE_ID): Promise<ProjectResponse> {
  const payload = createProjectRequestSchema.parse(input);
  const response = await request(`${apiOrigin()}/v1/workspaces/${workspaceId}/projects`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
  return readResponse(response, (body) => projectResponseSchema.parse(body));
}

export async function updateProject(projectId: string, input: UpdateProjectRequest): Promise<ProjectResponse> {
  const payload = updateProjectRequestSchema.parse(input);
  const response = await request(`${apiOrigin()}/v1/projects/${projectId}`, { method: "PATCH", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
  return readResponse(response, (body) => projectResponseSchema.parse(body));
}
