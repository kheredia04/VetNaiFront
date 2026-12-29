import { describe, expect, it } from 'vitest';
import { scheduleSchema } from './schedule.schema';

describe('scheduleSchema', () => {
  it('accepts a valid payload and transforms weekday and enabled', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: '4',
      weekday: '2',
      start_time: '09:00',
      end_time: '17:00',
      enabled: 'true',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        clinic_specialty_id: 4,
        weekday: 2,
        start_time: '09:00',
        end_time: '17:00',
        enabled: true,
      });
    }
  });

  it('maps enabled "false" to false', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: 1,
      weekday: '0',
      start_time: '00:00',
      end_time: '23:59',
      enabled: 'false',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.weekday).toBe(0);
      expect(result.data.enabled).toBe(false);
    }
  });

  it('rejects a missing specialty', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: '',
      weekday: '1',
      start_time: '09:00',
      end_time: '17:00',
      enabled: 'true',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a missing or empty weekday', () => {
    expect(
      scheduleSchema.safeParse({
        clinic_specialty_id: 1,
        weekday: '',
        start_time: '09:00',
        end_time: '17:00',
        enabled: 'true',
      }).success,
    ).toBe(false);
  });

  it('rejects a weekday outside 0..6', () => {
    for (const weekday of ['-1', '7', '9']) {
      expect(
        scheduleSchema.safeParse({
          clinic_specialty_id: 1,
          weekday,
          start_time: '09:00',
          end_time: '17:00',
          enabled: 'true',
        }).success,
      ).toBe(false);
    }
  });

  it('rejects malformed start_time values', () => {
    for (const startTime of ['8:00', '25:00', '09:60', '09:00:00', '']) {
      expect(
        scheduleSchema.safeParse({
          clinic_specialty_id: 1,
          weekday: '1',
          start_time: startTime,
          end_time: '17:00',
          enabled: 'true',
        }).success,
      ).toBe(false);
    }
  });

  it('rejects a malformed end_time', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: 1,
      weekday: '1',
      start_time: '09:00',
      end_time: '24:00',
      enabled: 'true',
    });

    expect(result.success).toBe(false);
  });

  it('rejects end_time equal to start_time', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: 1,
      weekday: '1',
      start_time: '09:00',
      end_time: '09:00',
      enabled: 'true',
    });

    expect(result.success).toBe(false);
  });

  it('rejects end_time before start_time', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: 1,
      weekday: '1',
      start_time: '17:00',
      end_time: '09:00',
      enabled: 'true',
    });

    expect(result.success).toBe(false);
  });

  it('rejects an unknown enabled value', () => {
    const result = scheduleSchema.safeParse({
      clinic_specialty_id: 1,
      weekday: '1',
      start_time: '09:00',
      end_time: '17:00',
      enabled: 'maybe',
    });

    expect(result.success).toBe(false);
  });
});
