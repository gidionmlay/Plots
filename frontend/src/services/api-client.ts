import { env } from "@/config/env";
import type { ApiHealthStatus } from "@/types/plot";

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

interface RequestOptions extends Omit<RequestInit, "headers"> {
  locale?: "en" | "sw";
  headers?: Record<string, string>;
}

/**
 * Centralized HTTP client for Ardhi Market backend API communication.
 * All backend requests must flow through this client rather than raw fetch calls in components.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { locale = "en", headers = {}, ...rest } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${env.apiBaseUrl}${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: {
        Accept: "application/json",
        "Accept-Language": locale,
        ...(rest.body ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the Ardhi Market API server.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (!response.ok) {
    let message = `API request failed with status ${response.status}.`;
    let code = "HTTP_ERROR";
    try {
      const errorBody = (await response.json()) as {
        error?: { code?: string; message?: string };
      };
      if (errorBody.error?.message) {
        message = errorBody.error.message;
      }
      if (errorBody.error?.code) {
        code = errorBody.error.code;
      }
    } catch {
      // Preserve fallback message when response body is not JSON.
    }
    throw new ApiClientError(message, response.status, code);
  }

  return (await response.json()) as T;
}

export function fetchApiHealth(): Promise<ApiHealthStatus> {
  return apiRequest<ApiHealthStatus>("/api/health/");
}

