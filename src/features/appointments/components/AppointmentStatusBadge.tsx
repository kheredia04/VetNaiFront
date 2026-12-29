import { Badge } from '@/components/ui/badge';
import type { AppointmentStatus } from '../schemas/appointment.schema';

/** Badge variant per appointment status (semantic soft colors). */
const VARIANT_BY_STATUS: Record<AppointmentStatus, React.ComponentProps<typeof Badge>['variant']> = {
  scheduled: 'default',
  waiting: 'warning',
  completed: 'success',
  cancelled: 'secondary',
};

/** Status badge with the semantic PashuVet palette. */
export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Badge variant={VARIANT_BY_STATUS[status]}>{label}</Badge>
  );
}
