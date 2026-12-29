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
import { scheduleSchema, type ScheduleFormValues } from '../schemas/schedule.schema';
import '../i18n';

const WEEKDAY_VALUES = ['0', '1', '2', '3', '4', '5', '6'] as const;

/** Raw values produced by the form inputs (selects send strings). */
interface ScheduleFormInputs {
  clinic_specialty_id: string;
  weekday: string;
  start_time: string;
  end_time: string;
  enabled: string;
}

/** Editable subset of a schedule used to prefill the form. */
export interface ScheduleFormDefaults {
  clinic_specialty_id?: number;
  weekday?: number;
  start_time?: string | null;
  end_time?: string | null;
  enabled?: boolean | number | null;
}

/** "09:00:00" or "09:00" -> "09:00". */
function toTimeInputValue(value?: string | null): string {
  return value ? value.slice(0, 5) : '';
}

function buildDefaultInputs(defaultValues?: ScheduleFormDefaults): ScheduleFormInputs {
  return {
    clinic_specialty_id:
      defaultValues?.clinic_specialty_id !== undefined
        ? String(defaultValues.clinic_specialty_id)
        : '',
    weekday: defaultValues?.weekday !== undefined ? String(defaultValues.weekday) : '',
    start_time: toTimeInputValue(defaultValues?.start_time),
    end_time: toTimeInputValue(defaultValues?.end_time),
    enabled:
      defaultValues?.enabled === undefined || defaultValues?.enabled === null
        ? 'true'
        : defaultValues.enabled
          ? 'true'
          : 'false',
  };
}

interface ScheduleFormProps {
  mode: 'create' | 'edit';
  defaultValues?: ScheduleFormDefaults;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: ScheduleFormValues) => void;
}

/**
 * Create/edit schedule form. Specialty options are derived from the
 * clinic's existing appointments because the backend exposes no
 * specialty catalog endpoint.
 */
export function ScheduleForm({ mode, defaultValues, pending, onSubmit }: ScheduleFormProps) {
  const { t } = useI18n();
  const { data: specialties, isPending: specialtiesPending } = useClinicSpecialties();

  const form = useForm<ScheduleFormInputs>({
    resolver: zodResolver(scheduleSchema) as unknown as Resolver<ScheduleFormInputs>,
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
      name: t('schedules.specialtyFallback', { id: defaultValues.clinic_specialty_id }),
    });
  }
  const specialtyOptionsEmpty = !specialtiesPending && specialtyOptions.length === 0;

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as ScheduleFormValues);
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
                <FormLabel>{t('schedules.field.specialty')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('schedules.form.specialtyPlaceholder')} />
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
                  <FormDescription>{t('schedules.form.specialtyEmptyDescription')}</FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="weekday"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('schedules.field.weekday')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('schedules.form.weekdayPlaceholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {WEEKDAY_VALUES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {t(`schedules.weekday.${value}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="start_time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('schedules.field.startTime')}</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="end_time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('schedules.field.endTime')}</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="enabled"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('schedules.field.status')}</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder={t('schedules.form.statusPlaceholder')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="true">{t('schedules.status.enabled')}</SelectItem>
                  <SelectItem value="false">{t('schedules.status.disabled')}</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('schedules.form.save') : t('schedules.form.create')}
        </Button>
      </form>
    </Form>
  );
}
