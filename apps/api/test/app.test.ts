import { describe, expect, it } from "vitest";
import { apiErrorSchema, healthResponseSchema } from "@agent-team/contracts";
import { AppError, createApp } from "../src/app.js";

const forwardedRequestId = "00000000-0000-4000-8000-000000000000";

describe("API boundary", () => {
  it("generates and correlates a request ID for health", async () => {
    const response = await createApp().request("/health");
    const body = healthResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(response.headers.get("X-Request-ID")).toBe(body.requestId);
  });

  it("preserves a valid forwarded request ID", async () => {
    const response = await createApp().request("/health", {
      headers: { "X-Request-ID": forwardedRequestId },
    });
    const body = healthResponseSchema.parse(await response.json());

    expect(body.requestId).toBe(forwardedRequestId);
    expect(response.headers.get("X-Request-ID")).toBe(forwardedRequestId);
  });

  it("replaces an invalid forwarded request ID", async () => {
    const response = await createApp().request("/health", {
      headers: { "X-Request-ID": "untrusted-value" },
    });
    const body = healthResponseSchema.parse(await response.json());

    expect(body.requestId).not.toBe("untrusted-value");
    expect(response.headers.get("X-Request-ID")).toBe(body.requestId);
  });

  it("maps expected errors to the shared safe contract", async () => {
    const app = createApp();
    app.get("/expected-error", () => {
      throw new AppError("PROJECT_NOT_FOUND", "Project not found.", 404);
    });

    const response = await app.request("/expected-error");
    const body = apiErrorSchema.parse(await response.json());

    expect(response.status).toBe(404);
    expect(body).toMatchObject({ code: "PROJECT_NOT_FOUND", message: "Project not found." });
  });

  it("maps unknown errors without exposing implementation details", async () => {
    const app = createApp();
    app.get("/unknown-error", () => {
      throw new Error("postgres://user:secret@example.invalid/internal");
    });

    const response = await app.request("/unknown-error");
    const body = apiErrorSchema.parse(await response.json());

    expect(response.status).toBe(500);
    expect(body.code).toBe("INTERNAL_ERROR");
    expect(body.message).not.toContain("postgres");
    expect(body.message).not.toContain("secret");
    expect(response.headers.get("X-Request-ID")).toBe(body.requestId);
  });
});
