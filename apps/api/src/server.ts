import { serve } from "@hono/node-server";
import { prisma } from "@agent-team/db";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { PrismaProjectRepository } from "./modules/projects/prisma-project-repository.js";
import { createProjectModule } from "./modules/projects/project-module.js";

const config = loadConfig();
if (!config.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to start the API server.");
}
const app = createApp({
  config,
  projects: createProjectModule(new PrismaProjectRepository(prisma)),
});

serve(
  {
    fetch: app.fetch,
    port: config.API_PORT,
  },
  (info) => {
    console.log(`[api] listening on http://localhost:${info.port}`);
  },
);
