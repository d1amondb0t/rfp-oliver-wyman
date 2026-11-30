import type { ApiResult, FieldErrors } from "./types";

type ErrorBody = { error?: string; errors?: { field: string; message: string }[] };

export function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  return send<T>(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

export function postForm<T>(url: string, form: FormData): Promise<ApiResult<T>> {
  return send<T>(url, { method: "POST", body: form });
}

async function send<T>(url: string, init: RequestInit): Promise<ApiResult<T>> {
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (response.ok) return { ok: true, data: body as T };
  const { error, errors = [] } = body as ErrorBody;
  return {
    ok: false,
    error: error ?? `Request failed with status ${response.status}`,
    fieldErrors: Object.fromEntries(errors.map(({ field, message }) => [field, message])) as FieldErrors,
  };
}
