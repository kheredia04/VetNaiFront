import { describe, expect, it } from 'vitest';
import { medicalRecordSchema, medicalRecordUpdateSchema } from './medical-record.schema';

describe('medicalRecordSchema (create)', () => {
  it('accepts a minimal payload with only the clinic', () => {
    const result = medicalRecordSchema.safeParse({ clinic_id: '1' });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.clinic_id).toBe(1);
    }
  });

  it('accepts notes, diagnosis and treatment', () => {
    const result = medicalRecordSchema.safeParse({
      clinic_id: 1,
      notes: 'Check-up',
      diagnosis: 'Healthy',
      treatment: 'None required',
    });

    expect(result.success).toBe(true);
  });

  it('rejects a missing clinic_id', () => {
    expect(medicalRecordSchema.safeParse({}).success).toBe(false);
  });

  it('rejects a diagnosis longer than 255 characters', () => {
    expect(
      medicalRecordSchema.safeParse({ clinic_id: 1, diagnosis: 'a'.repeat(256) }).success,
    ).toBe(false);
  });
});

describe('medicalRecordUpdateSchema', () => {
  it('accepts the three editable fields without clinic_id', () => {
    const result = medicalRecordUpdateSchema.safeParse({
      notes: 'n',
      diagnosis: 'd',
      treatment: 't',
    });

    expect(result.success).toBe(true);
  });

  it('accepts a partial update (sometimes fields)', () => {
    expect(medicalRecordUpdateSchema.safeParse({ diagnosis: 'only this' }).success).toBe(true);
  });
});
