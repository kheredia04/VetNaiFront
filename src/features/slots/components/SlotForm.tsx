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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useClinicSpecialties } from '@/features/appointments/hooks/useAppointments';
import { useI18n } from '@/i18n';
import { slotSchema, type SlotFormValues } from '../schemas/slot.schema';
import '../i18n';

/** Raw values produced by the form inputs. */
interface SlotFormInputs {
  clinic_specialty_id: string;
  date: string;
  max_appointments: string;
}

/** Editable subset of a slot used to prefill the form. */
export interface SlotFormDefaults {
  clinic_specialty_id?: number;
  date?: string | null;
  max_appointments?: number | null;
}

function toDateInputValue(value?: string | null): string {
  return value ? value.slice(0, 10) : '';
}

function buildDefaultInputs(defaultValues?: SlotFormDefaults): SlotFormInputs {
  return {
    clinic_specialty_id:
      defaultValues?.clinic_specialty_id !== undefined
        ? String(defaultValues.clinic_specialty_id)
        : '',
    date: toDateInputValue(defaultValues?.date),
    max_appointments:
      defaultValues?.max_appointments !== undefined && defaultValues?.max_appointments !== null
        ? String(defaultValues.max_appointments)
        : '',
  };
}

interface SlotFormProps {
  mode: 'create' | 'edit';
  defaultValues?: SlotFormDefaults;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: SlotFormValues) => void;
}

/**
 * Create/edit slot form (specialty, date, max appointments). Specialty
 * options derive from the clinic's appointments because the backend
 * exposes no specialty catalog endpoint.
 */
export function SlotForm({ mode, defaultValues, pending, onSubmit }: SlotFormProps) {
  const { t } = useI18n();
  const { data: specialties, isPending: specialtiesPending } = useClinicSpecialties();

  const form = useForm<SlotFormInputs>({
    resolver: zodResolver(slotSchema) as unknown as Resolver<SlotFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  // Keep the preselected specialty selectable even if it has no
  // appointments (derived options only cover specialties with appointments).
  const specialtyOptions = [...(specialties ?? [])];
  if (
    defaultValues?.clinic_specialty_id !== undefined &&
    !specialtyOptions.some((specialty) => specialty.id === defaultValues.clinic_specialty_id)
  ) {
    specialtyOptions.unshift({
      id: defaultValues.clinic_specialty_id,
      name: t('slots.specialtyFallback', { id: defaultValues.clinic_specialty_id }),
    });
  }
  const specialtyOptionsEmpty = !specialtiesPending && specialtyOptions.length === 0;

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as SlotFormValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="clinic_specialty_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('slots.field.specialty')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('slots.form.specialtyPlaceholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {specialtyOptions.map((specialty) => (
                      <SelectItem key={specialty.id} value={String(specialty.id)}>
                        {specialty.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {specialtyOptionsEmpty && (
                  <FormDescription>{t('slots.form.specialtyEmptyDescription')}</FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('slots.field.date')}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="max_appointments"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('slots.field.maxAppointments')}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    step="1"
                    placeholder={t('slots.form.maxPlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('slots.form.maxDescription')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('slots.form.save') : t('slots.form.create')}
        </Button>
      </form>
    </Form>
  );
}
