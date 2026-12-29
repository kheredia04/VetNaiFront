import { describe, expect, it } from 'vitest';
import { groomingSchema } from './grooming.schema';

describe('groomingSchema', () => {
  it('accepts a valid payload and transforms price to a number', () => {
    const result = groomingSchema.safeParse({
      type: 'Full bath',
      date: '2026-03-10',
      price: '25.50',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(25.5);
    }
  });

  it('accepts a zero price (min:0)', () => {
    const result = groomingSchema.safeParse({
      type: 'Nail trim',
      date: '2026-03-10',
      price: '0',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(0);
    }
  });

  it('rejects a missing or empty type', () => {
    expect(
      groomingSchema.safeParse({ date: '2026-03-10', price: '10' }).success,
    ).toBe(false);
    expect(
      groomingSchema.safeParse({ type: '', date: '2026-03-10', price: '10' }).success,
    ).toBe(false);
  });

  it('rejects a type longer than 255 characters', () => {
    const result = groomingSchema.safeParse({
      type: 'a'.repeat(256),
      date: '2026-03-10',
      price: '10',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a missing or empty date', () => {
    expect(
      groomingSchema.safeParse({ type: 'Bath', price: '10' }).success,
    ).toBe(false);
    expect(
      groomingSchema.safeParse({ type: 'Bath', date: '', price: '10' }).success,
    ).toBe(false);
  });

  it('rejects an invalid date', () => {
    const result = groomingSchema.safeParse({
      type: 'Bath',
      date: 'not-a-date',
      price: '10',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a missing or empty price', () => {
    expect(
      groomingSchema.safeParse({ type: 'Bath', date: '2026-03-10' }).success,
    ).toBe(false);
    expect(
      groomingSchema.safeParse({ type: 'Bath', date: '2026-03-10', price: '' }).success,
    ).toBe(false);
  });

  it('rejects a non-numeric price', () => {
    const result = groomingSchema.safeParse({
      type: 'Bath',
      date: '2026-03-10',
      price: 'abc',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a negative price', () => {
    const result = groomingSchema.safeParse({
      type: 'Bath',
      date: '2026-03-10',
      price: '-5',
    });

    expect(result.success).toBe(false);
  });
});
