import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { AppointmentForm } from '../components/AppointmentForm';
import '../i18n';
import { useCreateAppointment } from '../hooks/useAppointments';
import type { AppointmentFormValues } from '../schemas/appointment.schema';

/** Form page for scheduling a new appointment. */
export function AppointmentCreatePage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const createAppointment = useCreateAppointment();

  const handleSubmit = async (values: AppointmentFormValues) => {
    try {
      await createAppointment.mutateAsync(values);
      toast.success(t('appointments.toast.created'));
      navigate('/appointments');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('appointments.create.title')}
        description={t('appointments.create.description')}
      >
        <Button variant="outline" onClick={() => navigate('/appointments')}>
          <ArrowLeft />
          {t('appointments.back')}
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
