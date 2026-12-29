import { describe, expect, it } from 'vitest';
import { clinicSchema, clinicUpdateSchema } from './clinic.schema';

const validCreate = {
  name: 'Kena Vet',
  description: 'Veterinary clinic',
  domain: 'kenavet.test',
  owner_id: '1',
};

describe('clinicSchema', () => {
  it('accepts a valid payload and coerces owner_id to a number', () => {
    const result = clinicSchema.safeParse(validCreate);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.owner_id).toBe(1);
    }
  });

  it('rejects an empty name', () => {
    expect(clinicSchema.safeParse({ ...validCreate, name: '' }).success).toBe(false);
  });

  it('rejects a domain shorter than 6 characters', () => {
    expect(clinicSchema.safeParse({ ...validCreate, domain: 'abc' }).success).toBe(false);
  });

  it('rejects a missing owner', () => {
    expect(clinicSchema.safeParse({ ...validCreate, owner_id: '' }).success).toBe(false);
  });
});

describe('clinicUpdateSchema', () => {
  it('accepts name, description and domain without an owner', () => {
    const result = clinicUpdateSchema.safeParse({
      name: 'Kena Vet',
      description: 'Veterinary clinic',
      domain: 'kenavet.test',
    });

    expect(result.success).toBe(true);
  });
});
