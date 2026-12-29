import { ChevronLeft, ChevronRight, Plus, Syringe } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { VaccinationTable } from '../components/VaccinationTable';
import { useDeleteVaccination, usePetVaccinations } from '../hooks/useVaccinations';
import '../i18n';

const VACCINATIONS_PER_PAGE = 15;

/** Vaccination history of one pet, selected in-page. */
export function VaccinationsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const petId = Number(searchParams.get('petId')) || 0;
  const { data, isPending, error, refetch } = usePetVaccinations(petId, {
    page,
    perPage: VACCINATIONS_PER_PAGE,
  });
  const deleteVaccination = useDeleteVaccination();

  const vaccinations = data?.data ?? [];
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const selectPet = (nextPetId: number) => {
    setPage(1);
    setSearchParams(nextPetId > 0 ? { petId: String(nextPetId) } : {}, { replace: true });
  };

  const handleDelete = (id: number) => {
    deleteVaccination.mutate(id, {
      onSuccess: () => toast.success(t('vaccinations.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (petId <= 0) {
    content = (
      <EmptyState
        icon={Syringe}
        mascot="cat-happy"
        title={t('vaccinations.selectPet.title')}
        description={t('vaccinations.selectPet.description')}
      />
    );
  } else if (isPending) {
    content = <VaccinationTable vaccinations={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (vaccinations.length === 0) {
    content = (
      <EmptyState
        icon={Syringe}
        mascot="cat-sleeping"
        title={t('vaccinations.empty.title')}
        description={t('vaccinations.empty.description')}
      >
        <Button onClick={() => navigate(`/vaccinations/new?petId=${petId}`)}>
          <Plus />
          {t('vaccinations.newVaccination')}
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <VaccinationTable vaccinations={vaccinations} onDelete={handleDelete} />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t('vaccinations.pagination.page', { page, lastPage })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft />
              {t('vaccinations.pagination.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => setPage((current) => current + 1)}
            >
              {t('vaccinations.pagination.next')}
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
        title={t('vaccinations.page.title')}
        description={t('vaccinations.page.description')}
      >
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/vaccinations/new?petId=${petId}`)}
        >
          <Plus />
          {t('vaccinations.newVaccination')}
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      {content}
    </div>
  );
}
