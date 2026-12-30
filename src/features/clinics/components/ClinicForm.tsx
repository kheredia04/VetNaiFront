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
import { clinicSchema, clinicUpdateSchema, type ClinicFormValues } from '../schemas/clinic.schema';
import '../i18n';

const DEFAULT_PRIMARY = '#0EA5E9';
const DEFAULT_SECONDARY = '#F59E0B';

/**
 * Raw values produced by the form inputs. The zod resolver validates and
 * transforms them into the active mode's shape at submit time.
 */
interface ClinicFormInputs {
  name: string;
  description: string;
  domain: string;
  responsible_name?: string;
  responsible_email?: string;
  responsible_password?: string;
  responsible_password_confirmation?: string;
  primary_color: string;
  secondary_color: string;
}

interface ClinicFormDefaults {
  name?: string;
  description?: string;
  domain?: string;
  responsible_name?: string;
  responsible_email?: string;
  primary_color?: string | null;
  secondary_color?: string | null;
}

function buildDefaultInputs(defaultValues?: ClinicFormDefaults): ClinicFormInputs {
  return {
    name: defaultValues?.name ?? '',
    description: defaultValues?.description ?? '',
    domain: defaultValues?.domain ?? '',
    responsible_name: defaultValues?.responsible_name ?? '',
    responsible_email: defaultValues?.responsible_email ?? '',
    responsible_password: '',
    responsible_password_confirmation: '',
    primary_color: defaultValues?.primary_color ?? DEFAULT_PRIMARY,
    secondary_color: defaultValues?.secondary_color ?? DEFAULT_SECONDARY,
  };
}

interface ClinicFormProps {
  mode: 'create' | 'edit';
  defaultValues?: ClinicFormDefaults;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: ClinicFormValues) => void;
}

/**
 * Create/edit clinic form. Create also registers the responsible user
 * (owner/admin account) and the brand colors; edit updates the clinic data
 * and brand colors.
 */
export function ClinicForm({ mode, defaultValues, pending, onSubmit }: ClinicFormProps) {
  const { t } = useI18n();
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
          <fieldset className="flex flex-col gap-4 rounded-xl border p-4">
            <legend className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t('clinics.form.responsibleSection')}
            </legend>
            <p className="text-xs text-muted-foreground">
              {t('clinics.form.responsibleHint')}
            </p>

            <FormField
              control={form.control}
              name="responsible_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('clinics.form.responsibleName')}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('clinics.form.responsibleNamePlaceholder')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsible_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('clinics.form.responsibleEmail')}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={t('clinics.form.responsibleEmailPlaceholder')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="responsible_password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('clinics.form.responsiblePassword')}</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="responsible_password_confirmation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('clinics.form.responsiblePasswordConfirmation')}</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </fieldset>
        )}

        <fieldset className="flex flex-col gap-4 rounded-xl border p-4">
          <legend className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t('clinics.form.brandSection')}
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="primary_color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('clinics.field.primaryColor')}</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input
                        type="color"
                        className="h-10 w-16 cursor-pointer p-1"
                        {...field}
                      />
                    </FormControl>
                    <span className="text-xs text-muted-foreground">{field.value}</span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="secondary_color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('clinics.field.secondaryColor')}</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input
                        type="color"
                        className="h-10 w-16 cursor-pointer p-1"
                        {...field}
                      />
                    </FormControl>
                    <span className="text-xs text-muted-foreground">{field.value}</span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </fieldset>

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? t('clinics.form.save') : t('clinics.form.create')}
        </Button>
      </form>
    </Form>
  );
}
