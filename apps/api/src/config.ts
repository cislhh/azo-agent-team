import { z } from "zod";

const environmentSchema = z.object({
  API_PORT: z.coerce.number().int().min(1).max(65_535).default(4_000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url().optional(),
  AUTH_MODE: z.enum(["development", "production"]).default("development"),
  DEV_ACTOR_ID: z.string().uuid().default("00000000-0000-4000-8000-000000000001"),
});

export type ApiConfig = z.infer<typeof environmentSchema>;

export function loadConfig(environment: NodeJS.ProcessEnv = process.env): ApiConfig {
  const config = environmentSchema.parse(environment);

  if (config.NODE_ENV === "production" && config.AUTH_MODE === "development") {
    throw new Error("AUTH_MODE=development is not allowed in production.");
  }
  if (config.NODE_ENV === "production" && !config.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production.");
  }

  return config;
}

export function resolveActorId(config: ApiConfig, request: Request): string {
  if (config.AUTH_MODE === "development") return config.DEV_ACTOR_ID;
  // 生产身份适配器尚未在本变更中引入；拒绝请求比接受可伪造 header 更安全。
  void request;
  throw new Error("PRODUCTION_ACTOR_UNAVAILABLE");
}
