import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { SlotForm } from '../components/SlotForm';
import { useCreateSlot } from '../hooks/useSlots';
import { slotSchema, type SlotFormValues } from '../schemas/slot.schema';
import '../i18n';

/** Form page for creating a daily capacity slot. */
export function SlotCreatePage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const createSlot = useCreateSlot();

  const handleSubmit = async (values: SlotFormValues) => {
    const parsed = slotSchema.safeParse(values);
    if (!parsed.success) {
      toast.error(t('slots.toast.invalid'));
      return;
    }

    try {
      await createSlot.mutateAsync(parsed.data);
      toast.success(t('slots.toast.created'));
      navigate('/slots');
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('slots.create.title')}
        description={t('slots.create.description')}
      >
        <Button variant="outline" onClick={() => navigate('/slots')}>
          <ArrowLeft />
          {t('slots.back')}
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
