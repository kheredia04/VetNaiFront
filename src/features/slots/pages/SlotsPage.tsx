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
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { SlotTable } from '../components/SlotTable';
import { useDeleteSlot, useSlots } from '../hooks/useSlots';

/** Daily capacity slots of the clinic, filterable by specialty and date. */
export function SlotsPage() {
  const navigate = useNavigate();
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
      onSuccess: () => toast.success('Slot deleted'),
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
        title="No slots"
        description="Create a daily capacity slot for a specialty."
      >
        <Button onClick={() => navigate('/slots/new')}>
          <Plus />
          New slot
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
      <PageHeader title="Slots" description="Daily appointment capacity per specialty.">
        <Button onClick={() => navigate('/slots/new')}>
          <Plus />
          New slot
        </Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={specialtyFilter > 0 ? String(specialtyFilter) : 'all'}
          onValueChange={(value) => setSpecialtyFilter(value === 'all' ? 0 : Number(value))}
        >
          <SelectTrigger className="w-64" aria-label="Filter by specialty">
            <SelectValue placeholder="All specialties" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All specialties</SelectItem>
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
          aria-label="Filter by date"
        />
        {dateFilter && (
          <Button variant="ghost" size="sm" onClick={() => setDateFilter('')}>
            Clear date
          </Button>
        )}
      </div>
      {content}
    </div>
  );
}
