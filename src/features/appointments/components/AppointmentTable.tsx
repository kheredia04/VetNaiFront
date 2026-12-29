import { Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useI18n } from '@/i18n';
import '../i18n';
import type { Appointment } from '../types/appointment.types';
import { formatDateTime } from '../utils/format';
import { AppointmentStatusBadge } from './AppointmentStatusBadge';

interface AppointmentTableProps {
  appointments: Appointment[];
  loading?: boolean;
}

/**
 * Appointment list table. Pet, owner and specialty names come from
 * the eager-loaded relations of the index endpoint; the by-date filter
 * does not include them, so ids act as fallback there.
 */
export function AppointmentTable({ appointments, loading }: AppointmentTableProps) {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('appointments.table.pet')}</TableHead>
          <TableHead>{t('appointments.table.owner')}</TableHead>
          <TableHead>{t('appointments.table.specialty')}</TableHead>
          <TableHead>{t('appointments.table.date')}</TableHead>
          <TableHead>{t('appointments.table.status')}</TableHead>
          <TableHead className="text-right">{t('appointments.table.actions')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={6}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell className="font-medium">
                  {appointment.pet?.name ?? `#${appointment.pet_id}`}
                </TableCell>
                <TableCell>
                  {appointment.owner?.name ?? `#${appointment.pet_owner_id}`}
                </TableCell>
                <TableCell>
                  {appointment.clinic_specialty?.specialty?.name ??
                    `#${appointment.clinic_specialty_id}`}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDateTime(appointment.date)}
                </TableCell>
                <TableCell>
                  <AppointmentStatusBadge status={appointment.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t('appointments.table.viewAria', { id: appointment.id })}
                    onClick={() => navigate(`/appointments/${appointment.id}`)}
                  >
                    <Eye />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
