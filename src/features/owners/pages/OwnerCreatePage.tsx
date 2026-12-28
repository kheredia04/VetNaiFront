import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { toast } from 'sonner';
import { getApiError } from '@/services/http/errors';
import { OwnerForm } from '../components/OwnerForm';
import { useCreateOwner } from '../hooks/useOwners';
import type { OwnerFormValues } from '../schemas/owner.schema';

/** Form page for registering a new clinic owner. */
export function OwnerCreatePage() {
  const navigate = useNavigate();
  const createOwner = useCreateOwner();

  const handleSubmit = async (values: OwnerFormValues) => {
    try {
      await createOwner.mutateAsync(values);
      toast.success('Owner created');
      navigate('/owners');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="New owner" description="Register a new business owner.">
        <Button variant="outline" onClick={() => navigate('/owners')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <OwnerForm mode="create" pending={createOwner.isPending} onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}
