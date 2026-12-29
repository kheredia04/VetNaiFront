import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import { useForm, type Resolver } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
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
import { useOwners } from '@/features/owners/hooks/useOwners';
import { useI18n } from '@/i18n';
import { clinicSchema, clinicUpdateSchema, type ClinicFormValues } from '../schemas/clinic.schema';
import '../i18n';

/**
 * Raw values produced by the form inputs: the owner Select arrives as a
 * string. The zod resolver validates, coerces and transforms them into
 * ClinicFormValues at submit time (owner_id is stripped on edit).
 */
interface ClinicFormInputs {
  name: string;
  description: string;
  domain: string;
  owner_id: string;
}

function buildDefaultInputs(defaultValues?: Partial<ClinicFormValues>): ClinicFormInputs {
  return {
    name: defaultValues?.name ?? '',
    description: defaultValues?.description ?? '',
    domain: defaultValues?.domain ?? '',
    owner_id: defaultValues?.owner_id !== undefined ? String(defaultValues.owner_id) : '',
  };
}

interface ClinicFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<ClinicFormValues>;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: ClinicFormValues) => void;
}

/**
 * Create/edit clinic form. Create validates name, description, domain
 * and owner; edit uses the update schema (name, description, domain),
 * which strips owner_id because the backend ignores it on PUT.
 */
export function ClinicForm({ mode, defaultValues, pending, onSubmit }: ClinicFormProps) {
  const { t } = useI18n();
  const { data: owners } = useOwners();
  const schema = mode === 'create' ? clinicSchema : clinicUpdateSchema;

  const form = useForm<ClinicFormInputs>({
    resolver: zodResolver(schema) as unknown as Resolver<ClinicFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const handleSubmit = form.handleSubmit((values) => {
    // The zod resolver has already applied coercions/transforms, so the
    // runtime values are the parsed shape for the active mode.
    onSubmit(values as unknown as ClinicFormValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('clinics.field.name')}</FormLabel>
              <FormControl>
                <Input placeholder={t('clinics.form.namePlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('clinics.field.description')}</FormLabel>
              <FormControl>
                <Input placeholder={t('clinics.form.descriptionPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="domain"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('clinics.field.domain')}</FormLabel>
              <FormControl>
                <Input placeholder={t('clinics.form.domainPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {mode === 'create' && (
          <FormField
            control={form.control}
            name="owner_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('clinics.form.ownerLabel')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('clinics.form.selectOwner')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(owners ?? []).map((owner) => (
                      <SelectItem key={owner.id} value={String(owner.id)}>
                        {owner.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('clinics.form.save') : t('clinics.form.create')}
        </Button>
      </form>
    </Form>
  );
}
