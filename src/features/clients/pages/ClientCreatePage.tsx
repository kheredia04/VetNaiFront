import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { ClientForm } from '../components/ClientForm';

/** Form page for creating a new client (optionally with their first pet). */
export function ClientCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="New client" description="Register a pet owner for your clinic.">
        <Button variant="outline" onClick={() => navigate('/clients')}>
          <ArrowLeft />
          Back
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