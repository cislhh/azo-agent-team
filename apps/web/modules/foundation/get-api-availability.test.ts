import { describe, expect, it, vi } from "vitest";
import { getApiAvailability } from "./get-api-availability";

const validHealth = {
  status: "ok",
  service: "api",
  timestamp: "2026-08-12T00:00:00.000Z",
  requestId: "00000000-0000-4000-8000-000000000000",
};

describe("getApiAvailability", () => {
  it("returns online only for a valid shared health response", async () => {
    const fetchImplementation = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(validHealth), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await getApiAvailability({
      apiOrigin: "http://api.test:4000",
      fetchImplementation,
    });

    expect(result).toEqual({
      state: "online",
      service: "api",
      checkedAt: validHealth.timestamp,
      requestId: validHealth.requestId,
    });
    expect(fetchImplementation).toHaveBeenCalledWith(
      new URL("http://api.test:4000/health"),
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("returns unavailable for a non-success response", async () => {
    const result = await getApiAvailability({
      fetchImplementation: vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
    });

    expect(result).toEqual({ state: "unavailable" });
  });

  it("returns unavailable for a malformed response", async () => {
    const result = await getApiAvailability({
      fetchImplementation: vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: "ok" }), { status: 200 }),
      ),
    });

    expect(result).toEqual({ state: "unavailable" });
  });

  it("returns unavailable when the request fails", async () => {
    const result = await getApiAvailability({
      fetchImplementation: vi.fn().mockRejectedValue(new Error("connection refused")),
    });

    expect(result).toEqual({ state: "unavailable" });
  });
});
