import { getRevisorEndpoints } from "./revisor-endpoints.js";

const { apiUrl, appUrl } = getRevisorEndpoints(import.meta.env?.MODE);

export const signInUrl = new URL("auth", appUrl).href;
export const libraryUrl = new URL("problems", appUrl).href;

export class SignInRequiredError extends Error {}
export class RevisorUnavailableError extends Error {}
export class ProblemMetadataError extends Error {}

function getProblemId(item) {
  const id = item?.id;
  if (typeof id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) {
    return null;
  }
  return id;
}

export function getProblemEditUrl(id) {
  return new URL(`edit/${id}`, appUrl).href;
}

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

async function authenticatedRequest(path, options, acceptedStatuses = []) {
  let response = await request(path, options);
  if (response.status === 401) {
    const refresh = await request("auth/refresh-token", { method: "POST" });
    if (refresh.status === 401) throw new SignInRequiredError();
    if (!refresh.ok) throw new Error(`Could not refresh the Revisor session (${refresh.status}).`);
    response = await request(path, options);
  }

  if (response.status === 401) throw new SignInRequiredError();
  if (!response.ok && !acceptedStatuses.includes(response.status)) {
    throw new Error(`Revisor request failed (${response.status}).`);
  }
  return response;
}

export async function findSavedProblem(problemUrl) {
  const query = new URLSearchParams({ platform_url: problemUrl });
  const response = await authenticatedRequest(`revision-items/lookup?${query}`);
  const item = await response.json();
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new Error("Invalid problem lookup response.");
  }
  if (item.id == null) return null;
  const id = getProblemId(item);
  if (!id) throw new Error("Invalid saved problem ID.");
  return id;
}

async function submitProblemUrl(method, problemUrl, acceptedStatus) {
  const response = await authenticatedRequest("revision-items/from-url", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ platform_url: problemUrl }),
  }, [acceptedStatus, 422, 502]);
  if (response.status === 422 || response.status === 502) {
    const error = await response.json().catch(() => null);
    const reason = typeof error?.reason === "string" ? error.reason : "Couldn’t fetch the problem from LeetCode. Try again.";
    throw new ProblemMetadataError(reason);
  }
  return response;
}

export async function createProblem(problemUrl) {
  const response = await submitProblemUrl("POST", problemUrl, 409);

  const item = await response.json().catch(() => null);
  const id = getProblemId(item);
  if (response.status === 409) {
    if (!id) throw new Error("Missing saved problem ID.");
    return { duplicate: true, id };
  }

  return { duplicate: false, id };
}

export async function updateProblemMetadata(problemUrl) {
  const response = await submitProblemUrl("PATCH", problemUrl, 404);

  return response.status !== 404;
}
