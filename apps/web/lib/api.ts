import type { ApiError } from '@juntos/shared';
import { createClient } from '@/lib/supabase/client';

export class ApiRequestError extends Error {
  constructor(
    public status: number,
    public payload: ApiError,
  ) {
    super(payload.message);
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (data.session?.access_token)
    headers.set('Authorization', `Bearer ${data.session.access_token}`);
  const response = await fetch(`/api/backend${path}`, { ...init, headers, cache: 'no-store' });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiRequestError(response.status, {
      code: payload.code ?? 'REQUEST_FAILED',
      message: payload.message ?? 'No pudimos completar la solicitud.',
      requestId: payload.requestId ?? response.headers.get('x-request-id') ?? 'unknown',
      fieldErrors: payload.fieldErrors,
    });
  }
  return payload as T;
}
