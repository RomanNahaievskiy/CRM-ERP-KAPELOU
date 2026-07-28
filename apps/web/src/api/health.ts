import type { HealthResponse } from "@kapelou/shared";

export async function fetchHealth(
  signal?: AbortSignal,
): Promise<HealthResponse> {
  const response = await fetch("/api/health", {
    headers: { Accept: "application/json" },
    signal,
  });

  const payload = (await response.json()) as HealthResponse;
  if (!response.ok) {
    throw new Error("API або база даних зараз недоступні.");
  }
  return payload;
}
