import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import { useForm, type Resolver } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/i18n';
import { groomingSchema, type GroomingFormValues } from '../schemas/grooming.schema';
import '../i18n';

/** Raw values produced by the form inputs. */
interface GroomingFormInputs {
  type: string;
  date: string;
  price: string;
}

/** Editable fields with null allowed (API resources return nullable values). */
interface GroomingFormDefaults {
  type?: string | null;
  date?: string | null;
  price?: string | number | null;
}

/** "2026-03-10" or "2026-03-10T00:00:00.000000Z" -> "2026-03-10". */
function toDateInputValue(value?: string | null): string {
  return value ? value.slice(0, 10) : '';
}

function buildDefaultInputs(defaultValues?: GroomingFormDefaults): GroomingFormInputs {
  return {
    type: defaultValues?.type ?? '',
    date: toDateInputValue(defaultValues?.date),
    price:
      defaultValues?.price !== undefined && defaultValues?.price !== null
        ? String(defaultValues.price)
        : '',
  };
}

interface GroomingFormProps {
  mode: 'create' | 'edit';
  defaultValues?: GroomingFormDefaults;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: GroomingFormValues) => void;
}

/**
 * Create/edit grooming service form (type, date, price). PUT reuses
 * GroomingServiceRequest, so all three fields are required on both
 * create and edit.
 */
export function GroomingForm({ mode, defaultValues, pending, onSubmit }: GroomingFormProps) {
  const { t } = useI18n();
  const form = useForm<GroomingFormInputs>({
    resolver: zodResolver(groomingSchema) as unknown as Resolver<GroomingFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as GroomingFormValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('grooming.field.serviceType')}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t('grooming.form.typePlaceholder')}
                  maxLength={255}
                  {...field}
                />
              </FormControl>
              <FormDescription>{t('grooming.form.typeDescription')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('grooming.field.date')}</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('grooming.field.price')}</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" min="0" placeholder="0.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('grooming.form.save') : t('grooming.form.create')}
        </Button>
      </form>
    </Form>
  );
}
