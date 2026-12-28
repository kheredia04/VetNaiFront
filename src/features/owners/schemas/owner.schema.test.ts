import { describe, expect, it } from 'vitest';
import { ownerSchema } from './owner.schema';

const validOwner = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  phone: '0987654321',
};

describe('ownerSchema', () => {
  it('accepts a valid payload', () => {
    expect(ownerSchema.safeParse(validOwner).success).toBe(true);
  });

  it('rejects an empty name', () => {
    expect(ownerSchema.safeParse({ ...validOwner, name: '' }).success).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(ownerSchema.safeParse({ ...validOwner, email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects a phone longer than 20 characters', () => {
    expect(
      ownerSchema.safeParse({ ...validOwner, phone: '1'.repeat(21) }).success,
    ).toBe(false);
  });

  it('accepts a payload without a phone', () => {
    const { phone: _phone, ...withoutPhone } = validOwner;
    expect(ownerSchema.safeParse(withoutPhone).success).toBe(true);
  });
});
