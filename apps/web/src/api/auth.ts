import { loginResponseSchema, type CurrentUser } from "@kapelou/contracts";

async function request(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  return fetch(`/api/auth${path}`, {
    ...init,
    credentials: "include",
    headers,
  });
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const response = await request("/session");
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("SESSION_REQUEST_FAILED");
  return loginResponseSchema.parse(await response.json()).user;
}

export async function login(email: string, password: string): Promise<CurrentUser> {
  let response: Response;
  try {
    response = await request("/login", { method: "POST", body: JSON.stringify({ email, password }) });
  } catch {
    throw new Error("LOGIN_REQUEST_FAILED");
  }
  if (response.status === 401) throw new Error("INVALID_CREDENTIALS");
  if (response.status === 429) throw new Error("TOO_MANY_ATTEMPTS");
  if (!response.ok) throw new Error("LOGIN_REQUEST_FAILED");
  return loginResponseSchema.parse(await response.json()).user;
}

export async function logout(): Promise<void> {
  const response = await request("/logout", { method: "POST" });
  if (!response.ok && response.status !== 204) throw new Error("LOGOUT_REQUEST_FAILED");
}

export async function requestPasswordReset(email: string): Promise<void> {
  let response: Response;
  try { response = await request("/password-reset/request", { method: "POST", body: JSON.stringify({ email }) }); }
  catch { throw new Error("RESET_REQUEST_FAILED"); }
  if (response.status === 429) throw new Error("TOO_MANY_ATTEMPTS");
  if (!response.ok) throw new Error("RESET_REQUEST_FAILED");
}

export async function confirmPasswordReset(token: string, password: string): Promise<void> {
  let response: Response;
  try { response = await request("/password-reset/confirm", { method: "POST", body: JSON.stringify({ token, password }) }); }
  catch { throw new Error("RESET_CONFIRM_FAILED"); }
  if (response.status === 400) throw new Error("INVALID_RESET_TOKEN");
  if (response.status === 429) throw new Error("TOO_MANY_ATTEMPTS");
  if (!response.ok) throw new Error("RESET_CONFIRM_FAILED");
}
