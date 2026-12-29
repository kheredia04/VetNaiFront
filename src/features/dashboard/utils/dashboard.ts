/**
 * Trend helpers for the dashboard KPI chips.
 */

export interface Trend {
  direction: 'up' | 'down' | 'flat';
  percent: number;
  /** True when the previous period was zero and the current one is not. */
  isNew: boolean;
}

/**
 * Compares a current value against the previous period. The label is
 * built by the caller with the active locale (see the i18n dictionary).
 */
export function calculateTrend(current: number, previous: number): Trend {
  if (previous === 0 && current === 0) {
    return { direction: 'flat', percent: 0, isNew: false };
  }

  if (previous === 0) {
    return { direction: 'up', percent: 100, isNew: true };
  }

  const percent = Math.round(((current - previous) / previous) * 100);

  if (percent === 0) {
    return { direction: 'flat', percent: 0, isNew: false };
  }

  return { direction: percent > 0 ? 'up' : 'down', percent, isNew: false };
}

/** First name (or full first token) for the dashboard greeting. */
export function firstName(name: string | null | undefined): string {
  const value = (name ?? '').trim();
  return value ? value.split(/\s+/)[0] : 'there';
}
