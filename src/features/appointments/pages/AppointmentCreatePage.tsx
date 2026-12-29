import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { AppointmentForm } from '../components/AppointmentForm';
import { useCreateAppointment } from '../hooks/useAppointments';
import type { AppointmentFormValues } from '../schemas/appointment.schema';

/** Form page for scheduling a new appointment. */
export function AppointmentCreatePage() {
  const navigate = useNavigate();
  const createAppointment = useCreateAppointment();

  const handleSubmit = async (values: AppointmentFormValues) => {
    try {
      await createAppointment.mutateAsync(values);
      toast.success('Appointment created');
      navigate('/appointments');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="New appointment"
        description="Schedule an appointment for a pet of your clinic."
      >
        <Button variant="outline" onClick={() => navigate('/appointments')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <AppointmentForm
            mode="create"
            pending={createAppointment.isPending}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
