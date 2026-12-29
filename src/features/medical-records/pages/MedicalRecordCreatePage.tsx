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
import { MedicalRecordForm } from '../components/MedicalRecordForm';
import { useCreateMedicalRecord } from '../hooks/useMedicalRecords';
import '../i18n';
import { medicalRecordSchema, type MedicalRecordUpdateFormValues } from '../schemas/medical-record.schema';

/** Form page for registering a medical record for a pet. */
export function MedicalRecordCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const petId = Number(searchParams.get('petId')) || 0;

  const clinic = useAuthStore((state) => state.clinic);
  const createRecord = useCreateMedicalRecord();

  const handleSubmit = async (values: MedicalRecordUpdateFormValues) => {
    if (petId <= 0) {
      toast.error(t('medicalRecords.toast.selectPet'));
      return;
    }
    if (!clinic) {
      toast.error(t('medicalRecords.toast.noClinic'));
      return;
    }

    // Compose the full payload and validate it against the create
    // schema (clinic_id is injected from the auth store).
    const parsed = medicalRecordSchema.safeParse({ clinic_id: clinic.id, ...values });
    if (!parsed.success) {
      toast.error(t('medicalRecords.toast.invalid'));
      return;
    }

    try {
      await createRecord.mutateAsync({ petId, payload: parsed.data });
      toast.success(t('medicalRecords.toast.created'));
      navigate(`/medical-records?petId=${petId}`);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('medicalRecords.create.title')}
        description={t('medicalRecords.create.description')}
      >
        <Button variant="outline" onClick={() => navigate('/medical-records')}>
          <ArrowLeft />
          {t('medicalRecords.common.back')}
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
