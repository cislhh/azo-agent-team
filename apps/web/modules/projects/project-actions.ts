"use server";

import type { ProjectSummary } from "@agent-team/contracts";
import { createProject, updateProject, type ProjectClientError } from "./project-client";

export type ProjectActionResult = { ok: true; project: ProjectSummary } | { ok: false; error: ProjectClientError };

/** Server Action 是 Web 写入边界；浏览器不接触 API 地址、身份配置或数据库。 */
export async function createProjectAction(name: string): Promise<ProjectActionResult> {
  try { return { ok: true, project: (await createProject({ name })).project }; }
  catch (error) { return { ok: false, error: error as ProjectClientError }; }
}

export async function updateProjectAction(projectId: string, status: "ACTIVE" | "ARCHIVED", expectedVersion: number): Promise<ProjectActionResult> {
  try { return { ok: true, project: (await updateProject(projectId, { status, expectedVersion })).project }; }
  catch (error) { return { ok: false, error: error as ProjectClientError }; }
}
