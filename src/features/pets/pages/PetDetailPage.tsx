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
import { SPECIES_OPTIONS } from '@/lib/constants';
import { getApiError } from '@/services/http/errors';
import { usePet } from '../hooks/usePets';
import type { Pet, PetSex } from '../types/pet.types';

const SEX_LABELS: Record<PetSex, string> = {
  male: 'Male',
  female: 'Female',
  unknown: 'Unknown',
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

function PetDetailCard({ pet }: { pet: Pet }) {
  const species = SPECIES_OPTIONS.find((option) => option.id === pet.species_id);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{pet.name}</CardTitle>
        <CardDescription>Pet #{pet.id}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Species" value={species?.name ?? '—'} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Sex
            </dt>
            <dd>
              <Badge variant="outline">{SEX_LABELS[pet.sex]}</Badge>
            </dd>
          </div>
          <DetailRow label="Birth date" value={formatDate(pet.birth_date)} />
          <DetailRow label="Weight (kg)" value={pet.weight != null ? String(pet.weight) : '—'} />
          <DetailRow label="Breed" value={pet.breed ?? '—'} />
          <DetailRow label="Color" value={pet.color ?? '—'} />
          <DetailRow label="Health status" value={pet.health_status ?? '—'} />
          <DetailRow
            label="Sterilized"
            value={pet.sterilized == null ? '—' : pet.sterilized ? 'Yes' : 'No'}
          />
          <DetailRow label="Microchip code" value={pet.microchip_code ?? '—'} />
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
  const petId = Number(idParam);
  const { data: pet, isPending, error, refetch } = usePet(petId);

  const invalidId = !idParam || !Number.isInteger(petId) || petId <= 0;

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message="Invalid pet id." />
        <Button variant="outline" onClick={() => navigate('/pets')}>
          <ArrowLeft />
          Back to pets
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
        title="Pet not found"
        description="This pet may have been removed."
      />
    );
  } else {
    content = <PetDetailCard pet={pet} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={pet?.name ?? 'Pet details'} description="Pet information">
        <Button variant="outline" onClick={() => navigate('/pets')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}