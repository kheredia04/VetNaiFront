import { CalendarClock, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useClinicSpecialties } from '@/features/appointments/hooks/useAppointments';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { ScheduleTable } from '../components/ScheduleTable';
import { useDeleteSchedule, useSchedules } from '../hooks/useSchedules';
import '../i18n';

/** Weekly availability windows of the clinic, filterable by specialty. */
export function SchedulesPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [specialtyFilter, setSpecialtyFilter] = useState(0);

  const { data: specialties } = useClinicSpecialties();
  const { data, isPending, error, refetch } = useSchedules(
    specialtyFilter > 0 ? specialtyFilter : undefined,
  );
  const deleteSchedule = useDeleteSchedule();

  const schedules = data ?? [];
  const specialtyNames = new Map((specialties ?? []).map((specialty) => [specialty.id, specialty.name]));

  const handleDelete = (id: number) => {
    deleteSchedule.mutate(id, {
      onSuccess: () => toast.success(t('schedules.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <ScheduleTable schedules={[]} specialtyNames={specialtyNames} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (schedules.length === 0) {
    content = (
      <EmptyState
        icon={CalendarClock}
        mascot="pashu-thinking"
        title={t('schedules.empty.title')}
        description={t('schedules.empty.description')}
      >
        <Button onClick={() => navigate('/schedules/new')}>
          <Plus />
          {t('schedules.new')}
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <ScheduleTable
        schedules={schedules}
        specialtyNames={specialtyNames}
        onDelete={handleDelete}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('schedules.title')} description={t('schedules.description')}>
        <Button onClick={() => navigate('/schedules/new')}>
          <Plus />
          {t('schedules.new')}
        </Button>
      </PageHeader>
      <Select
        value={specialtyFilter > 0 ? String(specialtyFilter) : 'all'}
        onValueChange={(value) => setSpecialtyFilter(value === 'all' ? 0 : Number(value))}
      >
        <SelectTrigger className="w-64" aria-label={t('schedules.filter.bySpecialty')}>
          <SelectValue placeholder={t('schedules.filter.allSpecialties')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('schedules.filter.allSpecialties')}</SelectItem>
          {(specialties ?? []).map((specialty) => (
            <SelectItem key={specialty.id} value={String(specialty.id)}>
              {specialty.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {content}
    </div>
  );
}
