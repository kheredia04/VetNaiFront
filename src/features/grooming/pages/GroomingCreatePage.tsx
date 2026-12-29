import { ArrowLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { GroomingForm } from '../components/GroomingForm';
import { useCreateGroomingService } from '../hooks/useGrooming';
import { groomingSchema, type GroomingFormValues } from '../schemas/grooming.schema';
import '../i18n';

/** Form page for registering a grooming service for a pet. */
export function GroomingCreatePage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const petId = Number(searchParams.get('petId')) || 0;

  const createService = useCreateGroomingService();

  const handleSubmit = async (values: GroomingFormValues) => {
    if (petId <= 0) {
      toast.error(t('grooming.toast.selectPetFirst'));
      return;
    }

    const parsed = groomingSchema.safeParse(values);
    if (!parsed.success) {
      toast.error(t('grooming.toast.invalid'));
      return;
    }

    try {
      await createService.mutateAsync({ petId, payload: parsed.data });
      toast.success(t('grooming.toast.created'));
      navigate(`/grooming?petId=${petId}`);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('grooming.create.title')}
        description={t('grooming.create.description')}
      >
        <Button variant="outline" onClick={() => navigate('/grooming')}>
          <ArrowLeft />
          {t('grooming.back')}
        </Button>
      </PageHeader>
      <PetSelect
        value={petId}
        onChange={(next) =>
          setSearchParams(next > 0 ? { petId: String(next) } : {}, { replace: true })
        }
      />
      <Card>
        <CardContent className="pt-6">
          <GroomingForm
            mode="create"
            pending={createService.isPending}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
