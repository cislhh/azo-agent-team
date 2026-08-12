import type { MembershipRole, MembershipStatus, ProjectStatus } from "@agent-team/db";
import type { ProjectRepository, ProjectRecord, MembershipRecord } from "./repository.js";

/** 仅供领域单元测试使用的确定性仓储，不会被生产启动路径引用。 */
export class MemoryProjectRepository implements ProjectRepository {
  readonly memberships = new Map<string, MembershipRecord>();
  readonly projects = new Map<string, ProjectRecord>();

  private key(workspaceId: string, actorId: string) { return `${workspaceId}:${actorId}`; }
  addMembership(workspaceId: string, actorId: string, role: MembershipRole, status: MembershipStatus = "ACTIVE") {
    this.memberships.set(this.key(workspaceId, actorId), { role, status });
  }
  async findMembership(input: { workspaceId: string; actorId: string }) { return this.memberships.get(this.key(input.workspaceId, input.actorId)) ?? null; }
  async listProjects(input: { workspaceId: string }) { return [...this.projects.values()].filter((project) => project.workspaceId === input.workspaceId); }
  async createProject(input: { workspaceId: string; actorId: string; name: string }) {
    if ([...this.projects.values()].some((project) => project.workspaceId === input.workspaceId && project.name === input.name)) throw new Error("PROJECT_NAME_CONFLICT");
    const now = new Date();
    const project: ProjectRecord = { id: crypto.randomUUID(), workspaceId: input.workspaceId, name: input.name, status: "ACTIVE", version: 1, createdAt: now, updatedAt: now };
    this.projects.set(project.id, project);
    return project;
  }
  async findProject(input: { projectId: string }) { return this.projects.get(input.projectId) ?? null; }
  async findProjectForActor(input: { projectId: string; actorId: string }) {
    const project = this.projects.get(input.projectId);
    if (!project) return null;
    const membership = this.memberships.get(this.key(project.workspaceId, input.actorId));
    return membership?.status === "ACTIVE" ? { project, membership } : null;
  }
  async updateProjectStatus(input: { projectId: string; expectedVersion: number; status: ProjectStatus }) {
    const project = this.projects.get(input.projectId);
    if (!project || project.version !== input.expectedVersion) return null;
    const updated = { ...project, status: input.status, version: project.version + 1, updatedAt: new Date() };
    this.projects.set(project.id, updated);
    return updated;
  }
}
