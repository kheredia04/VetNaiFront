import { describe, expect, it } from 'vitest';
import { slotSchema } from './slot.schema';

describe('slotSchema', () => {
  it('accepts a valid payload and transforms specialty id and max appointments', () => {
    const result = slotSchema.safeParse({
      clinic_specialty_id: '3',
      date: '2026-04-15',
      max_appointments: '8',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        clinic_specialty_id: 3,
        date: '2026-04-15',
        max_appointments: 8,
      });
    }
  });

  it('rejects a missing specialty', () => {
    const result = slotSchema.safeParse({
      clinic_specialty_id: '',
      date: '2026-04-15',
      max_appointments: '8',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a missing or empty date', () => {
    expect(
      slotSchema.safeParse({
        clinic_specialty_id: 1,
        date: '',
        max_appointments: '8',
      }).success,
    ).toBe(false);
    expect(
      slotSchema.safeParse({
        clinic_specialty_id: 1,
        max_appointments: '8',
      }).success,
    ).toBe(false);
  });

  it('rejects a date not in YYYY-MM-DD format', () => {
    for (const date of ['2026/04/15', '15-04-2026', '2026-4-5', 'not-a-date']) {
      expect(
        slotSchema.safeParse({
          clinic_specialty_id: 1,
          date,
          max_appointments: '8',
        }).success,
      ).toBe(false);
    }
  });

  it('rejects a missing or empty max_appointments', () => {
    expect(
      slotSchema.safeParse({
        clinic_specialty_id: 1,
        date: '2026-04-15',
        max_appointments: '',
      }).success,
    ).toBe(false);
    expect(
      slotSchema.safeParse({
        clinic_specialty_id: 1,
        date: '2026-04-15',
      }).success,
    ).toBe(false);
  });

  it('rejects non-integer max_appointments', () => {
    for (const value of ['2.5', 'abc', 'Infinity']) {
      expect(
        slotSchema.safeParse({
          clinic_specialty_id: 1,
          date: '2026-04-15',
          max_appointments: value,
        }).success,
      ).toBe(false);
    }
  });

  it('rejects max_appointments below 1', () => {
    for (const value of ['0', '-1']) {
      expect(
        slotSchema.safeParse({
          clinic_specialty_id: 1,
          date: '2026-04-15',
          max_appointments: value,
        }).success,
      ).toBe(false);
    }
  });
});
