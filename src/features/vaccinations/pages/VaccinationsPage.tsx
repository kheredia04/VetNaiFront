import { ChevronLeft, ChevronRight, Plus, Syringe } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { VaccinationTable } from '../components/VaccinationTable';
import { useDeleteVaccination, usePetVaccinations } from '../hooks/useVaccinations';

const VACCINATIONS_PER_PAGE = 15;

/** Vaccination history of one pet, selected in-page. */
export function VaccinationsPage() {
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
      onSuccess: () => toast.success('Vaccination deleted'),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (petId <= 0) {
    content = (
      <EmptyState
        icon={Syringe}
        mascot="cat-happy"
        title="Select a pet"
        description="Pick a pet to browse its vaccination history."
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
        title="No vaccinations for this pet"
        description="Register the first vaccination of this patient."
      >
        <Button onClick={() => navigate(`/vaccinations/new?petId=${petId}`)}>
          <Plus />
          New vaccination
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <VaccinationTable vaccinations={vaccinations} onDelete={handleDelete} />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {lastPage}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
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
        title="Vaccinations"
        description="Vaccination history of your patients."
      >
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/vaccinations/new?petId=${petId}`)}
        >
          <Plus />
          New vaccination
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      {content}
    </div>
  );
}
