import { describe, expect, it } from 'vitest';
import { notificationLabel, notificationMessage } from './notification';

describe('notificationLabel', () => {
  it('derives a label from an appointment reminder class name', () => {
    expect(
      notificationLabel('App\\Notifications\\AppointmentReminderNotification'),
    ).toBe('Appointment reminder');
  });

  it('derives a label from a vaccination reminder class name', () => {
    expect(
      notificationLabel('App\\Notifications\\VaccinationReminderNotification'),
    ).toBe('Vaccination reminder');
  });

  it('handles a class name without the Notification suffix', () => {
    expect(notificationLabel('App\\Notifications\\CustomAlert')).toBe('Custom alert');
  });

  it('handles a bare type without namespace', () => {
    expect(notificationLabel('plain')).toBe('Plain');
  });
});

describe('notificationMessage', () => {
  it('returns data.message when present', () => {
    expect(
      notificationMessage({
        type: 'App\\Notifications\\AppointmentReminderNotification',
        data: { message: 'Appointment reminder: Rex at 2026-04-15 10:00', pet_name: 'Rex' },
      }),
    ).toBe('Appointment reminder: Rex at 2026-04-15 10:00');
  });

  it('falls back to the type label when data.message is missing or blank', () => {
    expect(
      notificationMessage({
        type: 'App\\Notifications\\VaccinationReminderNotification',
        data: {},
      }),
    ).toBe('Vaccination reminder');

    expect(
      notificationMessage({
        type: 'App\\Notifications\\VaccinationReminderNotification',
        data: { message: '   ' },
      }),
    ).toBe('Vaccination reminder');
  });
});
