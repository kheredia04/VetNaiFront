import { ArrowLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { useAuthStore } from '@/features/auth/store/authStore';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { VaccinationForm } from '../components/VaccinationForm';
import { useCreateVaccination } from '../hooks/useVaccinations';
import {
  vaccinationSchema,
  type VaccinationFormInputValues,
} from '../schemas/vaccination.schema';

/** Form page for registering a vaccination for a pet. */
export function VaccinationCreatePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const petId = Number(searchParams.get('petId')) || 0;

  const clinic = useAuthStore((state) => state.clinic);
  const createVaccination = useCreateVaccination();

  const handleSubmit = async (values: VaccinationFormInputValues) => {
    if (petId <= 0) {
      toast.error('Select a pet first');
      return;
    }
    if (!clinic) {
      toast.error('No active clinic in the session. Log in again.');
      return;
    }

    // Compose the full payload and validate it against the create/update
    // schema (clinic_id is injected from the auth store).
    const parsed = vaccinationSchema.safeParse({ clinic_id: clinic.id, ...values });
    if (!parsed.success) {
      toast.error('Invalid vaccination data');
      return;
    }

    try {
      await createVaccination.mutateAsync({ petId, payload: parsed.data });
      toast.success('Vaccination created');
      navigate(`/vaccinations?petId=${petId}`);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="New vaccination"
        description="Register a vaccination for a pet."
      >
        <Button variant="outline" onClick={() => navigate('/vaccinations')}>
          <ArrowLeft />
          Back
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
