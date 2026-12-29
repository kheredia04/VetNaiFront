import { describe, expect, it } from 'vitest';
import { contrastRatio, ensureAccessiblePrimary } from './color';

describe('contrastRatio', () => {
  it('computes the WCAG extremes', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 1);
  });

  it('reports the known sky-500 primary contrast', () => {
    expect(contrastRatio('#ffffff', '#0EA5E9')).toBeCloseTo(2.77, 1);
  });
});

describe('ensureAccessiblePrimary', () => {
  it('returns accessible colors unchanged', () => {
    expect(ensureAccessiblePrimary('#0369A1')).toBe('#0369A1');
    expect(ensureAccessiblePrimary('#2563EB')).toBe('#2563EB');
  });

  it('darkens sky-500 until white text meets AA', () => {
    const result = ensureAccessiblePrimary('#0EA5E9');

    expect(result).not.toBe('#0EA5E9');
    expect(contrastRatio(result, '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});
