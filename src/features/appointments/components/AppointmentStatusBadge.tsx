import { Badge } from '@/components/ui/badge';
import { useI18n } from '@/i18n';
import '../i18n';
import type { AppointmentStatus } from '../schemas/appointment.schema';

/** Badge variant per appointment status (semantic soft colors). */
const VARIANT_BY_STATUS: Record<AppointmentStatus, React.ComponentProps<typeof Badge>['variant']> = {
  scheduled: 'default',
  waiting: 'warning',
  completed: 'success',
  cancelled: 'secondary',
};

/** Status badge with the semantic Vetyx palette. */
export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const { t } = useI18n();
  const label = t(`appointments.status.${status}`);

  return (
    <Badge variant={VARIANT_BY_STATUS[status]}>{label}</Badge>
  );
}
