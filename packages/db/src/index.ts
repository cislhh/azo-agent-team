import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export { Prisma, PrismaClient } from "@prisma/client";
export type { MembershipRole, MembershipStatus, Project, ProjectStatus, Workspace } from "@prisma/client";
