import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { MascotNote } from '@/components/shared/MascotNote';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { AppointmentTable } from '../components/AppointmentTable';
import '../i18n';
import {
  useAppointments,
  useAppointmentsByDate,
  useUpcomingAppointments,
} from '../hooks/useAppointments';

const APPOINTMENTS_PER_PAGE = 15;

type ListFilter = 'all' | 'upcoming' | 'by-date';

const FILTERS: { value: ListFilter; labelKey: string }[] = [
  { value: 'all', labelKey: 'appointments.filter.all' },
  { value: 'upcoming', labelKey: 'appointments.filter.upcoming' },
  { value: 'by-date', labelKey: 'appointments.filter.byDate' },
];

/**
 * Appointment list with All / Upcoming / By-date filters. All and
 * Upcoming are paginated (index + upcoming endpoints); By date loads
 * one day through the raw by-date endpoint.
 */
export function AppointmentsPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [filter, setFilter] = useState<ListFilter>('all');
  const [page, setPage] = useState(1);
  const [date, setDate] = useState('');

  const allQuery = useAppointments({ page, perPage: APPOINTMENTS_PER_PAGE });
  const upcomingQuery = useUpcomingAppointments(APPOINTMENTS_PER_PAGE);
  const byDateQuery = useAppointmentsByDate(date || undefined);

  const activeQuery = filter === 'all' ? allQuery : filter === 'upcoming' ? upcomingQuery : byDateQuery;
  const { isPending, error, refetch } = activeQuery;

  const paginated =
    filter === 'all'
      ? allQuery.data
      : filter === 'upcoming'
        ? upcomingQuery.data
        : undefined;
  const appointments =
    filter === 'by-date' ? (byDateQuery.data?.appointments ?? []) : (paginated?.data ?? []);
  const lastPage = Math.max(paginated?.last_page ?? 1, 1);

  const selectFilter = (next: ListFilter) => {
    setFilter(next);
    setPage(1);
  };

  let content: ReactNode;

  if (isPending) {
    content = <AppointmentTable appointments={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (appointments.length === 0) {
    content = (
      <EmptyState
        icon={CalendarDays}
        mascot="pashu-sleeping"
        title={
          filter === 'by-date'
            ? t('appointments.empty.byDateTitle')
            : t('appointments.empty.title')
        }
        description={
          filter === 'by-date'
            ? t('appointments.empty.byDateDescription')
            : t('appointments.empty.description')
        }
      >
        <Button onClick={() => navigate('/appointments/new')}>
          <Plus />
          {t('appointments.new')}
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <AppointmentTable appointments={appointments} />
        {filter !== 'by-date' && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {t('appointments.pagination.page', { page, total: lastPage })}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft />
                {t('appointments.pagination.previous')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= lastPage}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('appointments.pagination.next')}
                <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('appointments.title')} description={t('appointments.description')}>
        <Button onClick={() => navigate('/appointments/new')}>
          <Plus />
          {t('appointments.new')}
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(({ value, labelKey }) => (
          <Button
            key={value}
            variant={filter === value ? 'default' : 'outline'}
            size="sm"
            onClick={() => selectFilter(value)}
          >
            {t(labelKey)}
          </Button>
        ))}
        {filter === 'by-date' && (
          <Input
            type="date"
            className="w-44"
            aria-label={t('appointments.filter.dateAria')}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        )}
      </div>

      {filter === 'upcoming' && (
        <MascotNote
          pose="pashu-thinking"
          title={t('appointments.upcomingNote.title')}
          description={t('appointments.upcomingNote.description')}
        />
      )}

      {content}
    </div>
  );
}
