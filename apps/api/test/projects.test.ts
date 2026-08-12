import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { MemoryProjectRepository } from "../src/modules/projects/memory-project-repository.js";
import { createProjectModule } from "../src/modules/projects/project-module.js";
import { loadConfig } from "../src/config.js";
import { projectListResponseSchema, projectResponseSchema, apiErrorSchema } from "@agent-team/contracts";

const workspaceId = "00000000-0000-4000-8000-000000000010";
const ownerId = "00000000-0000-4000-8000-000000000001";
const memberId = "00000000-0000-4000-8000-000000000002";

function testApp(repository = new MemoryProjectRepository()) {
  repository.addMembership(workspaceId, ownerId, "OWNER");
  repository.addMembership(workspaceId, memberId, "MEMBER");
  return { app: createApp({ config: loadConfig({ AUTH_MODE: "development", DEV_ACTOR_ID: ownerId }), projects: createProjectModule(repository) }), repository };
}

describe("项目模块与 Hono 路由", () => {
  it("只返回当前工作区的项目，并允许成员读取", async () => {
    const { app, repository } = testApp();
    const project = await repository.createProject({ workspaceId, actorId: ownerId, name: "交付计划" });
    const response = await app.request(`/v1/workspaces/${workspaceId}/projects`);
    const body = projectListResponseSchema.parse(await response.json());
    expect(response.status).toBe(200);
    expect(body.projects).toHaveLength(1);
    expect(body.projects[0].id).toBe(project.id);
  });

  it("创建同名项目返回稳定冲突", async () => {
    const { app } = testApp();
    const init = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "交付计划" }) };
    expect((await app.request(`/v1/workspaces/${workspaceId}/projects`, init)).status).toBe(201);
    const response = await app.request(`/v1/workspaces/${workspaceId}/projects`, init);
    const body = apiErrorSchema.parse(await response.json());
    expect(response.status).toBe(409);
    expect(body.code).toBe("PROJECT_NAME_CONFLICT");
  });

  it("拒绝普通成员创建项目", async () => {
    const repository = new MemoryProjectRepository();
    repository.addMembership(workspaceId, memberId, "MEMBER");
    const app = createApp({ config: loadConfig({ AUTH_MODE: "development", DEV_ACTOR_ID: memberId }), projects: createProjectModule(repository) });
    const response = await app.request(`/v1/workspaces/${workspaceId}/projects`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "不应创建" }) });
    const body = apiErrorSchema.parse(await response.json());
    expect(response.status).toBe(403);
    expect(body.code).toBe("WORKSPACE_ACCESS_DENIED");
  });

  it("用旧版本更新时返回冲突且不覆盖新状态", async () => {
    const { app } = testApp();
    const created = projectResponseSchema.parse(await (await app.request(`/v1/workspaces/${workspaceId}/projects`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "版本项目" }) })).json()).project;
    const first = await app.request(`/v1/projects/${created.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "ARCHIVED", expectedVersion: 1 }) });
    expect(first.status).toBe(200);
    const stale = await app.request(`/v1/projects/${created.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "ACTIVE", expectedVersion: 1 }) });
    const body = apiErrorSchema.parse(await stale.json());
    expect(stale.status).toBe(409);
    expect(body.code).toBe("PROJECT_VERSION_CONFLICT");
  });
});
