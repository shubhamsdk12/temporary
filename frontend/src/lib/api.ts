const DEFAULT_API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:8000";
const API_BASE_URL_STORAGE_KEY = "aegis.apiBaseUrl";

export interface ChatApiRequest {
  question: string;
  session_id?: string | null;
  analysis_context?: unknown;
}

export interface ChatApiResponse {
  session_id: string;
  answer: string;
  evidence_citations: string[];
}

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return DEFAULT_API_BASE_URL;
  }

  return normalizeBaseUrl(window.localStorage.getItem(API_BASE_URL_STORAGE_KEY) || DEFAULT_API_BASE_URL);
}

export function setApiBaseUrl(url: string): string {
  const normalized = normalizeBaseUrl(url) || DEFAULT_API_BASE_URL;

  if (typeof window !== "undefined") {
    window.localStorage.setItem(API_BASE_URL_STORAGE_KEY, normalized);
  }

  return normalized;
}

export function resetApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(API_BASE_URL_STORAGE_KEY);
  }

  return DEFAULT_API_BASE_URL;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  return parseResponse<T>(response);
}

export async function getApiHealth(): Promise<{ status: string }> {
  return requestApi<{ status: string }>("/health", {
    method: "GET",
  });
}

export async function createChat(request: ChatApiRequest): Promise<ChatApiResponse> {
  return requestApi<ChatApiResponse>("/chat", {
    method: "POST",
    body: JSON.stringify(request),
  });
}
