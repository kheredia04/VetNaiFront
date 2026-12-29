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
import { getApiError } from '@/services/http/errors';
import { AppointmentTable } from '../components/AppointmentTable';
import {
  useAppointments,
  useAppointmentsByDate,
  useUpcomingAppointments,
} from '../hooks/useAppointments';

const APPOINTMENTS_PER_PAGE = 15;

type ListFilter = 'all' | 'upcoming' | 'by-date';

const FILTERS: { value: ListFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'by-date', label: 'By date' },
];

/**
 * Appointment list with All / Upcoming / By-date filters. All and
 * Upcoming are paginated (index + upcoming endpoints); By date loads
 * one day through the raw by-date endpoint.
 */
export function AppointmentsPage() {
  const navigate = useNavigate();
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
        title={filter === 'by-date' ? 'No appointments on this date' : 'No appointments yet'}
        description={
          filter === 'by-date'
            ? 'Try another date or schedule a new appointment.'
            : 'Schedule the first appointment of the clinic.'
        }
      >
        <Button onClick={() => navigate('/appointments/new')}>
          <Plus />
          New appointment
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
              Page {page} of {lastPage}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= lastPage}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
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
      <PageHeader title="Appointments" description="Manage the appointments of your clinic.">
        <Button onClick={() => navigate('/appointments/new')}>
          <Plus />
          New appointment
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(({ value, label }) => (
          <Button
            key={value}
            variant={filter === value ? 'default' : 'outline'}
            size="sm"
            onClick={() => selectFilter(value)}
          >
            {label}
          </Button>
        ))}
        {filter === 'by-date' && (
          <Input
            type="date"
            className="w-44"
            aria-label="Filter by date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        )}
      </div>

      {filter === 'upcoming' && (
        <MascotNote
          pose="pashu-thinking"
          title="Pashu reminds you"
          description="These are the upcoming appointments of your clinic — confirm or complete them as they happen."
        />
      )}

      {content}
    </div>
  );
}
