import { z } from "zod";

export const requestIdSchema = z.string().uuid();

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("api"),
  timestamp: z.string().datetime(),
  requestId: requestIdSchema,
});

export const apiErrorSchema = z.object({
  code: z.string().regex(/^[A-Z0-9_]+$/),
  message: z.string().min(1),
  requestId: requestIdSchema,
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;

export const projectStatusSchema = z.enum(["ACTIVE", "ARCHIVED"]);
export const projectRoleSchema = z.enum(["OWNER", "ADMIN", "MEMBER"]);

export const projectSummarySchema = z.object({
  id: requestIdSchema,
  workspaceId: requestIdSchema,
  name: z.string().min(1),
  status: projectStatusSchema,
  version: z.number().int().positive(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const projectListResponseSchema = z.object({
  projects: z.array(projectSummarySchema),
});

export const projectResponseSchema = z.object({
  project: projectSummarySchema,
});

export const createProjectRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const updateProjectRequestSchema = z.object({
  status: projectStatusSchema,
  expectedVersion: z.number().int().positive(),
});

export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type ProjectSummary = z.infer<typeof projectSummarySchema>;
export type ProjectListResponse = z.infer<typeof projectListResponseSchema>;
export type ProjectResponse = z.infer<typeof projectResponseSchema>;
export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectRequestSchema>;
