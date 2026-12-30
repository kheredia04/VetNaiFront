import { describe, expect, it } from 'vitest';
import { clinicSchema, clinicUpdateSchema } from './clinic.schema';

const validCreate = {
  name: 'Kena Vet',
  description: 'Veterinary clinic',
  domain: 'vetyx.test',
  responsible_name: 'Ana Responsible',
  responsible_email: 'ana@clinic.test',
  responsible_password: 'secret1234',
  responsible_password_confirmation: 'secret1234',
  primary_color: '#0EA5E9',
  secondary_color: '#F59E0B',
};

describe('clinicSchema', () => {
  it('accepts a valid clinic + responsible + colors payload', () => {
    const result = clinicSchema.safeParse(validCreate);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.responsible_email).toBe('ana@clinic.test');
      expect(result.data.primary_color).toBe('#0EA5E9');
    }
  });

  it('rejects an empty name', () => {
    expect(clinicSchema.safeParse({ ...validCreate, name: '' }).success).toBe(false);
  });

  it('rejects a domain shorter than 6 characters', () => {
    expect(clinicSchema.safeParse({ ...validCreate, domain: 'abc' }).success).toBe(false);
  });

  it('rejects a missing or invalid responsible email', () => {
    expect(clinicSchema.safeParse({ ...validCreate, responsible_email: '' }).success).toBe(false);
    expect(
      clinicSchema.safeParse({ ...validCreate, responsible_email: 'not-an-email' }).success,
    ).toBe(false);
  });

  it('rejects mismatched passwords and short passwords', () => {
    expect(
      clinicSchema.safeParse({ ...validCreate, responsible_password_confirmation: 'other' })
        .success,
    ).toBe(false);
    expect(
      clinicSchema.safeParse({
        ...validCreate,
        responsible_password: 'short',
        responsible_password_confirmation: 'short',
      }).success,
    ).toBe(false);
  });
});

describe('clinicUpdateSchema', () => {
  it('accepts name, description, domain and brand colors', () => {
    const result = clinicUpdateSchema.safeParse({
      name: 'Kena Vet',
      description: 'Veterinary clinic',
      domain: 'vetyx.test',
      primary_color: '#123456',
      secondary_color: '#ABCDEF',
    });

    expect(result.success).toBe(true);
  });

  it('rejects an invalid hex color', () => {
    expect(
      clinicUpdateSchema.safeParse({
        name: 'Kena Vet',
        description: 'Veterinary clinic',
        domain: 'vetyx.test',
        primary_color: 'blue',
      }).success,
    ).toBe(false);
  });
});
