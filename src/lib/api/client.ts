// In the browser every call is relative, so it goes to this app's own origin and is
// proxied to the backend by the rewrite in next.config.ts — that keeps the session cookie
// first-party. Server-side fetches never pass through that rewrite (they don't go over the
// frontend's HTTP layer), so they address the backend directly and forward the incoming
// request's cookies by hand, since Node's fetch has no cookie jar.
const isServer = typeof window === "undefined";
const SERVER_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8090";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string>,
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function forwardedCookies(): Promise<Record<string, string>> {
  const { cookies } = await import("next/headers");
  return { cookie: (await cookies()).toString() };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(isServer ? `${SERVER_ORIGIN}${path}` : path, {
    ...init,
    cache: "no-store",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(isServer ? await forwardedCookies() : {}),
      ...init?.headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await response.json().catch(() => undefined);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      body?.message ?? `Request failed with status ${response.status}`,
      body?.errors,
    );
  }

  return body as T;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
