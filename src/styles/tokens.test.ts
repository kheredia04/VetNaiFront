import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/lib/color';
import globalsCss from './globals.css?raw';
import variablesCss from './variables.css?raw';

function collectTokens(): Map<string, string> {
  const tokens = new Map<string, string>();
  const collect = (css: string) => {
    for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      tokens.set(match[1], match[2].trim());
    }
  };
  collect(variablesCss);
  collect(globalsCss);
  return tokens;
}

const tokens = collectTokens();

function resolveToken(name: string, depth = 0): string {
  if (depth > 10) {
    throw new Error(`Circular token: ${name}`);
  }
  const raw = tokens.get(name);
  if (!raw) {
    throw new Error(`Missing token: ${name}`);
  }
  const varMatch = /^var\((--[a-z0-9-]+)\)$/i.exec(raw);
  return varMatch ? resolveToken(varMatch[1], depth + 1) : raw;
}

/** WCAG AA contrast audit for the core design tokens. */
describe('design tokens contrast (WCAG AA)', () => {
  it('primary text meets AA on the primary surface', () => {
    const ratio = contrastRatio(resolveToken('--primary'), resolveToken('--primary-foreground'));

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('focus ring meets non-text contrast on white', () => {
    const ratio = contrastRatio(resolveToken('--ring'), '#ffffff');

    expect(ratio).toBeGreaterThanOrEqual(3);
  });

  it('muted text meets AA on subtle and raised surfaces', () => {
    const muted = resolveToken('--brand-text-muted');

    expect(contrastRatio(muted, resolveToken('--brand-bg-subtle'))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, resolveToken('--brand-surface-raised'))).toBeGreaterThanOrEqual(4.5);
  });

  it('secondary text meets AA on the brand surface', () => {
    const ratio = contrastRatio(
      resolveToken('--brand-primary-deep'),
      resolveToken('--brand-surface'),
    );

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('the accessible primary token meets AA with white text', () => {
    const ratio = contrastRatio(
      resolveToken('--primary-color-strong'),
      resolveToken('--brand-on-primary'),
    );

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
