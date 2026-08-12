import type { MembershipRole, MembershipStatus, Project, ProjectStatus } from "@agent-team/db";

export type ProjectRecord = Pick<
  Project,
  "id" | "workspaceId" | "name" | "status" | "version" | "createdAt" | "updatedAt"
>;

export type MembershipRecord = {
  role: MembershipRole;
  status: MembershipStatus;
};

/** 项目领域唯一的数据端口；领域规则通过该端口与数据库实现解耦。 */
export interface ProjectRepository {
  findMembership(input: { workspaceId: string; actorId: string }): Promise<MembershipRecord | null>;
  listProjects(input: { workspaceId: string }): Promise<ProjectRecord[]>;
  createProject(input: {
    workspaceId: string;
    actorId: string;
    name: string;
  }): Promise<ProjectRecord>;
  findProject(input: { projectId: string }): Promise<ProjectRecord | null>;
  findProjectForActor(input: { projectId: string; actorId: string }): Promise<{ project: ProjectRecord; membership: MembershipRecord } | null>;
  updateProjectStatus(input: {
    projectId: string;
    expectedVersion: number;
    status: ProjectStatus;
  }): Promise<ProjectRecord | null>;
}
