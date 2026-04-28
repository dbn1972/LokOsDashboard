/**
 * API client for the Lakhpati Didi FastAPI backend.
 * Base URL is configured via VITE_API_BASE_URL env var.
 * Falls back to the MSW mock base URL in development.
 * Attaches JWT Bearer token from localStorage when available.
 */

const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL ?? 'https://api.lakhpatididi.gov.in/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('lakhpati_auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });
  }

  const res = await fetch(url.toString(), {
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
  });

  const json = await res.json();

  if (!res.ok) {
    const err = json?.error ?? {};
    throw new ApiError(res.status, err.code ?? 'UNKNOWN_ERROR', err.message ?? 'Request failed', err.details);
  }

  return json as T;
}

export const api = { request };
