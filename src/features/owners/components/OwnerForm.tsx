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
import { useI18n } from '@/i18n';
import { ownerSchema, type OwnerFormValues } from '../schemas/owner.schema';
import '../i18n';

/**
 * Raw values produced by the form inputs. The zod resolver validates
 * them and returns OwnerFormValues at submit time.
 */
interface OwnerFormInputs {
  name: string;
  email: string;
  phone: string;
}

function buildDefaultInputs(defaultValues?: Partial<OwnerFormValues>): OwnerFormInputs {
  return {
    name: defaultValues?.name ?? '',
    email: defaultValues?.email ?? '',
    phone: defaultValues?.phone ?? '',
  };
}

interface OwnerFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<OwnerFormValues>;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: OwnerFormValues) => void;
}

/** Create/edit clinic owner form (name, email, phone). */
export function OwnerForm({ mode, defaultValues, pending, onSubmit }: OwnerFormProps) {
  const { t } = useI18n();
  const form = useForm<OwnerFormInputs>({
    resolver: zodResolver(ownerSchema) as unknown as Resolver<OwnerFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as OwnerFormValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('owners.field.name')}</FormLabel>
              <FormControl>
                <Input placeholder={t('owners.form.namePlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('owners.field.email')}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder={t('owners.form.emailPlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('owners.form.phoneLabel')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('owners.form.phonePlaceholder')} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('owners.form.save') : t('owners.form.create')}
        </Button>
      </form>
    </Form>
  );
}
