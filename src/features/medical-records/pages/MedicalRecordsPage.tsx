import { ChevronLeft, ChevronRight, Plus, Stethoscope } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { MascotNote } from '@/components/shared/MascotNote';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { MedicalRecordTable } from '../components/MedicalRecordTable';
import { useDeleteMedicalRecord, usePetMedicalRecords } from '../hooks/useMedicalRecords';
import '../i18n';

const RECORDS_PER_PAGE = 15;

/** Clinical history of one pet, selected in-page. */
export function MedicalRecordsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const petId = Number(searchParams.get('petId')) || 0;
  const { data, isPending, error, refetch } = usePetMedicalRecords(petId, {
    page,
    perPage: RECORDS_PER_PAGE,
  });
  const deleteRecord = useDeleteMedicalRecord();

  const records = data?.data ?? [];
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const selectPet = (nextPetId: number) => {
    setPage(1);
    setSearchParams(nextPetId > 0 ? { petId: String(nextPetId) } : {}, { replace: true });
  };

  const handleDelete = (id: number) => {
    deleteRecord.mutate(id, {
      onSuccess: () => toast.success(t('medicalRecords.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (petId <= 0) {
    content = (
      <EmptyState
        icon={Stethoscope}
        mascot="cat-happy"
        title={t('medicalRecords.selectPet.title')}
        description={t('medicalRecords.selectPet.description')}
      />
    );
  } else if (isPending) {
    content = <MedicalRecordTable records={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (records.length === 0) {
    content = (
      <EmptyState
        icon={Stethoscope}
        mascot="cat-sleeping"
        title={t('medicalRecords.empty.title')}
        description={t('medicalRecords.empty.description')}
      >
        <Button onClick={() => navigate(`/medical-records/new?petId=${petId}`)}>
          <Plus />
          {t('medicalRecords.newRecord')}
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <MedicalRecordTable records={records} onDelete={handleDelete} />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t('medicalRecords.pagination.page', { page, lastPage })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft />
              {t('medicalRecords.pagination.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => setPage((current) => current + 1)}
            >
              {t('medicalRecords.pagination.next')}
              <ChevronRight />
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('medicalRecords.page.title')}
        description={t('medicalRecords.page.description')}
      >
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/medical-records/new?petId=${petId}`)}
        >
          <Plus />
          {t('medicalRecords.newRecord')}
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      <MascotNote
        pose="cat-writing"
        title={t('medicalRecords.mascot.title')}
        description={t('medicalRecords.mascot.description')}
      />
      {content}
    </div>
  );
}
