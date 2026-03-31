import { HttpErrorResponse } from '@angular/common/http';

/**
 * Turns Spring / API error bodies into a single user-visible string.
 * Supports:
 * - Domain JSON: `{ error, code?, relatedType?, missingIds? }`
 * - Bean validation map: `{ fieldName: "message", ... }`
 */
export function parseApiErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    return formatHttpError(err);
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'An unexpected error occurred.';
}

function formatHttpError(err: HttpErrorResponse): string {
  const body: unknown = err.error;

  if (body == null || body === '') {
    return fallbackForStatus(err.status, err.statusText);
  }

  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (isErrorBodyRecord(parsed)) {
          return formatJsonBody(parsed);
        }
        return trimmed;
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }

  if (isErrorBodyRecord(body)) {
    return formatJsonBody(body);
  }

  return fallbackForStatus(err.status, err.statusText);
}

function isErrorBodyRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function formatJsonBody(body: Record<string, unknown>): string {
  const errMsg = body['error'];
  if (typeof errMsg === 'string' && errMsg.length > 0) {
    let out = errMsg;
    const code = body['code'];
    if (typeof code === 'string' && code.length > 0) {
      out += ` [${code}]`;
    }
    const missing = body['missingIds'];
    if (Array.isArray(missing) && missing.length > 0) {
      const related = body['relatedType'];
      const label = typeof related === 'string' ? related : 'entity';
      out += ` — missing ${label} id(s): ${missing.map(String).join(', ')}`;
    }
    return out;
  }

  const fieldMessages = Object.entries(body)
    .filter(
      ([k, v]) =>
        typeof v === 'string' &&
        !['timestamp', 'path', 'status', 'trace'].includes(k),
    )
    .map(([k, v]) => `${k}: ${v as string}`);

  if (fieldMessages.length > 0) {
    return fieldMessages.join(' · ');
  }

  try {
    return JSON.stringify(body);
  } catch {
    return 'Invalid error response';
  }
}

function fallbackForStatus(status: number, statusText: string): string {
  if (status === 0) {
    return 'Network error — is the backend running?';
  }
  if (status === 404) {
    return 'Not found (404).';
  }
  if (status === 409) {
    return 'Conflict (409) — resource already exists or state conflict.';
  }
  if (status >= 500) {
    return `Server error (${status}).`;
  }
  return statusText ? `${statusText} (${status})` : `Request failed (${status})`;
}
