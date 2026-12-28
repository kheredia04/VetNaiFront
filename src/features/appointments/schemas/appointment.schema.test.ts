import { describe, expect, it } from 'vitest';
import { APPOINTMENT_STATUSES, appointmentSchema } from './appointment.schema';

const validPayload = {
  pet_id: '1',
  pet_owner_id: '2',
  clinic_specialty_id: '3',
  date: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  notes: 'First visit',
};

describe('appointmentSchema', () => {
  it('accepts a valid payload and coerces ids to numbers', () => {
    const result = appointmentSchema.safeParse(validPayload);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pet_id).toBe(1);
      expect(result.data.pet_owner_id).toBe(2);
      expect(result.data.clinic_specialty_id).toBe(3);
    }
  });

  it('accepts a payload without notes', () => {
    const { notes: _notes, ...withoutNotes } = validPayload;
    expect(appointmentSchema.safeParse(withoutNotes).success).toBe(true);
  });

  it('rejects a missing pet', () => {
    expect(
      appointmentSchema.safeParse({ ...validPayload, pet_id: '' }).success,
    ).toBe(false);
  });

  it('rejects a missing owner', () => {
    expect(
      appointmentSchema.safeParse({ ...validPayload, pet_owner_id: '' }).success,
    ).toBe(false);
  });

  it('rejects a missing specialty', () => {
    expect(
      appointmentSchema.safeParse({ ...validPayload, clinic_specialty_id: '' }).success,
    ).toBe(false);
  });

  it('rejects a date in the past (backend: after_or_equal:now)', () => {
    expect(
      appointmentSchema.safeParse({
        ...validPayload,
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      }).success,
    ).toBe(false);
  });
});

describe('APPOINTMENT_STATUSES', () => {
  it('matches the backend enum', () => {
    expect([...APPOINTMENT_STATUSES]).toEqual([
      'scheduled',
      'waiting',
      'completed',
      'cancelled',
    ]);
  });
});
