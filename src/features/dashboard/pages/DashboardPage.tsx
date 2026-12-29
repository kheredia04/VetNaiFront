import {
  CalendarClock,
  CalendarDays,
  CircleAlert,
  DollarSign,
  PawPrint,
  RefreshCw,
  Syringe,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MascotNote } from '@/components/shared/MascotNote';
import { cn } from '@/lib/utils';
import { getApiError } from '@/services/http/errors';
import { useDashboardStats } from '../hooks/useDashboardStats';
import type { DashboardStats } from '../types/dashboard.types';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

interface StatCardConfig {
  label: string;
  value: string;
  icon: typeof CalendarDays;
}

function buildStatCards(stats: DashboardStats): StatCardConfig[] {
  return [
    {
      label: 'Appointments Today',
      value: stats.appointments_today.toLocaleString(),
      icon: CalendarDays,
    },
    {
      label: 'Upcoming Appointments',
      value: stats.upcoming_appointments.toLocaleString(),
      icon: CalendarClock,
    },
    { label: 'New Pets', value: stats.new_pets.toLocaleString(), icon: PawPrint },
    {
      label: 'Upcoming Vaccinations',
      value: stats.upcoming_vaccinations.toLocaleString(),
      icon: Syringe,
    },
    {
      label: 'Estimated Income',
      value: currencyFormatter.format(stats.estimated_income),
      icon: DollarSign,
    },
  ];
}

function StatCard({ icon: Icon, label, value }: StatCardConfig) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Icon className="size-4 text-[var(--primary-color)]" />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

function StatCardsLoading() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <Card key={index}>
          <CardHeader>
            <Skeleton className="h-4 w-28" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16" />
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

function AppointmentsChart({
  appointmentsPerDay,
}: {
  appointmentsPerDay: DashboardStats['appointments_per_day'];
}) {
  if (appointmentsPerDay.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Appointments per Day</CardTitle>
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
    <Card>
      <CardHeader>
        <CardTitle>Appointments per Day</CardTitle>
        <CardDescription>Last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex h-44 items-end gap-1.5">
          {appointmentsPerDay.map((entry) => (
            <div
              key={entry.date}
              title={`${entry.date}: ${entry.count}`}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            >
              <div
                className="w-full max-w-10 rounded-t-sm bg-[var(--primary-color)]"
                style={{ height: `${Math.max((entry.count / maxCount) * 100, 3)}%` }}
              />
              <span className="text-[10px] text-muted-foreground">{entry.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Dashboard overview: KPI cards + a dependency-free daily appointments bar
 * chart (plain divs based on appointments_per_day).
 */
export function DashboardPage() {
  const { data: stats, isPending, isFetching, error, refetch } = useDashboardStats();

  let content: ReactNode;

  if (isPending) {
    content = (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCardsLoading />
      </div>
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {buildStatCards(stats).map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
        <AppointmentsChart appointmentsPerDay={stats.appointments_per_day} />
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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your clinic activity.</p>
      </div>
      <MascotNote
        pose="pashu-happy"
        title="Pashu is keeping an eye on your clinic"
        description="Appointments, patients and vaccinations at a glance."
      />
      {content}
    </div>
  );
}