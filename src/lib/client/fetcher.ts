import { translateApiError, type Language } from "@/lib/i18n/translations";

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(code: string, status: number) {
    super(translateApiError("en", code));
    this.status = status;
    this.code = code;
    this.name = "ApiError";
  }

  override get message(): string {
    let saved: string | null = null;
    try {
      saved = typeof window !== "undefined" ? window.localStorage.getItem("agrismart_lang") : null;
    } catch {
      // Storage can be unavailable in restricted browser contexts; default to English.
    }
    const language: Language = saved === "si" || saved === "ta" ? saved : "en";
    return translateApiError(language, this.code);
  }
}

export function apiErrorCodeForStatus(status: number): string {
  if (status === 401) return "ERR_UNAUTHORIZED";
  if (status === 403) return "ERR_FORBIDDEN";
  if (status === 404) return "ERR_NOT_FOUND";
  if (status === 409) return "ERR_CONFLICT";
  if (status === 413) return "ERR_PAYLOAD_TOO_LARGE";
  if (status === 429) return "ERR_RATE_LIMITED";
  if (status === 400 || status === 422) return "ERR_INVALID_INPUT";
  if (status === 503) return "ERR_SERVICE_UNAVAILABLE";
  if (status >= 500) return "ERR_SERVER_ERROR";
  return "ERR_REQUEST_FAILED";
}

export async function apiFetch<T = unknown>(
  url: string,
  init?: RequestInit
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      ...init,
    });
  } catch {
    throw new ApiError("ERR_REQUEST_FAILED", 0);
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    throw new ApiError(typeof json?.code === "string" ? json.code : apiErrorCodeForStatus(res.status), res.status);
  }
  return (json?.data !== undefined ? json.data : json) as T;
}

export const swrFetcher = <T = unknown>(url: string) => apiFetch<T>(url);
