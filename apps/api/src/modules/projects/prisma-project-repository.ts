import { Prisma, type PrismaClient } from "@agent-team/db";
import type { ProjectStatus } from "@agent-team/contracts";
import type { ProjectRepository } from "./repository.js";

function toRecord(project: Prisma.ProjectGetPayload<object>) {
  return {
    id: project.id,
    workspaceId: project.workspaceId,
    name: project.name,
    status: project.status,
    version: project.version,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

/** Prisma 适配器是唯一直接读取业务表的实现；唯一约束和版本条件由数据库原子保证。 */
export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly client: PrismaClient) {}

  async findMembership(input: { workspaceId: string; actorId: string }) {
    return this.client.membership.findUnique({
      where: { workspaceId_actorId: input },
      select: { role: true, status: true },
    });
  }

  async listProjects(input: { workspaceId: string }) {
    const projects = await this.client.project.findMany({
      where: { workspaceId: input.workspaceId },
      orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    });
    return projects.map(toRecord);
  }

  async createProject(input: { workspaceId: string; actorId: string; name: string }) {
    try {
      const project = await this.client.project.create({
        data: { workspaceId: input.workspaceId, createdById: input.actorId, name: input.name },
      });
      return toRecord(project);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new Error("PROJECT_NAME_CONFLICT");
      }
      throw error;
    }
  }

  async findProject(input: { projectId: string }) {
    const project = await this.client.project.findUnique({ where: { id: input.projectId } });
    return project ? toRecord(project) : null;
  }

  async findProjectForActor(input: { projectId: string; actorId: string }) {
    const project = await this.client.project.findFirst({
      where: { id: input.projectId, workspace: { memberships: { some: { actorId: input.actorId, status: "ACTIVE" } } } },
    });
    if (!project) return null;
    const membership = await this.findMembership({ workspaceId: project.workspaceId, actorId: input.actorId });
    return membership ? { project: toRecord(project), membership } : null;
  }

  async updateProjectStatus(input: { projectId: string; expectedVersion: number; status: ProjectStatus }) {
    const result = await this.client.project.updateMany({
      where: { id: input.projectId, version: input.expectedVersion },
      data: { status: input.status, version: { increment: 1 } },
    });
    if (result.count === 0) return null;
    return this.findProject({ projectId: input.projectId });
  }
}
