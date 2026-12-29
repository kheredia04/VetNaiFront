import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { ScheduleForm } from '../components/ScheduleForm';
import { useCreateSchedule } from '../hooks/useSchedules';
import { scheduleSchema, type ScheduleFormValues } from '../schemas/schedule.schema';

/** Form page for creating a weekly schedule window. */
export function ScheduleCreatePage() {
  const navigate = useNavigate();
  const createSchedule = useCreateSchedule();

  const handleSubmit = async (values: ScheduleFormValues) => {
    const parsed = scheduleSchema.safeParse(values);
    if (!parsed.success) {
      toast.error('Invalid schedule data');
      return;
    }

    try {
      await createSchedule.mutateAsync(parsed.data);
      toast.success('Schedule created');
      navigate('/schedules');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="New schedule"
        description="Create a weekly availability window for a specialty."
      >
        <Button variant="outline" onClick={() => navigate('/schedules')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <ScheduleForm
            mode="create"
            pending={createSchedule.isPending}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
