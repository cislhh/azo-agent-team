import { healthResponseSchema } from "@agent-team/contracts";

const DEFAULT_API_ORIGIN = "http://localhost:4000";
const DEFAULT_TIMEOUT_MS = 1_500;

type FetchImplementation = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

export type ApiAvailability =
  | {
      state: "online";
      service: "api";
      checkedAt: string;
      requestId: string;
    }
  | {
      state: "unavailable";
    };

type GetApiAvailabilityOptions = {
  apiOrigin?: string;
  fetchImplementation?: FetchImplementation;
  timeoutMs?: number;
};

export async function getApiAvailability(
  options: GetApiAvailabilityOptions = {},
): Promise<ApiAvailability> {
  // 基础设施模块只负责读取 API 存活状态；网络、超时和坏响应都降级为
  // unavailable，避免把部署细节或内部异常泄露到产品页面。
  const apiOrigin = options.apiOrigin ?? process.env.API_BASE_URL ?? DEFAULT_API_ORIGIN;
  const fetchImplementation = options.fetchImplementation ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  let healthUrl: URL;

  try {
    healthUrl = new URL("/health", apiOrigin);
  } catch {
    return { state: "unavailable" };
  }

  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), timeoutMs);

  try {
    const response = await fetchImplementation(healthUrl, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: abortController.signal,
    });

    if (!response.ok) {
      return { state: "unavailable" };
    }

    const parsed = healthResponseSchema.safeParse(await response.json());

    if (!parsed.success) {
      return { state: "unavailable" };
    }

    return {
      state: "online",
      service: parsed.data.service,
      checkedAt: parsed.data.timestamp,
      requestId: parsed.data.requestId,
    };
  } catch {
    return { state: "unavailable" };
  } finally {
    clearTimeout(timeout);
  }
}
