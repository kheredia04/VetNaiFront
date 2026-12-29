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
import '../i18n';
import {
  vaccinationFormSchema,
  type VaccinationFormInputValues,
} from '../schemas/vaccination.schema';

/** Raw values produced by the form inputs. */
interface VaccinationFormInputs {
  vaccine_name: string;
  date_administered: string;
  next_due_date: string;
}

/** Editable fields with null allowed (API resources return nullable dates). */
interface VaccinationFormDefaults {
  vaccine_name?: string | null;
  date_administered?: string | null;
  next_due_date?: string | null;
}

/** "2026-01-15" or "2026-01-15T00:00:00.000000Z" -> "2026-01-15". */
function toDateInputValue(value?: string | null): string {
  return value ? value.slice(0, 10) : '';
}

function buildDefaultInputs(defaultValues?: VaccinationFormDefaults): VaccinationFormInputs {
  return {
    vaccine_name: defaultValues?.vaccine_name ?? '',
    date_administered: toDateInputValue(defaultValues?.date_administered),
    next_due_date: toDateInputValue(defaultValues?.next_due_date),
  };
}

interface VaccinationFormProps {
  mode: 'create' | 'edit';
  defaultValues?: VaccinationFormDefaults;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: VaccinationFormInputValues) => void;
}

/**
 * Create/edit vaccination form (vaccine name, date administered,
 * next due date). The clinic id is injected by the page from the auth
 * store, so the form only validates the three editable fields.
 */
export function VaccinationForm({
  mode,
  defaultValues,
  pending,
  onSubmit,
}: VaccinationFormProps) {
  const { t } = useI18n();
  const form = useForm<VaccinationFormInputs>({
    resolver: zodResolver(vaccinationFormSchema) as unknown as Resolver<VaccinationFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as VaccinationFormInputValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          control={form.control}
          name="vaccine_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('vaccinations.form.vaccineName.label')}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t('vaccinations.form.vaccineName.placeholder')}
                  maxLength={255}
                  {...field}
                />
              </FormControl>
              <FormDescription>{t('vaccinations.form.maxLength')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="date_administered"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('vaccinations.form.dateAdministered.label')}</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="next_due_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('vaccinations.form.nextDueDate.label')}</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('vaccinations.form.save') : t('vaccinations.form.create')}
        </Button>
      </form>
    </Form>
  );
}
