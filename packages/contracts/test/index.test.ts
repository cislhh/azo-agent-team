import { describe, expect, it } from "vitest";
import { apiErrorSchema, healthResponseSchema } from "../src/index.js";

describe("shared API contracts", () => {
  it("accepts the liveness response shape", () => {
    expect(
      healthResponseSchema.parse({
        status: "ok",
        service: "api",
        timestamp: "2026-08-12T00:00:00.000Z",
        requestId: "00000000-0000-4000-8000-000000000000",
      }),
    ).toMatchObject({ status: "ok", service: "api" });
  });

  it("accepts a stable safe error shape", () => {
    expect(
      apiErrorSchema.parse({
        code: "NOT_FOUND",
        message: "The requested resource was not found.",
        requestId: "00000000-0000-4000-8000-000000000000",
      }).code,
    ).toBe("NOT_FOUND");
  });
});
