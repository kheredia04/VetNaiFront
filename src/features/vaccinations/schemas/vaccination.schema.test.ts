import { describe, expect, it } from 'vitest';
import { vaccinationFormSchema, vaccinationSchema } from './vaccination.schema';

describe('vaccinationSchema (create/update payload)', () => {
  it('accepts a minimal payload with clinic, vaccine and date', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: '1',
      vaccine_name: 'Rabies',
      date_administered: '2026-01-15',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.clinic_id).toBe(1);
      expect(result.data.next_due_date).toBeUndefined();
    }
  });

  it('accepts next_due_date when present', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: 'Rabies',
      date_administered: '2026-01-15',
      next_due_date: '2027-01-15',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.next_due_date).toBe('2027-01-15');
    }
  });

  it('rejects a missing clinic_id', () => {
    const result = vaccinationSchema.safeParse({
      vaccine_name: 'Rabies',
      date_administered: '2026-01-15',
    });

    expect(result.success).toBe(false);
  });

  it('rejects an empty vaccine_name', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: '',
      date_administered: '2026-01-15',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a vaccine_name longer than 255 characters', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: 'a'.repeat(256),
      date_administered: '2026-01-15',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a missing date_administered', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: 'Rabies',
    });

    expect(result.success).toBe(false);
  });

  it('rejects an invalid date_administered', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: 'Rabies',
      date_administered: 'not-a-date',
    });

    expect(result.success).toBe(false);
  });

  it('turns an empty next_due_date into undefined', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: 'Rabies',
      date_administered: '2026-01-15',
      next_due_date: '',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.next_due_date).toBeUndefined();
    }
  });

  it('rejects an invalid next_due_date', () => {
    const result = vaccinationSchema.safeParse({
      clinic_id: 1,
      vaccine_name: 'Rabies',
      date_administered: '2026-01-15',
      next_due_date: 'not-a-date',
    });

    expect(result.success).toBe(false);
  });
});

describe('vaccinationFormSchema', () => {
  it('validates the editable fields without clinic_id', () => {
    const result = vaccinationFormSchema.safeParse({
      vaccine_name: 'Distemper',
      date_administered: '2026-02-01',
    });

    expect(result.success).toBe(true);
  });
});
