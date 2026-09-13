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
import { useClients } from '@/features/clients/hooks/useClients';
import { SPECIES_OPTIONS } from '@/lib/constants';
import { petSchema, type PetFormValues } from '../schemas/pet.schema';
import type { PetSex } from '../types/pet.types';

const SEX_OPTIONS: Array<{ value: PetSex; label: string }> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'unknown', label: 'Unknown' },
];

/**
 * Raw values produced by the form inputs: Selects and number/date inputs
 * arrive as strings. The zod resolver validates, coerces and transforms
 * them into PetFormValues at submit time.
 */
interface PetFormInputs {
  name: string;
  breed: string;
  sex: string;
  birth_date: string;
  color: string;
  weight: string;
  health_status: string;
  sterilized: string;
  microchip_code: string;
  species_id: string;
  pet_owner_id: string;
}

function buildDefaultInputs(defaultValues?: Partial<PetFormValues>): PetFormInputs {
  return {
    name: defaultValues?.name ?? '',
    breed: defaultValues?.breed ?? '',
    sex: defaultValues?.sex ?? '',
    birth_date: defaultValues?.birth_date ?? '',
    color: defaultValues?.color ?? '',
    weight: defaultValues?.weight !== undefined ? String(defaultValues.weight) : '',
    health_status: defaultValues?.health_status ?? '',
    sterilized:
      defaultValues?.sterilized === undefined
        ? ''
        : defaultValues.sterilized
          ? 'yes'
          : 'no',
    microchip_code: defaultValues?.microchip_code ?? '',
    species_id:
      defaultValues?.species_id !== undefined ? String(defaultValues.species_id) : '',
    pet_owner_id:
      defaultValues?.pet_owner_id !== undefined ? String(defaultValues.pet_owner_id) : '',
  };
}

interface PetFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<PetFormValues>;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: PetFormValues) => void;
}

/**
 * Create/edit pet form. The zod resolver validates the raw string values
 * and applies the coercions (species id, weight, sterilized) at submit
 * time, so the handler receives the transformed PetFormValues.
 */
export function PetForm({ mode, defaultValues, pending, onSubmit }: PetFormProps) {
  const { data: clients } = useClients();

  const form = useForm<PetFormInputs>({
    resolver: zodResolver(petSchema) as unknown as Resolver<PetFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const handleSubmit = form.handleSubmit((values) => {
    // The zod resolver has already applied coercions/transforms, so the
    // runtime values are the parsed PetFormValues shape.
    onSubmit(values as unknown as PetFormValues);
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
                <Input placeholder="Pet name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="species_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Species</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a species" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SPECIES_OPTIONS.map((species) => (
                      <SelectItem key={species.id} value={String(species.id)}>
                        {species.name}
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
            name="sex"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sex</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a sex" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SEX_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="birth_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Birth date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="breed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Breed</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Labrador" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Color</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Brown" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="weight"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weight (kg)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" min="0" placeholder="e.g. 12.5" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="health_status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Health status</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Healthy" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="sterilized"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sterilized</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select an option" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="microchip_code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Microchip code</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 981020000000000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="pet_owner_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Client (optional)</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {(clients ?? []).map((client) => (
                    <SelectItem key={client.id} value={String(client.id)}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? 'Save changes' : 'Create pet'}
        </Button>
      </form>
    </Form>
  );
}