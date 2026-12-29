import { CalendarCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/i18n';
import '../i18n';
import { useSpecialtyAvailability } from '../hooks/useAppointments';

const MAX_ENTRIES = 7;

interface AppointmentAvailabilityProps {
  /** Numeric PK of clinic_specialties; 0 hides the panel. */
  clinicSpecialtyId: number;
}

/**
 * Compact availability preview for a clinic specialty: the first days
 * of the backend's ~30-day availability window that still have free
 * slots, shown while scheduling to guide the date input.
 */
export function AppointmentAvailability({ clinicSpecialtyId }: AppointmentAvailabilityProps) {
  const { t } = useI18n();
  const { data, isPending } = useSpecialtyAvailability(clinicSpecialtyId);

  if (clinicSpecialtyId <= 0) {
    return null;
  }

  const entries = (data?.availability ?? [])
    .filter((entry) => entry.available > 0)
    .slice(0, MAX_ENTRIES);

  return (
    <div className="rounded-lg border bg-muted/40 p-3">
      <p className="flex items-center gap-2 text-sm font-medium">
        <CalendarCheck className="size-4 text-brand" aria-hidden="true" />
        {t('appointments.availability.title')}
      </p>
      {isPending ? (
        <div className="mt-2 flex flex-col gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-full" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">
          {t('appointments.availability.empty')}
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
          {entries.map((entry) => (
            <li key={`${entry.date}-${entry.start_time}`} className="flex justify-between gap-2">
              <span>
                {entry.weekday} {entry.date.slice(0, 10)} · {entry.start_time.slice(0, 5)}–
                {entry.end_time.slice(0, 5)}
              </span>
              <span className="font-medium text-foreground">
                {t('appointments.availability.free', { count: entry.available })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
