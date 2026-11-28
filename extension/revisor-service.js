import { getRevisorEndpoints } from "./revisor-endpoints.js";

const { apiUrl, appUrl } = getRevisorEndpoints(import.meta.env?.MODE);

export const signInUrl = new URL("auth", appUrl).href;
export const libraryUrl = new URL("problems", appUrl).href;

export class SignInRequiredError extends Error {}
export class RevisorUnavailableError extends Error {}

async function request(path, options) {
  const response = await fetch(new URL(path, apiUrl), {
    ...options,
    credentials: "include",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });

  if (response.status === 404 && response.headers.get("x-railway-fallback") === "true") {
    throw new RevisorUnavailableError();
  }
  return response;
}

async function authenticatedRequest(path, options) {
  let response = await request(path, options);
  if (response.status === 401) {
    const refresh = await request("auth/refresh-token", { method: "POST" });
    if (refresh.status === 401) throw new SignInRequiredError();
    if (!refresh.ok) throw new Error(`Could not refresh the Revisor session (${refresh.status}).`);
    response = await request(path, options);
  }

  if (response.status === 401) throw new SignInRequiredError();
  if (!response.ok) throw new Error(`Revisor request failed (${response.status}).`);
  return response;
}

export async function checkSession() {
  await authenticatedRequest("auth/session");
}

export async function createProblem(problem) {
  const response = await authenticatedRequest("revision-items/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: problem.title, platform_url: problem.url }),
  });

  const item = await response.json().catch(() => null);
  const id = item?.id;
  if (typeof id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) {
    return null;
  }

  return new URL(`edit/${id}`, appUrl).href;
}
