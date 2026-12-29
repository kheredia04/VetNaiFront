import {
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  DollarSign,
  PawPrint,
  RefreshCw,
  Syringe,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mascot } from '@/components/branding/Mascot';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AppointmentStatusBadge } from '@/features/appointments/components/AppointmentStatusBadge';
import { useAppointmentsByDate } from '@/features/appointments/hooks/useAppointments';
import { useAuthStore } from '@/features/auth/store/authStore';
import { usePets } from '@/features/pets/hooks/usePets';
import { cn } from '@/lib/utils';
import { getApiError } from '@/services/http/errors';
import { useDashboardStats } from '../hooks/useDashboardStats';
import type { DashboardStats, RecentPatient } from '../types/dashboard.types';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/** Local YYYY-MM-DD for the backend date filters. */
function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "2026-12-29T10:00:00.000000Z" -> "10:00". */
function appointmentTime(value: string): string {
  const time = value.slice(11, 16);
  return time || '—';
}

function StatCardsLoading() {
  return (
    <>
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index}>
          <CardHeader>
            <Skeleton className="h-4 w-28" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-24" />
          </CardContent>
        </Card>
      ))}
    </>
  );
}

interface StatsErrorProps {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}

function StatsError({ message, isRetrying, onRetry }: StatsErrorProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-10 text-center">
      <CircleAlert className="size-10 text-destructive" />
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry} disabled={isRetrying}>
        <RefreshCw className={cn('size-4', isRetrying && 'animate-spin')} />
        Retry
      </Button>
    </div>
  );
}

interface KpiCardProps {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  hint: string;
  featured?: boolean;
  loading?: boolean;
}

function KpiCard({ icon: Icon, label, value, hint, featured, loading }: KpiCardProps) {
  return (
    <Card
      className={cn(
        featured && 'border-transparent bg-primary text-primary-foreground shadow-md shadow-primary/20',
      )}
    >
      <CardContent className="flex flex-col gap-2 pt-6">
        <div className="flex items-center justify-between">
          <span
            className={cn(
              'text-sm font-medium',
              featured ? 'text-primary-foreground/85' : 'text-muted-foreground',
            )}
          >
            {label}
          </span>
          <span
            className={cn(
              'flex size-9 items-center justify-center rounded-lg',
              featured ? 'bg-white/15 text-primary-foreground' : 'bg-primary/10 text-primary',
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>
        {loading ? (
          <Skeleton className={cn('h-8 w-20', featured && 'bg-white/25')} />
        ) : (
          <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
        )}
        <p
          className={cn(
            'text-xs',
            featured ? 'text-primary-foreground/80' : 'text-muted-foreground',
          )}
        >
          {hint}
        </p>
      </CardContent>
    </Card>
  );
}

interface DashboardKpisProps {
  stats: DashboardStats;
  patientsTotal: number;
  patientsLoading: boolean;
}

function DashboardKpis({ stats, patientsTotal, patientsLoading }: DashboardKpisProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        icon={Users}
        label="Active patients"
        value={patientsTotal.toLocaleString()}
        hint="Registered patients"
        featured
        loading={patientsLoading}
      />
      <KpiCard
        icon={CalendarDays}
        label="Appointments today"
        value={stats.appointments_today.toLocaleString()}
        hint="Scheduled, waiting or completed"
      />
      <KpiCard
        icon={Syringe}
        label="Upcoming vaccinations"
        value={stats.upcoming_vaccinations.toLocaleString()}
        hint="Due in the next 30 days"
      />
      <KpiCard
        icon={DollarSign}
        label="Estimated income"
        value={currencyFormatter.format(stats.estimated_income)}
        hint="Grooming services, last 30 days"
      />
    </div>
  );
}

function TodayAgenda({ date }: { date: string }) {
  const navigate = useNavigate();
  const { data, isPending, isError } = useAppointmentsByDate(date);
  const appointments = (data?.appointments ?? []).slice(0, 6);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" />
            Today&apos;s agenda
          </CardTitle>
          <CardDescription>Appointments scheduled for today.</CardDescription>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/appointments')}>
          View all
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {isPending && (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        )}
        {!isPending && isError && (
          <p className="text-sm text-muted-foreground">Could not load today&apos;s agenda.</p>
        )}
        {!isPending && !isError && appointments.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <Mascot pose="pashu-sleeping" className="size-20" />
            <p className="text-sm text-muted-foreground">No appointments scheduled for today.</p>
          </div>
        )}
        {!isPending &&
          !isError &&
          appointments.map((appointment) => (
            <button
              key={appointment.id}
              type="button"
              onClick={() => navigate(`/appointments/${appointment.id}`)}
              className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-12 shrink-0 text-xs font-semibold text-primary">
                  {appointmentTime(appointment.date)}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">
                    {appointment.pet?.name ?? `Pet #${appointment.pet_id}`}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {appointment.clinic_specialty?.specialty?.name ?? 'General'}
                    {appointment.owner?.name ? ` · ${appointment.owner.name}` : ''}
                  </span>
                </div>
              </div>
              <AppointmentStatusBadge status={appointment.status} />
            </button>
          ))}
        {!isPending && !isError && (data?.appointments?.length ?? 0) > 6 && (
          <p className="px-2 pt-1 text-xs text-muted-foreground">
            Showing 6 of {data?.appointments.length} appointments.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function AppointmentsChart({
  appointmentsPerDay,
}: {
  appointmentsPerDay: DashboardStats['appointments_per_day'];
}) {
  if (appointmentsPerDay.length === 0) {
    return (
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="size-4 text-primary" />
            Appointment statistics
          </CardTitle>
          <CardDescription>Last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No appointments recorded in the selected period.
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxCount = Math.max(...appointmentsPerDay.map((entry) => entry.count), 1);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarClock className="size-4 text-primary" />
          Appointment statistics
        </CardTitle>
        <CardDescription>Appointments per day, last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex h-44 items-end gap-1">
          {appointmentsPerDay.map((entry, index) => {
            const showLabel =
              index % 5 === 0 || index === appointmentsPerDay.length - 1;
            return (
              <div
                key={entry.date}
                title={`${entry.date}: ${entry.count}`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <div
                  className="w-full max-w-8 rounded-t-md bg-primary transition-opacity hover:opacity-80"
                  style={{ height: `${Math.max((entry.count / maxCount) * 100, 3)}%` }}
                />
                <span className="h-3 text-[10px] whitespace-nowrap text-muted-foreground">
                  {showLabel ? entry.date.slice(5) : ''}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function UpcomingCard({ stats }: { stats: DashboardStats }) {
  const navigate = useNavigate();

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CalendarClock className="size-4 text-primary" />
          Upcoming appointments
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        <p className="text-3xl font-semibold tracking-tight">
          {stats.upcoming_appointments.toLocaleString()}
        </p>
        <p className="text-xs text-muted-foreground">Scheduled or waiting from today onward.</p>
        <Button variant="outline" size="sm" className="w-fit" onClick={() => navigate('/appointments')}>
          Open appointments
        </Button>
      </CardContent>
    </Card>
  );
}

function NewPatientsCard({ stats }: { stats: DashboardStats }) {
  const navigate = useNavigate();

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <PawPrint className="size-4 text-primary" />
          New patients
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        <p className="text-3xl font-semibold tracking-tight">
          {stats.new_pets.toLocaleString()}
        </p>
        <p className="text-xs text-muted-foreground">Registered in the last 30 days.</p>
        <Button variant="outline" size="sm" className="w-fit" onClick={() => navigate('/pets')}>
          Open patients
        </Button>
      </CardContent>
    </Card>
  );
}

function TreatmentsCompletedCard({
  byStatus,
}: {
  byStatus: DashboardStats['appointments_by_status'];
}) {
  const completed = byStatus.completed ?? 0;
  const total =
    (byStatus.scheduled ?? 0) +
    (byStatus.waiting ?? 0) +
    completed +
    (byStatus.cancelled ?? 0);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CheckCircle2 className="size-4 text-primary" />
          Treatments completed
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center gap-2">
        <div className="relative size-28">
          <svg
            viewBox="0 0 100 100"
            className="size-full -rotate-90"
            role="img"
            aria-label={`${percent}% of appointments completed`}
          >
            <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="10" className="stroke-muted" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              className="stroke-primary transition-all"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-heading text-xl font-bold">{percent}%</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {completed} of {total} appointments completed
        </p>
      </CardContent>
    </Card>
  );
}

function RecentPatientsCard({ patients }: { patients: RecentPatient[] }) {
  const navigate = useNavigate();

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Users className="size-4 text-primary" />
          Recent patients
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {patients.length === 0 && (
          <p className="text-sm text-muted-foreground">No patients registered yet.</p>
        )}
        {patients.map((pet) => (
          <button
            key={pet.id}
            type="button"
            onClick={() => navigate(`/pets/${pet.id}`)}
            className="flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-left transition-colors hover:bg-muted/60"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <PawPrint className="size-4" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{pet.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {pet.breed ?? 'No breed'}
              </span>
            </span>
          </button>
        ))}
        <Button variant="ghost" size="sm" className="mt-1 w-fit" onClick={() => navigate('/pets')}>
          View all patients
        </Button>
      </CardContent>
    </Card>
  );
}

/**
 * Clinic summary: KPIs from /dashboard/stats + real clinic data (total
 * patients, today's agenda and first patients) with no mock data.
 */
export function DashboardPage() {
  const navigate = useNavigate();
  const clinic = useAuthStore((state) => state.clinic);
  const date = toISODate(new Date());
  const { data: stats, isPending, isFetching, error, refetch } = useDashboardStats();
  const { data: petsPage, isPending: petsPending } = usePets({ page: 1, perPage: 1 });

  let content: ReactNode;

  if (isPending) {
    content = (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCardsLoading />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardContent className="flex flex-col gap-2 pt-6">
              <Skeleton className="h-5 w-40" />
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Skeleton className="h-44 w-full" />
            </CardContent>
          </Card>
        </div>
      </>
    );
  } else if (error) {
    content = (
      <StatsError
        message={getApiError(error).message}
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    );
  } else if (stats) {
    content = (
      <>
        <DashboardKpis
          stats={stats}
          patientsTotal={petsPage?.total ?? 0}
          patientsLoading={petsPending}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <TodayAgenda date={date} />
          <AppointmentsChart appointmentsPerDay={stats.appointments_per_day} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <TreatmentsCompletedCard byStatus={stats.appointments_by_status} />
          <UpcomingCard stats={stats} />
          <NewPatientsCard stats={stats} />
          <RecentPatientsCard patients={stats.recent_patients} />
        </div>
      </>
    );
  } else {
    content = (
      <Card>
        <CardHeader>
          <CardTitle>No data available</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            There is no dashboard data for the selected period.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Mascot pose="pashu-happy" className="hidden size-14 shrink-0 sm:block" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Clinic summary</h1>
            <p className="text-sm text-muted-foreground">Overview of your clinic activity.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border bg-background px-3 py-1.5 text-sm font-medium shadow-xs">
            <Building2 className="size-4 text-primary" />
            {clinic?.name ?? 'Clinic'}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg border bg-background px-3 py-1.5 text-sm font-medium shadow-xs">
            <CalendarDays className="size-4 text-primary" />
            {todayLabel()}
          </span>
          <Button size="sm" onClick={() => navigate('/appointments/new')}>
            New appointment
          </Button>
        </div>
      </div>
      {content}
    </div>
  );
}
