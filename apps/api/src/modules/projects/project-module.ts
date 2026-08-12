import type { ProjectStatus } from "@agent-team/contracts";
import { ProjectError } from "./errors.js";
import type { ProjectRepository, ProjectRecord } from "./repository.js";

export type ProjectModule = {
  listProjects(input: { workspaceId: string; actorId: string }): Promise<ProjectRecord[]>;
  createProject(input: { workspaceId: string; actorId: string; name: string }): Promise<ProjectRecord>;
  updateProject(input: {
    projectId: string;
    actorId: string;
    status: ProjectStatus;
    expectedVersion: number;
  }): Promise<ProjectRecord>;
};

function canManage(role: string): boolean {
  return role === "OWNER" || role === "ADMIN";
}

async function requireMembership(repository: ProjectRepository, workspaceId: string, actorId: string) {
  const membership = await repository.findMembership({ workspaceId, actorId });
  if (!membership || membership.status !== "ACTIVE") {
    throw new ProjectError("WORKSPACE_ACCESS_DENIED", "你没有访问该工作区的权限。", 403);
  }
  return membership;
}

/** 项目模块拥有授权、状态转换与并发规则；调用方不得绕过这些公开命令直接写仓储。 */
export function createProjectModule(repository: ProjectRepository): ProjectModule {
  return {
    async listProjects({ workspaceId, actorId }) {
      await requireMembership(repository, workspaceId, actorId);
      return repository.listProjects({ workspaceId });
    },

    async createProject({ workspaceId, actorId, name }) {
      const membership = await requireMembership(repository, workspaceId, actorId);
      if (!canManage(membership.role)) {
        throw new ProjectError("WORKSPACE_ACCESS_DENIED", "只有工作区管理员可以创建项目。", 403);
      }
      try {
        return await repository.createProject({ workspaceId, actorId, name });
      } catch (error) {
        if (error instanceof Error && error.message === "PROJECT_NAME_CONFLICT") {
          throw new ProjectError("PROJECT_NAME_CONFLICT", "该工作区中已经存在同名项目。", 409);
        }
        throw error;
      }
    },

    async updateProject({ projectId, actorId, status, expectedVersion }) {
      // 先在数据边界内联合检查 active membership，避免通过 404/403 差异泄露项目存在性。
      const access = await repository.findProjectForActor({ projectId, actorId });
      if (!access) throw new ProjectError("WORKSPACE_ACCESS_DENIED", "你没有访问该项目的权限。", 403);
      const { project, membership } = access;
      if (!canManage(membership.role)) {
        throw new ProjectError("WORKSPACE_ACCESS_DENIED", "只有工作区管理员可以更新项目。", 403);
      }
      if (project.status === status) {
        throw new ProjectError("PROJECT_INVALID_TRANSITION", "项目已经处于该状态。", 422);
      }
      const updated = await repository.updateProjectStatus({ projectId, expectedVersion, status });
      if (!updated) {
        throw new ProjectError("PROJECT_VERSION_CONFLICT", "项目已被其他请求更新，请刷新后重试。", 409);
      }
      return updated;
    },
  };
}
