import { ArrowLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { VaccinationForm } from '../components/VaccinationForm';
import { useCreateVaccination } from '../hooks/useVaccinations';
import '../i18n';
import {
  vaccinationSchema,
  type VaccinationFormInputValues,
} from '../schemas/vaccination.schema';

/** Form page for registering a vaccination for a pet. */
export function VaccinationCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const petId = Number(searchParams.get('petId')) || 0;

  const clinic = useAuthStore((state) => state.clinic);
  const createVaccination = useCreateVaccination();

  const handleSubmit = async (values: VaccinationFormInputValues) => {
    if (petId <= 0) {
      toast.error(t('vaccinations.toast.selectPet'));
      return;
    }
    if (!clinic) {
      toast.error(t('vaccinations.toast.noClinic'));
      return;
    }

    // Compose the full payload and validate it against the create/update
    // schema (clinic_id is injected from the auth store).
    const parsed = vaccinationSchema.safeParse({ clinic_id: clinic.id, ...values });
    if (!parsed.success) {
      toast.error(t('vaccinations.toast.invalid'));
      return;
    }

    try {
      await createVaccination.mutateAsync({ petId, payload: parsed.data });
      toast.success(t('vaccinations.toast.created'));
      navigate(`/vaccinations?petId=${petId}`);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('vaccinations.create.title')}
        description={t('vaccinations.create.description')}
      >
        <Button variant="outline" onClick={() => navigate('/vaccinations')}>
          <ArrowLeft />
          {t('vaccinations.common.back')}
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
          <VaccinationForm
            mode="create"
            pending={createVaccination.isPending}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
