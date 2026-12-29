import { ArrowLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { useAuthStore } from '@/features/auth/store/authStore';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { MedicalRecordForm } from '../components/MedicalRecordForm';
import { useCreateMedicalRecord } from '../hooks/useMedicalRecords';
import { medicalRecordSchema, type MedicalRecordUpdateFormValues } from '../schemas/medical-record.schema';

/** Form page for registering a medical record for a pet. */
export function MedicalRecordCreatePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const petId = Number(searchParams.get('petId')) || 0;

  const clinic = useAuthStore((state) => state.clinic);
  const createRecord = useCreateMedicalRecord();

  const handleSubmit = async (values: MedicalRecordUpdateFormValues) => {
    if (petId <= 0) {
      toast.error('Select a pet first');
      return;
    }
    if (!clinic) {
      toast.error('No active clinic in the session. Log in again.');
      return;
    }

    // Compose the full payload and validate it against the create
    // schema (clinic_id is injected from the auth store).
    const parsed = medicalRecordSchema.safeParse({ clinic_id: clinic.id, ...values });
    if (!parsed.success) {
      toast.error('Invalid record data');
      return;
    }

    try {
      await createRecord.mutateAsync({ petId, payload: parsed.data });
      toast.success('Medical record created');
      navigate(`/medical-records?petId=${petId}`);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="New medical record"
        description="Register a clinical history entry for a pet."
      >
        <Button variant="outline" onClick={() => navigate('/medical-records')}>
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
          <MedicalRecordForm
            mode="create"
            pending={createRecord.isPending}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
