import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";

describe("API 配置边界", () => {
  it("校验有效的数据库地址并保留开发身份配置", () => {
    const config = loadConfig({ DATABASE_URL: "postgresql://planner:secret@localhost:5432/planner", DEV_ACTOR_ID: "00000000-0000-4000-8000-000000000001" });
    expect(config.DATABASE_URL).toContain("postgresql://");
    expect(config.AUTH_MODE).toBe("development");
  });

  it("禁止生产环境使用开发身份", () => {
    expect(() => loadConfig({ NODE_ENV: "production", AUTH_MODE: "development" })).toThrow("AUTH_MODE=development");
  });
});
