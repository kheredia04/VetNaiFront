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
import { clinicSchema, clinicUpdateSchema, type ClinicFormValues } from '../schemas/clinic.schema';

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
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Clinic name" {...field} />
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
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="What this clinic does" {...field} />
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
              <FormLabel>Domain</FormLabel>
              <FormControl>
                <Input placeholder="e.g. kenavet.test" {...field} />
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
                <FormLabel>Business owner</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select an owner" />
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
          {mode === 'edit' ? 'Save changes' : 'Create clinic'}
        </Button>
      </form>
    </Form>
  );
}
