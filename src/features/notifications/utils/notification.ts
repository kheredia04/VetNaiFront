import type { AppNotification } from '../types/notification.types';

const KNOWN_LABEL_KEYS: Record<string, string> = {
  AppointmentReminderNotification: 'notifications.type.appointmentReminder',
  VaccinationReminderNotification: 'notifications.type.vaccinationReminder',
};

/**
 * Translation key for a known backend notification class, if one exists.
 * Returns `null` for unknown types so callers can fall back to
 * `notificationLabel`.
 */
export function notificationLabelKey(type: string): string | null {
  const className = type.split('\\').pop() ?? type;
  return KNOWN_LABEL_KEYS[className] ?? null;
}

/**
 * Human-readable label for a backend notification class.
 * "App\Notifications\AppointmentReminderNotification" -> "Appointment reminder".
 */
export function notificationLabel(type: string): string {
  const className = type.split('\\').pop() ?? type;
  const withoutSuffix = className.replace(/Notification$/, '');
  const words = withoutSuffix
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());

  if (words.length === 0) {
    return 'Notification';
  }

  const [first, ...rest] = words;
  const capitalized = first.charAt(0).toUpperCase() + first.slice(1);
  return rest.length > 0 ? `${capitalized} ${rest.join(' ')}` : capitalized;
}

/** Display message of a notification (falls back to its type label). */
export function notificationMessage(
  notification: Pick<AppNotification, 'type' | 'data'>,
): string {
  const message = notification.data?.message;
  return typeof message === 'string' && message.trim() !== ''
    ? message
    : notificationLabel(notification.type);
}
