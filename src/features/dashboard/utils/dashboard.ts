/**
 * Trend helpers for the dashboard KPI chips.
 */

export interface Trend {
  direction: 'up' | 'down' | 'flat';
  percent: number;
  label: string;
}

/**
 * Compares a current value against the previous period and returns a
 * direction plus a short comparison label (e.g. "+12% vs. previous 30 days"
 * or "No change vs. previous 30 days").
 */
export function calculateTrend(
  current: number,
  previous: number,
  periodLabel = 'previous 30 days',
): Trend {
  if (previous === 0 && current === 0) {
    return { direction: 'flat', percent: 0, label: `No change vs. ${periodLabel}` };
  }

  if (previous === 0) {
    return { direction: 'up', percent: 100, label: `New vs. ${periodLabel}` };
  }

  const percent = Math.round(((current - previous) / previous) * 100);

  if (percent === 0) {
    return { direction: 'flat', percent: 0, label: `No change vs. ${periodLabel}` };
  }

  const direction = percent > 0 ? 'up' : 'down';
  const sign = percent > 0 ? '+' : '';
  return { direction, percent, label: `${sign}${percent}% vs. ${periodLabel}` };
}

/** First name (or full first token) for the dashboard greeting. */
export function firstName(name: string | null | undefined): string {
  const value = (name ?? '').trim();
  return value ? value.split(/\s+/)[0] : 'there';
}
