import { Clock, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { SlotTable } from '../components/SlotTable';
import { useDeleteSlot, useSlots } from '../hooks/useSlots';
import '../i18n';

/** Daily capacity slots of the clinic, filterable by specialty and date. */
export function SlotsPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [specialtyFilter, setSpecialtyFilter] = useState(0);
  const [dateFilter, setDateFilter] = useState('');

  const { data: specialties } = useClinicSpecialties();
  const { data, isPending, error, refetch } = useSlots({
    clinicSpecialtyId: specialtyFilter > 0 ? specialtyFilter : undefined,
    date: dateFilter || undefined,
  });
  const deleteSlot = useDeleteSlot();

  const slots = data ?? [];
  const specialtyNames = new Map(
    (specialties ?? []).map((specialty) => [specialty.id, specialty.name]),
  );

  const handleDelete = (id: number) => {
    deleteSlot.mutate(id, {
      onSuccess: () => toast.success(t('slots.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <SlotTable slots={[]} specialtyNames={specialtyNames} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (slots.length === 0) {
    content = (
      <EmptyState
        icon={Clock}
        mascot="cat-happy"
        title={t('slots.empty.title')}
        description={t('slots.empty.description')}
      >
        <Button onClick={() => navigate('/slots/new')}>
          <Plus />
          {t('slots.new')}
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <SlotTable slots={slots} specialtyNames={specialtyNames} onDelete={handleDelete} />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('slots.title')} description={t('slots.description')}>
        <Button onClick={() => navigate('/slots/new')}>
          <Plus />
          {t('slots.new')}
        </Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={specialtyFilter > 0 ? String(specialtyFilter) : 'all'}
          onValueChange={(value) => setSpecialtyFilter(value === 'all' ? 0 : Number(value))}
        >
          <SelectTrigger className="w-64" aria-label={t('slots.filter.bySpecialty')}>
            <SelectValue placeholder={t('slots.filter.allSpecialties')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('slots.filter.allSpecialties')}</SelectItem>
            {(specialties ?? []).map((specialty) => (
              <SelectItem key={specialty.id} value={String(specialty.id)}>
                {specialty.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
          className="w-44"
          aria-label={t('slots.filter.byDate')}
        />
        {dateFilter && (
          <Button variant="ghost" size="sm" onClick={() => setDateFilter('')}>
            {t('slots.filter.clearDate')}
          </Button>
        )}
      </div>
      {content}
    </div>
  );
}
