import { describe, expect, it } from 'vitest';
import { calculateTrend, firstName } from './dashboard';

describe('calculateTrend', () => {
  it('reports a flat trend when both values are zero', () => {
    const trend = calculateTrend(0, 0);

    expect(trend.direction).toBe('flat');
    expect(trend.isNew).toBe(false);
  });

  it('reports an up trend with a positive percentage', () => {
    const trend = calculateTrend(150, 100);

    expect(trend.direction).toBe('up');
    expect(trend.percent).toBe(50);
    expect(trend.isNew).toBe(false);
  });

  it('reports a down trend with a negative percentage', () => {
    const trend = calculateTrend(80, 100);

    expect(trend.direction).toBe('down');
    expect(trend.percent).toBe(-20);
  });

  it('reports flat when the percentage rounds to zero', () => {
    const trend = calculateTrend(100.4, 100);

    expect(trend.direction).toBe('flat');
    expect(trend.percent).toBe(0);
  });

  it('reports new when the previous period was zero', () => {
    const trend = calculateTrend(40, 0);

    expect(trend.direction).toBe('up');
    expect(trend.isNew).toBe(true);
  });
});

describe('firstName', () => {
  it('returns the first token of a full name', () => {
    expect(firstName('Kevin Heredia')).toBe('Kevin');
  });

  it('falls back to "there" for empty names', () => {
    expect(firstName(null)).toBe('there');
    expect(firstName('   ')).toBe('there');
  });
});
