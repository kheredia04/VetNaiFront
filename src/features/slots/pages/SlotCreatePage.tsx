import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { SlotForm } from '../components/SlotForm';
import { useCreateSlot } from '../hooks/useSlots';
import { slotSchema, type SlotFormValues } from '../schemas/slot.schema';

/** Form page for creating a daily capacity slot. */
export function SlotCreatePage() {
  const navigate = useNavigate();
  const createSlot = useCreateSlot();

  const handleSubmit = async (values: SlotFormValues) => {
    const parsed = slotSchema.safeParse(values);
    if (!parsed.success) {
      toast.error('Invalid slot data');
      return;
    }

    try {
      await createSlot.mutateAsync(parsed.data);
      toast.success('Slot created');
      navigate('/slots');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="New slot"
        description="Create a daily capacity slot for a specialty."
      >
        <Button variant="outline" onClick={() => navigate('/slots')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="pt-6">
          <SlotForm mode="create" pending={createSlot.isPending} onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}
