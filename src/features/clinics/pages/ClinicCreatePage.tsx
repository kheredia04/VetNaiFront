import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { toast } from 'sonner';
import { getApiError } from '@/services/http/errors';
import { ClinicForm } from '../components/ClinicForm';
import { useCreateClinic } from '../hooks/useClinics';
import type { ClinicFormValues } from '../schemas/clinic.schema';
import '../i18n';

/** Form page for registering a new clinic. */
export function ClinicCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const createClinic = useCreateClinic();

  const handleSubmit = async (values: ClinicFormValues) => {
    try {
      await createClinic.mutateAsync(values);
      toast.success(t('clinics.toast.created'));
      navigate('/clinics');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('clinics.new')} description={t('clinics.create.description')}>
        <Button variant="outline" onClick={() => navigate('/clinics')}>
          <ArrowLeft />
          {t('clinics.back')}
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <ClinicForm mode="create" pending={createClinic.isPending} onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}
