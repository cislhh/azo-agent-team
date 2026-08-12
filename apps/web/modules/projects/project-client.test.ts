import { describe, expect, it, vi } from "vitest";
import { listProjects } from "./project-client";

describe("项目 Web 数据边界", () => {
  it("解析 Hono 项目列表契约", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ projects: [] }), { status: 200 })));
    await expect(listProjects("00000000-0000-4000-8000-000000000010")).resolves.toEqual({ projects: [] });
  });

  it("把 API 错误转换为稳定客户端错误", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: "WORKSPACE_ACCESS_DENIED", message: "你没有访问该工作区的权限。", requestId: "00000000-0000-4000-8000-000000000000" }), { status: 403 })));
    await expect(listProjects()).rejects.toMatchObject({ code: "WORKSPACE_ACCESS_DENIED", status: 403 });
  });
});
