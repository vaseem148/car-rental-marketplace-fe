// Browser API client. Calls same-origin /api/* (proxied to the FastAPI service by next.config.ts),
// keeps the access token in memory only and refreshes it through the httpOnly cookie.
import type { ApiErrorBody, AuthSession } from './types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type SessionListener = (session: AuthSession | null) => void;

let accessToken: string | null = null;
let refreshing: Promise<AuthSession | null> | null = null;
const listeners = new Set<SessionListener>();

export function onSessionChange(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function applySession(session: AuthSession | null): void {
  accessToken = session?.accessToken ?? null;
  listeners.forEach((listener) => listener(session));
}

/**
 * Exchanges the refresh cookie for a new access token. Concurrent callers (parallel 401s,
 * React Strict Mode effects) share one request: the API rotates the refresh token on every use
 * and treats a replayed one as theft (outside a short grace window for parallel tabs).
 */
export function refreshSession(): Promise<AuthSession | null> {
  refreshing ??= requestRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function requestRefresh(): Promise<AuthSession | null> {
  const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' });
  const session = res.ok ? ((await res.json()) as AuthSession) : null;
  applySession(session);
  return session;
}

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON-serialised, except Blob/File bodies, which are sent raw with their own content type. */
  body?: unknown;
  query?: Query;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, headers = {}, signal } = options;
  const url = `/api${path}${toQueryString(query)}`;
  const isBlob = typeof Blob !== 'undefined' && body instanceof Blob;

  const send = () =>
    fetch(url, {
      method,
      signal,
      credentials: 'same-origin',
      headers: {
        ...(body === undefined
          ? {}
          : { 'Content-Type': isBlob ? (body as Blob).type : 'application/json' }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : isBlob ? (body as Blob) : JSON.stringify(body),
    });

  let res = await send();
  // An expired access token: refresh once and replay the request.
  if (res.status === 401 && accessToken && !path.startsWith('/auth/')) {
    if (await refreshSession()) res = await send();
  }
  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

async function toApiError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => null)) as Partial<ApiErrorBody> | null;
  const error = body?.error;
  return new ApiError(
    res.status,
    error?.code ?? 'HTTP_ERROR',
    error?.message ?? res.statusText,
    error?.details ?? null,
  );
}

export function toQueryString(query?: Query): string {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** A fresh key per user action; retries of the same action reuse it (see the API README). */
export const newIdempotencyKey = (): string => crypto.randomUUID();
