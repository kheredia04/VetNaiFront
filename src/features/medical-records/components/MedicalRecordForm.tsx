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
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n';
import '../i18n';
import { medicalRecordUpdateSchema, type MedicalRecordUpdateFormValues } from '../schemas/medical-record.schema';

/** Raw values produced by the form inputs (all optional texts). */
interface MedicalRecordFormInputs {
  diagnosis: string;
  treatment: string;
  notes: string;
}

/** Editable fields with null allowed (API resources return nullable strings). */
interface MedicalRecordFormDefaults {
  diagnosis?: string | null;
  treatment?: string | null;
  notes?: string | null;
}

function buildDefaultInputs(defaultValues?: MedicalRecordFormDefaults): MedicalRecordFormInputs {
  return {
    diagnosis: defaultValues?.diagnosis ?? '',
    treatment: defaultValues?.treatment ?? '',
    notes: defaultValues?.notes ?? '',
  };
}

interface MedicalRecordFormProps {
  mode: 'create' | 'edit';
  defaultValues?: MedicalRecordFormDefaults;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: MedicalRecordUpdateFormValues) => void;
}

/**
 * Create/edit medical record form (diagnosis, treatment, notes). The
 * clinic id is injected by the create page from the auth store, so
 * the form itself only validates the three editable text fields.
 */
export function MedicalRecordForm({ mode, defaultValues, pending, onSubmit }: MedicalRecordFormProps) {
  const { t } = useI18n();
  const form = useForm<MedicalRecordFormInputs>({
    resolver: zodResolver(medicalRecordUpdateSchema) as unknown as Resolver<MedicalRecordFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as MedicalRecordUpdateFormValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          control={form.control}
          name="diagnosis"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('medicalRecords.form.diagnosis.label')}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t('medicalRecords.form.diagnosis.placeholder')}
                  maxLength={255}
                  {...field}
                />
              </FormControl>
              <FormDescription>{t('medicalRecords.form.maxLength')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="treatment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('medicalRecords.form.treatment.label')}</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder={t('medicalRecords.form.treatment.placeholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('medicalRecords.form.notes.label')}</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  placeholder={t('medicalRecords.form.notes.placeholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('medicalRecords.form.save') : t('medicalRecords.form.create')}
        </Button>
      </form>
    </Form>
  );
}
