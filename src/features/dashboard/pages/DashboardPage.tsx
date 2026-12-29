import {
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  CircleAlert,
  DollarSign,
  Minus,
  PawPrint,
  RefreshCw,
  Syringe,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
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
import {
  useAppointmentsByDate,
  useUpcomingAppointments,
} from '@/features/appointments/hooks/useAppointments';
import { useAuthStore } from '@/features/auth/store/authStore';
import { usePets } from '@/features/pets/hooks/usePets';
import { SPECIES_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { getApiError } from '@/services/http/errors';
import {
  useAppointmentSeries,
  useDashboardStats,
  usePreviousDashboardStats,
} from '../hooks/useDashboardStats';
import type { DashboardStats, RecentPatient } from '../types/dashboard.types';
import { calculateTrend, firstName, type Trend } from '../utils/dashboard';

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

function parseDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

function formatShortDate(value: string): string {
  return parseDate(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatAppointmentDate(value: string): string {
  return parseDate(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatAppointmentTime(value: string): string {
  const [hour, minute] = value.slice(11, 16).split(':').map(Number);
  if (hour === undefined || Number.isNaN(hour)) {
    return '—';
  }
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute ?? 0).padStart(2, '0')} ${period}`;
}

function speciesName(speciesId: number | null | undefined): string {
  return SPECIES_OPTIONS.find((species) => species.id === speciesId)?.name ?? 'Pet';
}

function StatCardsLoading() {
  return (
    <>
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index}>
          <CardContent className="flex flex-col gap-2 pt-6">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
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

/** Decorative paw print for the hero background. */
function PawDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="currentColor">
      <ellipse cx="32" cy="42" rx="15" ry="12" />
      <circle cx="13" cy="27" r="7" />
      <circle cx="26" cy="15" r="7" />
      <circle cx="40" cy="15" r="7" />
      <circle cx="52" cy="27" r="7" />
    </svg>
  );
}

function Hero({ name }: { name: string }) {
  const navigate = useNavigate();

  return (
    <section className="relative h-[124px] sm:h-[136px]">
      {/* Banner surface (clipped) so the mascots can poke above it. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden rounded-2xl border border-sky-100 bg-[linear-gradient(95deg,#EAF4FE_0%,#D8ECFF_50%,#EAF4FE_100%)]"
      >
        <div className="absolute -top-10 right-24 size-40 rounded-full bg-sky-200/40 blur-2xl" />
        <div className="absolute right-2 -bottom-12 size-40 rounded-full bg-sky-200/50 blur-2xl" />
        <PawDecor className="absolute top-5 left-[38%] hidden size-7 rotate-[-18deg] text-sky-400/35 sm:block" />
        <PawDecor className="absolute top-8 right-10 size-8 rotate-[16deg] text-sky-400/35" />
        <PawDecor className="absolute bottom-3 left-1/2 hidden size-6 rotate-[10deg] text-sky-400/25 md:block" />
      </div>

      {/* Mascots: larger, bottom aligned, wrapped by a banner-colored
       * rounded shape behind their bodies while their heads poke above. */}
      <div className="pointer-events-none absolute right-[170px] bottom-0 hidden h-[calc(100%+58px)] items-end lg:flex">
        <div
          aria-hidden="true"
          className="absolute inset-x-[-22px] top-[34px] bottom-[-2px] rounded-t-[999px] rounded-b-2xl bg-sky-200/50"
        />
        <img
          src="/assets/images/vetyx-pets.png"
          alt=""
          aria-hidden="true"
          className="relative h-full w-auto max-w-none object-contain object-bottom select-none drop-shadow-md"
        />
      </div>

      <div className="relative z-10 flex h-full items-center justify-between gap-4 px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <img
            src="/assets/images/vetyx-icon.png"
            alt="Vetyx"
            className="size-14 shrink-0 object-contain mix-blend-multiply sm:size-[72px]"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="truncate font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
              ¡Hola, {name}! 👋
            </h1>
            <p className="truncate text-xs font-medium text-slate-600 sm:text-sm">
              Aquí tienes un resumen de tu clínica hoy.
            </p>
          </div>
        </div>
        <Button
          className="shrink-0 gap-2 rounded-xl px-4 shadow-md shadow-primary/20"
          onClick={() => navigate('/appointments/new')}
        >
          <CalendarPlus />
          Nueva Cita
        </Button>
      </div>
    </section>
  );
}

function TrendHint({ trend }: { trend: Trend }) {
  const Icon = trend.direction === 'up' ? TrendingUp : trend.direction === 'down' ? TrendingDown : Minus;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs',
        trend.direction === 'up' && 'text-emerald-600 dark:text-emerald-400',
        trend.direction === 'down' && 'text-destructive',
        trend.direction === 'flat' && 'text-muted-foreground',
      )}
    >
      <Icon className="size-3.5" />
      {trend.label}
    </span>
  );
}

interface KpiCardProps {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  hint: string;
  trend?: Trend;
  loading?: boolean;
}

function KpiCard({ icon: Icon, label, value, hint, trend, loading }: KpiCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -bottom-3 size-20 rotate-[-8deg] text-primary/10"
      />
      <CardContent className="relative flex flex-col gap-1.5 pt-6">
        <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
        <span className="mt-1 text-sm font-medium text-muted-foreground">{label}</span>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
        )}
        {trend ? <TrendHint trend={trend} /> : <span className="text-xs text-muted-foreground">{hint}</span>}
      </CardContent>
    </Card>
  );
}

function TodayAgenda({ date }: { date: string }) {
  const navigate = useNavigate();
  const { data, isPending, isError } = useAppointmentsByDate(date);
  const appointments = (data?.appointments ?? []).slice(0, 4);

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
      <CardContent className="flex flex-1 flex-col justify-center gap-1">
        {isPending && (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        )}
        {!isPending && isError && (
          <p className="text-sm text-muted-foreground">Could not load today&apos;s agenda.</p>
        )}
        {!isPending && !isError && appointments.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <div className="flex items-end justify-center">
              <Mascot pose="pashu-sleeping" className="size-24" />
              <Mascot pose="cat-sleeping" className="-ml-3 size-20" />
            </div>
            <p className="text-sm font-semibold">No appointments scheduled for today</p>
            <p className="text-xs text-muted-foreground">What a quiet day!</p>
            <Button size="sm" className="mt-1 gap-2" onClick={() => navigate('/appointments/new')}>
              <CalendarPlus />
              New appointment
            </Button>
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
                  {formatAppointmentTime(appointment.date)}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">
                    {appointment.pet?.name ?? `Pet #${appointment.pet_id}`}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {appointment.clinic_specialty?.specialty?.name ?? 'General'}
                  </span>
                </div>
              </div>
              <AppointmentStatusBadge status={appointment.status} />
            </button>
          ))}
      </CardContent>
    </Card>
  );
}

function buildSmoothLine(points: { x: number; y: number }[]): string {
  if (points.length === 0) {
    return '';
  }
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const middleX = (previous.x + current.x) / 2;
    path += ` C ${middleX} ${previous.y}, ${middleX} ${current.y}, ${current.x} ${current.y}`;
  }
  return path;
}

const CHART_PERIODS = [7, 30, 90] as const;
type ChartPeriod = (typeof CHART_PERIODS)[number];

function AppointmentStatsCard() {
  const [days, setDays] = useState<ChartPeriod>(30);
  const { data: entries = [], isPending, isError } = useAppointmentSeries(days);

  const width = 640;
  const height = 180;
  const paddingY = 12;
  const maxCount = Math.max(...entries.map((entry) => entry.count), 1);
  const points = entries.map((entry, index) => ({
    x: entries.length > 1 ? (index / (entries.length - 1)) * width : width / 2,
    y: height - paddingY - (entry.count / maxCount) * (height - paddingY * 2),
  }));
  const linePath = buildSmoothLine(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`
      : '';

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" />
            Appointment statistics
          </CardTitle>
          <CardDescription>Appointments per day</CardDescription>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
          {CHART_PERIODS.map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setDays(period)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                days === period
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {period} days
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        {isPending && <Skeleton className="h-44 w-full" />}
        {!isPending && isError && (
          <p className="text-sm text-muted-foreground">Could not load the appointment statistics.</p>
        )}
        {!isPending && !isError && entries.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No appointments recorded in the selected period.
          </p>
        )}
        {!isPending && !isError && entries.length > 0 && (
          <>
            <div className="flex gap-2">
              <div className="flex h-44 flex-col justify-between py-0.5 text-right text-[10px] text-muted-foreground">
                <span>{maxCount}</span>
                <span>{Math.round((maxCount * 3) / 4)}</span>
                <span>{Math.round(maxCount / 2)}</span>
                <span>{Math.round(maxCount / 4)}</span>
                <span>0</span>
              </div>
              <svg
                viewBox={`0 0 ${width} ${height}`}
                preserveAspectRatio="none"
                className="h-44 w-full flex-1 overflow-visible"
                role="img"
                aria-label="Appointments per day line chart"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
                  <line
                    key={fraction}
                    x1="0"
                    x2={width}
                    y1={paddingY + fraction * (height - paddingY * 2)}
                    y2={paddingY + fraction * (height - paddingY * 2)}
                    className="stroke-border"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <path d={areaPath} className="fill-primary/10" />
                <path
                  d={linePath}
                  fill="none"
                  className="stroke-primary"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                {points.map((point, index) => (
                  <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r="2.6"
                    className="fill-background stroke-primary"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
            </div>
            <div className="ml-8 flex justify-between text-[10px] text-muted-foreground">
              <span>{formatShortDate(entries[0].date)}</span>
              <span>
                {formatShortDate(entries[Math.floor(entries.length / 2)].date)}
              </span>
              <span>{formatShortDate(entries[entries.length - 1].date)}</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function UpcomingAppointmentsCard() {
  const navigate = useNavigate();
  const { data, isPending, isError } = useUpcomingAppointments(3);
  const appointments = data?.data ?? [];

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDays className="size-4 text-primary" />
          Upcoming appointments
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={() => navigate('/appointments')}>
          View all
        </Button>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        {isPending &&
          Array.from({ length: 2 }, (_, index) => <Skeleton key={index} className="h-14 w-full" />)}
        {!isPending && isError && (
          <p className="text-sm text-muted-foreground">Could not load upcoming appointments.</p>
        )}
        {!isPending && !isError && appointments.length === 0 && (
          <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
        )}
        {!isPending &&
          !isError &&
          appointments.map((appointment) => (
            <button
              key={appointment.id}
              type="button"
              onClick={() => navigate(`/appointments/${appointment.id}`)}
              className="flex w-full items-center gap-3 rounded-lg border-l-4 border-primary bg-muted/40 px-3 py-2 text-left transition-colors hover:bg-muted/70"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <PawPrint className="size-4" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">
                  {appointment.pet?.name ?? `Pet #${appointment.pet_id}`}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {appointment.clinic_specialty?.specialty?.name ?? 'General'}
                </span>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-xs font-medium">
                  {formatAppointmentDate(appointment.date)}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatAppointmentTime(appointment.date)}
                </span>
                <AppointmentStatusBadge status={appointment.status} />
              </div>
            </button>
          ))}
      </CardContent>
    </Card>
  );
}

function NewPatientsCard({ count }: { count: number }) {
  const navigate = useNavigate();

  return (
    <Card className="relative overflow-hidden">
      <PawPrint
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-4 size-28 rotate-[-10deg] text-primary/10"
      />
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="size-4 text-primary" />
          New patients
        </CardTitle>
      </CardHeader>
      <CardContent className="relative flex flex-col gap-3">
        <p className="text-4xl font-bold tracking-tight">{count.toLocaleString()}</p>
        <p className="text-sm text-muted-foreground">Registered in the last 30 days.</p>
        <Button variant="outline" size="sm" className="w-fit gap-2" onClick={() => navigate('/pets')}>
          View patients
          <ChevronRight />
        </Button>
      </CardContent>
    </Card>
  );
}

function PatientsCard({ patients }: { patients: RecentPatient[] }) {
  const navigate = useNavigate();

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="size-4 text-primary" />
          Patients
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={() => navigate('/pets')}>
          View all
        </Button>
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
            className="flex w-full items-center gap-3 rounded-lg px-1 py-1.5 text-left transition-colors hover:bg-muted/60"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {pet.name.charAt(0).toUpperCase()}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{pet.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {speciesName(pet.species_id)} · {pet.breed ?? 'No breed'}
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </button>
        ))}
      </CardContent>
    </Card>
  );
}

/**
 * Clinic summary dashboard: greeting hero, KPI cards with real stats
 * (active patients, appointments today, vaccinations, income), today's
 * agenda, appointment line chart (7/30/90 days), upcoming appointments,
 * new patients and the newest patients list. No mock data.
 */
export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const date = toISODate(new Date());
  const { data: stats, isPending, isFetching, error, refetch } = useDashboardStats();
  const { data: previousStats } = usePreviousDashboardStats();
  const { data: petsPage, isPending: petsPending } = usePets({ page: 1, perPage: 1 });

  let content: ReactNode;

  if (isPending) {
    content = (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCardsLoading />
        </div>
        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <CardContent className="pt-6">
              <Skeleton className="h-44 w-full" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-3">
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
    const incomeTrend = previousStats
      ? calculateTrend(stats.estimated_income, previousStats.estimated_income)
      : undefined;

    content = (
      <>
        <DashboardKpis
          stats={stats}
          patientsTotal={petsPage?.total ?? 0}
          patientsLoading={petsPending}
          incomeTrend={incomeTrend}
        />
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <TodayAgenda date={date} />
          </div>
          <div className="lg:col-span-3">
            <AppointmentStatsCard />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <UpcomingAppointmentsCard />
          <NewPatientsCard count={stats.new_pets} />
          <PatientsCard patients={stats.recent_patients} />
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
      <Hero name={firstName(user?.name)} />
      {content}
    </div>
  );
}

interface DashboardKpisProps {
  stats: DashboardStats;
  patientsTotal: number;
  patientsLoading: boolean;
  incomeTrend?: Trend;
}

function DashboardKpis({
  stats,
  patientsTotal,
  patientsLoading,
  incomeTrend,
}: DashboardKpisProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        icon={Users}
        label="Active patients"
        value={patientsTotal.toLocaleString()}
        hint={`${stats.new_pets.toLocaleString()} new in the last 30 days`}
        loading={patientsLoading}
      />
      <KpiCard
        icon={CalendarDays}
        label="Appointments today"
        value={stats.appointments_today.toLocaleString()}
        hint={`Upcoming: ${stats.upcoming_appointments.toLocaleString()}`}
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
        trend={incomeTrend}
      />
    </div>
  );
}
