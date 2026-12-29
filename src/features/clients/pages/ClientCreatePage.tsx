import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { ClientForm } from '../components/ClientForm';
import '../i18n';

/** Form page for creating a new client (optionally with their first pet). */
export function ClientCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('clients.new')} description={t('clients.create.description')}>
        <Button variant="outline" onClick={() => navigate('/clients')}>
          <ArrowLeft />
          {t('clients.back')}
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <ClientForm mode="create" onSuccess={() => navigate('/clients')} />
        </CardContent>
      </Card>
    </div>
  );
}