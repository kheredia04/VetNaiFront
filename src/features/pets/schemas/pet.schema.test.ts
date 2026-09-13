import { describe, expect, it } from 'vitest';
import { petSchema } from './pet.schema';

describe('petSchema', () => {
  it('rejects an empty name', () => {
    const result = petSchema.safeParse({ name: '', sex: 'male', species_id: '1' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid sex', () => {
    const result = petSchema.safeParse({ name: 'Rex', sex: 'unknown-value', species_id: '1' });
    expect(result.success).toBe(false);
  });

  it('coerces a string species_id to a number', () => {
    const result = petSchema.safeParse({ name: 'Rex', sex: 'male', species_id: '3' });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.species_id).toBe(3);
    }
  });

  it('accepts the minimum required fields', () => {
    const result = petSchema.safeParse({ name: 'Rex', sex: 'male', species_id: 1 });
    expect(result.success).toBe(true);
  });
});