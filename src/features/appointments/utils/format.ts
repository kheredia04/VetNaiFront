/**
 * Locale-independent formatting for appointment datetimes. The
 * backend stores naive wall-clock times; values are displayed exactly
 * as stored, without timezone conversion.
 */

/** "2026-12-29T10:00:00.000000Z" -> "2026-12-29 10:00". */
export function formatDateTime(value: string | null | undefined): string {
  return value ? value.slice(0, 16).replace('T', ' ') : '—';
}

/** Value accepted by <input type="datetime-local">. */
export function toDatetimeLocalValue(value: string | null | undefined): string {
  return value ? value.slice(0, 16) : '';
}
