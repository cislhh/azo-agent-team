import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppShell } from "./app-shell";

describe("统一应用壳层", () => {
  it("提供固定导航、系统状态和统一内容容器", () => {
    const markup = renderToStaticMarkup(
      <AppShell
        apiAvailability={{
          state: "online",
          service: "api",
          checkedAt: "2026-08-12T00:00:00.000Z",
          requestId: "00000000-0000-4000-8000-000000000000",
        }}
      >
        <div data-testid="route-content">路由内容</div>
      </AppShell>,
    );

    expect(markup).toContain("资源规划");
    expect(markup).toContain("工作区导航");
    expect(markup).toContain("API 在线");
    expect(markup).toContain('class="min-w-0 px-4 py-6');
    expect(markup).toContain("route-content");
  });
});
