import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { toast } from 'sonner';
import { getApiError } from '@/services/http/errors';
import { useCreatePet } from '../hooks/usePets';
import { PetForm } from '../components/PetForm';
import type { PetFormValues } from '../schemas/pet.schema';

/** Form page for registering a new pet. */
export function PetCreatePage() {
  const navigate = useNavigate();
  const createPet = useCreatePet();

  const handleSubmit = async (values: PetFormValues) => {
    try {
      await createPet.mutateAsync(values);
      toast.success('Pet created');
      navigate('/pets');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="New pet" description="Register a new patient for your clinic.">
        <Button variant="outline" onClick={() => navigate('/pets')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <PetForm mode="create" pending={createPet.isPending} onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}