import { ArrowLeft, PawPrint, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { SPECIES_OPTIONS } from '@/lib/constants';
import { getApiError } from '@/services/http/errors';
import { useClient, useClientPets } from '../hooks/useClients';
import '../i18n';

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

function ClientDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

/** Client profile with their pet list (linked to each pet's detail page). */
export function ClientDetailPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const clientId = Number(idParam);
  const { data: client, isPending: clientPending, error: clientError, refetch: refetchClient } =
    useClient(clientId);
  const {
    data: clientWithPets,
    isPending: petsPending,
    error: petsError,
    refetch: refetchPets,
  } = useClientPets(clientId);

  const invalidId = !idParam || !Number.isInteger(clientId) || clientId <= 0;

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('clients.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/clients')}>
          <ArrowLeft />
          {t('clients.detail.backToClients')}
        </Button>
      </div>
    );
  } else if (clientPending || petsPending) {
    content = <ClientDetailSkeleton />;
  } else if (clientError || petsError) {
    const message = getApiError(clientError ?? petsError).message;
    const onRetry = () => {
      if (clientError) void refetchClient();
      else void refetchPets();
    };
    content = <ErrorState message={message} onRetry={onRetry} />;
  } else if (!client || !clientWithPets) {
    content = (
      <EmptyState
        icon={Users}
        mascot="pashu-thinking"
        title={t('clients.detail.notFoundTitle')}
        description={t('clients.detail.notFoundDescription')}
      />
    );
  } else {
    const pets = clientWithPets.pets;

    content = (
      <>
        <Card>
          <CardHeader>
            <CardTitle>{client.name}</CardTitle>
            <CardDescription>{t('clients.detail.clientNumber', { id: client.id })}</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailRow label={t('clients.field.email')} value={client.email ?? '—'} />
              <DetailRow label={t('clients.field.phone')} value={client.phone ?? '—'} />
              <DetailRow label={t('clients.field.address')} value={client.address ?? '—'} />
              <DetailRow label={t('clients.field.documentId')} value={client.document_id ?? '—'} />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('clients.detail.petsTitle')}</CardTitle>
            <CardDescription>{t('clients.detail.petsDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            {pets.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('clients.detail.petsEmpty')}</p>
            ) : (
              <ul className="flex flex-col">
                {pets.map((pet, index) => {
                  const species = SPECIES_OPTIONS.find((option) => option.id === pet.species_id);
                  return (
                    <li key={pet.id}>
                      {index > 0 && <Separator className="my-2" />}
                      <Link
                        to={`/pets/${pet.id}`}
                        className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent"
                      >
                        <PawPrint className="size-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{pet.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {species?.name ?? '—'}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={client?.name ?? t('clients.detail.title')}
        description={t('clients.detail.description')}
      >
        <Button variant="outline" onClick={() => navigate('/clients')}>
          <ArrowLeft />
          {t('clients.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}