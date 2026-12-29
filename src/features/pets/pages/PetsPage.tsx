import { ChevronLeft, ChevronRight, PawPrint, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { MascotNote } from '@/components/shared/MascotNote';
import { PageHeader } from '@/components/shared/PageHeader';
import { useDebounce } from '@/hooks/useDebounce';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import '../i18n';
import { useDeletePet, usePets } from '../hooks/usePets';
import { PetTable } from '../components/PetTable';

const PETS_PER_PAGE = 15;

/** Paginated pet list with Next/Previous navigation. */
export function PetsPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const urlSearch = searchParams.get('search') ?? '';
  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Keep the input in sync when the search comes from the topbar.
  useEffect(() => {
    setSearchTerm(urlSearch);
    setPage(1);
  }, [urlSearch]);
  const search = debouncedSearch.trim();
  const { data, isPending, error, refetch } = usePets({
    page,
    perPage: PETS_PER_PAGE,
    search: search || undefined,
  });
  const deletePet = useDeletePet();

  const pets = data?.data ?? [];
  // ApiResourceCollection emits the raw paginator: last_page is at the
  // root, not under meta.
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const handleDelete = (id: number) => {
    deletePet.mutate(id, {
      onSuccess: () => toast.success(t('pets.page.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <PetTable pets={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (pets.length === 0) {
    content = (
      <EmptyState
        icon={PawPrint}
        mascot="pashu-thinking"
        title={search ? t('pets.page.emptySearchTitle') : t('pets.page.emptyTitle')}
        description={
          search
            ? t('pets.page.emptySearchDescription')
            : t('pets.page.emptyDescription')
        }
      >
        {!search && (
          <Button onClick={() => navigate('/pets/new')}>
            <Plus />
            {t('pets.page.new')}
          </Button>
        )}
      </EmptyState>
    );
  } else {
    content = (
      <>
        <PetTable pets={pets} onDelete={handleDelete} />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t('pets.page.pagination', { page, total: lastPage })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft />
              {t('pets.page.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => setPage((current) => current + 1)}
            >
              {t('pets.page.next')}
              <ChevronRight />
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('pets.page.title')} description={t('pets.page.description')}>
        <Button onClick={() => navigate('/pets/new')}>
          <Plus />
          {t('pets.page.new')}
        </Button>
      </PageHeader>
      <MascotNote
        pose="pashu-happy"
        companionPose="cat-happy"
        title={t('pets.page.mascotTitle')}
        description={t('pets.page.mascotDescription')}
      />
      <Input
        type="search"
        value={searchTerm}
        onChange={(event) => {
          setSearchTerm(event.target.value);
          setPage(1);
        }}
        placeholder={t('pets.page.searchPlaceholder')}
        className="w-full sm:max-w-sm"
        aria-label={t('pets.page.searchAria')}
      />
      {content}
    </div>
  );
}
