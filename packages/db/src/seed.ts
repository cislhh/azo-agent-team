import { prisma } from "./index.js";

const workspaceId = "00000000-0000-4000-8000-000000000010";
const actorId = process.env.DEV_ACTOR_ID ?? "00000000-0000-4000-8000-000000000001";

/** 仅用于显式本地开发初始化；生产环境不得把 seed 当成身份或授权机制。 */
async function main() {
  await prisma.workspace.upsert({ where: { id: workspaceId }, update: {}, create: { id: workspaceId, name: "默认工作区" } });
  await prisma.membership.upsert({ where: { workspaceId_actorId: { workspaceId, actorId } }, update: { role: "OWNER", status: "ACTIVE" }, create: { workspaceId, actorId, role: "OWNER", status: "ACTIVE" } });
}

main().finally(() => prisma.$disconnect());
