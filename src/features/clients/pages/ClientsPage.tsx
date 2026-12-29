import { Plus, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { useClients, useDeleteClient } from '../hooks/useClients';
import { ClientSearch } from '../components/ClientSearch';
import { ClientTable } from '../components/ClientTable';
import '../i18n';

/** Clients list with client-side search (the backend has no search endpoint). */
export function ClientsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const { data: clients, isPending, error, refetch } = useClients();
  const deleteClient = useDeleteClient();

  const normalizedTerm = searchTerm.trim().toLowerCase();
  const filteredClients = (clients ?? []).filter((client) => {
    if (!normalizedTerm) return true;
    return [client.name, client.email, client.phone].some(
      (value) => value?.toLowerCase().includes(normalizedTerm),
    );
  });

  const handleDelete = (id: number) => {
    deleteClient.mutate(id, {
      onSuccess: () => toast.success(t('clients.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <ClientTable clients={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (filteredClients.length === 0) {
    content = (
      <EmptyState
        icon={Users}
        mascot="cat-happy"
        title={searchTerm ? t('clients.empty.searchTitle') : t('clients.empty.title')}
        description={
          searchTerm ? t('clients.empty.searchDescription') : t('clients.empty.description')
        }
      >
        {!searchTerm && (
          <Button onClick={() => navigate('/clients/new')}>
            <Plus />
            {t('clients.new')}
          </Button>
        )}
      </EmptyState>
    );
  } else {
    content = <ClientTable clients={filteredClients} onDelete={handleDelete} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('clients.title')} description={t('clients.description')}>
        <Button onClick={() => navigate('/clients/new')}>
          <Plus />
          {t('clients.new')}
        </Button>
      </PageHeader>
      <ClientSearch onSearch={setSearchTerm} />
      {content}
    </div>
  );
}