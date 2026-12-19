import type { ApiResponse } from "@/types";

/**
 * Thin browser-side fetch wrapper for calling EvalAI's secure server API routes.
 * Database credentials are never imported or exposed in client code.
 */
export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options?.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...options?.headers,
      },
      cache: "no-store",
    });

    const json = (await response.json()) as ApiResponse<T>;
    if (!response.ok) {
      return {
        success: false,
        error: json.error ?? `Request failed (${response.status}).`,
      };
    }
    return json;
  } catch {
    return {
      success: false,
      error: "Network error while contacting the EvalAI server.",
    };
  }
}

export async function apiGet<T>(url: string): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { method: "GET" });
}

export async function apiPost<T>(
  url: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, {
    method: "POST",
    body: body instanceof FormData ? body : JSON.stringify(body),
  });
}

export async function apiPatch<T>(
  url: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function apiPut<T>(
  url: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function apiDelete<T>(url: string): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { method: "DELETE" });
}
