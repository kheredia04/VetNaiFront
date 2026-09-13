import { describe, expect, it } from 'vitest';
import {
  clientSchema,
  clientWithPetFormSchema,
  saveOwnerPetsSchema,
} from './client.schema';

describe('clientSchema', () => {
  it('rejects an empty name', () => {
    const result = clientSchema.safeParse({ name: '', email: 'jane@example.com' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid email', () => {
    const result = clientSchema.safeParse({ name: 'Jane Doe', email: 'not-an-email' });
    expect(result.success).toBe(false);
  });

  it('accepts a valid name and email', () => {
    const result = clientSchema.safeParse({ name: 'Jane Doe', email: 'jane@example.com' });
    expect(result.success).toBe(true);
  });
});

describe('saveOwnerPetsSchema', () => {
  it('accepts a complete payload', () => {
    const result = saveOwnerPetsSchema.safeParse({
      petowner: {
        name: 'Jane Doe',
        phone: '555-0100',
        email: 'jane@example.com',
        address: '123 Main St',
        document_id: 'ABC123',
      },
      pet: {
        name: 'Rex',
        sex: 'male',
        birth_date: '2020-01-01',
        color: 'Brown',
        weight: 12.5,
        health_status: 'healthy',
        sterilized: true,
        species_id: 1,
      },
      pivot: { role: 'guardian' },
    });

    expect(result.success).toBe(true);
  });

  it('rejects a pet without species_id', () => {
    const result = saveOwnerPetsSchema.safeParse({
      petowner: {
        name: 'Jane Doe',
        phone: '555-0100',
        email: 'jane@example.com',
        address: '123 Main St',
      },
      pet: {
        name: 'Rex',
        sex: 'male',
      },
      pivot: { role: 'guardian' },
    });

    expect(result.success).toBe(false);
  });
});

describe('clientWithPetFormSchema', () => {
  const baseValues = {
    name: 'Jane Doe',
    email: '',
    phone: '',
    address: '',
    document_id: '',
    petName: '',
    petSex: '',
    petSpeciesId: '',
    petBirthDate: '',
    petWeight: '',
  };

  it('rejects a missing email when no pet is registered', () => {
    const result = clientWithPetFormSchema.safeParse({ ...baseValues, registerPet: false });
    expect(result.success).toBe(false);
  });

  it('accepts phone, address and pet fields when registering a pet', () => {
    const result = clientWithPetFormSchema.safeParse({
      ...baseValues,
      registerPet: true,
      phone: '555-0100',
      address: '123 Main St',
      petName: 'Rex',
      petSex: 'male',
      petSpeciesId: '1',
    });

    expect(result.success).toBe(true);
  });
});