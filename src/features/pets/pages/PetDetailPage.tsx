import { ArrowLeft, PawPrint } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { SPECIES_OPTIONS } from '@/lib/constants';
import { getApiError } from '@/services/http/errors';
import '../i18n';
import { usePet } from '../hooks/usePets';
import type { Pet, PetSex } from '../types/pet.types';

const SEX_LABELS: Record<PetSex, string> = {
  male: 'pets.sex.male',
  female: 'pets.sex.female',
  unknown: 'pets.sex.unknown',
};

function formatDate(value: string | null): string {
  return value ?? '—';
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

function speciesName(speciesId: number, t: (key: string) => string): string {
  const species = SPECIES_OPTIONS.find((option) => option.id === speciesId);
  if (!species) {
    return '—';
  }
  const key = `species.${species.code}`;
  const label = t(key);
  return label === key ? species.name : label;
}

function PetDetailCard({ pet }: { pet: Pet }) {
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{pet.name}</CardTitle>
        <CardDescription>{t('pets.detail.petId', { id: pet.id })}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('pets.field.species')} value={speciesName(pet.species_id, t)} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('pets.field.sex')}
            </dt>
            <dd>
              <Badge variant="outline">{t(SEX_LABELS[pet.sex])}</Badge>
            </dd>
          </div>
          <DetailRow label={t('pets.field.birthDate')} value={formatDate(pet.birth_date)} />
          <DetailRow
            label={t('pets.field.weight')}
            value={pet.weight != null ? String(pet.weight) : '—'}
          />
          <DetailRow label={t('pets.field.breed')} value={pet.breed ?? '—'} />
          <DetailRow label={t('pets.field.color')} value={pet.color ?? '—'} />
          <DetailRow label={t('pets.field.healthStatus')} value={pet.health_status ?? '—'} />
          <DetailRow
            label={t('pets.field.sterilized')}
            value={
              pet.sterilized == null ? '—' : pet.sterilized ? t('pets.yes') : t('pets.no')
            }
          />
          <DetailRow label={t('pets.field.microchip')} value={pet.microchip_code ?? '—'} />
        </dl>
      </CardContent>
    </Card>
  );
}

function PetDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

/** Single pet profile with the full resource field set. */
export function PetDetailPage() {
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const { t } = useI18n();
  const petId = Number(idParam);
  const { data: pet, isPending, error, refetch } = usePet(petId);

  const invalidId = !idParam || !Number.isInteger(petId) || petId <= 0;

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('pets.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/pets')}>
          <ArrowLeft />
          {t('pets.detail.backToPets')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <PetDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!pet) {
    content = (
      <EmptyState
        icon={PawPrint}
        mascot="pashu-thinking"
        title={t('pets.detail.notFoundTitle')}
        description={t('pets.detail.notFoundDescription')}
      />
    );
  } else {
    content = <PetDetailCard pet={pet} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={pet?.name ?? t('pets.detail.title')}
        description={t('pets.detail.description')}
      >
        <Button variant="outline" onClick={() => navigate('/pets')}>
          <ArrowLeft />
          {t('pets.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
