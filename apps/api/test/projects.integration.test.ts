import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { prisma } from "@agent-team/db";
import { createProjectModule } from "../src/modules/projects/project-module.js";
import { PrismaProjectRepository } from "../src/modules/projects/prisma-project-repository.js";

const runIntegration = Boolean(process.env.DATABASE_URL);
const workspaceId = "00000000-0000-4000-8000-000000000011";
const actorId = "00000000-0000-4000-8000-000000000012";

describe.skipIf(!runIntegration)("PostgreSQL 项目集成", () => {
  const module = createProjectModule(new PrismaProjectRepository(prisma));

  beforeAll(async () => {
    await prisma.workspace.create({ data: { id: workspaceId, name: "集成测试工作区" } });
    await prisma.membership.create({ data: { workspaceId, actorId, role: "OWNER" } });
  });

  afterAll(async () => {
    await prisma.workspace.delete({ where: { id: workspaceId } });
    await prisma.$disconnect();
  });

  it("隔离工作区并使用数据库唯一约束", async () => {
    const project = await module.createProject({ workspaceId, actorId, name: "唯一项目" });
    await expect(module.createProject({ workspaceId, actorId, name: "唯一项目" })).rejects.toMatchObject({ code: "PROJECT_NAME_CONFLICT" });
    expect((await module.listProjects({ workspaceId, actorId })).map((item) => item.id)).toEqual([project.id]);
  });

  it("并发更新只允许一个版本条件成功", async () => {
    const project = await module.createProject({ workspaceId, actorId, name: "并发项目" });
    const results = await Promise.allSettled([
      module.updateProject({ projectId: project.id, actorId, status: "ARCHIVED", expectedVersion: 1 }),
      module.updateProject({ projectId: project.id, actorId, status: "ARCHIVED", expectedVersion: 1 }),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
  });
});
