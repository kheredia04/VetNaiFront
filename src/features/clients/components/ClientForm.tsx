import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm, type FieldPath, type Resolver } from 'react-hook-form';
import { toast } from 'sonner';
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
import { SPECIES_OPTIONS } from '@/lib/constants';
import { getApiError } from '@/services/http/errors';
import { useCreateClient, useSaveOwnerWithPets, useUpdateClient } from '../hooks/useClients';
import { clientWithPetFormSchema } from '../schemas/client.schema';
import type { ClientWithPetFormValues } from '../types/client.types';
import type { PetSex } from '@/features/pets/types/pet.types';

const PET_SEX_OPTIONS: Array<{ value: PetSex; label: string }> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'unknown', label: 'Unknown' },
];

/**
 * Backend validation keys use the nested request shape
 * (petowner.* / pet.*); this maps them onto the flat form field names.
 */
const FIELD_ERROR_TO_FORM_FIELD: Record<string, FieldPath<ClientWithPetFormValues>> = {
  'petowner.name': 'name',
  'petowner.email': 'email',
  'petowner.phone': 'phone',
  'petowner.address': 'address',
  'petowner.document_id': 'document_id',
  'pet.name': 'petName',
  'pet.sex': 'petSex',
  'pet.species_id': 'petSpeciesId',
  'pet.birth_date': 'petBirthDate',
  'pet.weight': 'petWeight',
};

interface ClientFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<ClientWithPetFormValues>;
  /** Owner id used by the update mutation. */
  clientId?: number;
  /** Called after any successful create/update. */
  onSuccess?: () => void;
}

/**
 * Client form with an optional pet section. Simple mode talks to
 * POST/PUT /pet-owner; when "register a pet" is active the combined
 * POST /pet-owner/save-owner-pets endpoint is used instead.
 */
export function ClientForm({ mode, defaultValues, clientId, onSuccess }: ClientFormProps) {
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const saveOwnerWithPets = useSaveOwnerWithPets();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const form = useForm<ClientWithPetFormValues>({
    // The schema marks email as optional at the type level (it is only
    // required by superRefine when no pet is registered), so the resolver
    // is cast onto the flat form value type. Runtime output matches
    // ClientWithPetFormValues: every field is always present via defaults.
    resolver: zodResolver(clientWithPetFormSchema) as unknown as Resolver<ClientWithPetFormValues>,
    defaultValues: {
      name: defaultValues?.name ?? '',
      email: defaultValues?.email ?? '',
      phone: defaultValues?.phone ?? '',
      address: defaultValues?.address ?? '',
      document_id: defaultValues?.document_id ?? '',
      registerPet: defaultValues?.registerPet ?? false,
      petName: defaultValues?.petName ?? '',
      petSex: defaultValues?.petSex ?? '',
      petSpeciesId: defaultValues?.petSpeciesId ?? '',
      petBirthDate: defaultValues?.petBirthDate ?? '',
      petWeight: defaultValues?.petWeight ?? '',
    },
  });

  const registerPet = form.watch('registerPet');

  const onSubmit = form.handleSubmit(async (values) => {
    setGlobalError(null);

    try {
      if (values.registerPet) {
        await saveOwnerWithPets.mutateAsync({
          petowner: {
            name: values.name,
            phone: values.phone,
            email: values.email.trim() ? values.email : undefined,
            address: values.address,
            document_id: values.document_id.trim() ? values.document_id : undefined,
          },
          pet: {
            name: values.petName,
            sex: values.petSex as PetSex,
            species_id: Number(values.petSpeciesId),
            birth_date: values.petBirthDate.trim() ? values.petBirthDate : undefined,
            weight: values.petWeight.trim() ? Number(values.petWeight) : undefined,
          },
          pivot: { role: 'guardian' },
        });
        toast.success('Client and pet registered');
      } else if (clientId) {
        await updateClient.mutateAsync({
          id: clientId,
          payload: {
            name: values.name,
            email: values.email,
            phone: values.phone || undefined,
            address: values.address || undefined,
            document_id: values.document_id || undefined,
          },
        });
        toast.success('Client updated');
      } else {
        await createClient.mutateAsync({
          name: values.name,
          email: values.email,
          phone: values.phone || undefined,
          address: values.address || undefined,
          document_id: values.document_id || undefined,
        });
        toast.success('Client created');
      }
      onSuccess?.();
    } catch (error) {
      const apiError = getApiError(error);
      const fieldErrors = apiError.fieldErrors;

      if (fieldErrors && Object.keys(fieldErrors).length > 0) {
        let mapped = 0;
        for (const [key, messages] of Object.entries(fieldErrors)) {
          const formField = FIELD_ERROR_TO_FORM_FIELD[key];
          if (formField && messages.length > 0) {
            form.setError(formField, { message: messages[0] });
            mapped += 1;
          }
        }
        if (mapped === 0) {
          setGlobalError(apiError.message);
        }
      } else {
        setGlobalError(apiError.message);
      }
    }
  });

  const isPending =
    createClient.isPending || updateClient.isPending || saveOwnerWithPets.isPending;

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Full name" {...field} />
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
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="you@example.com" {...field} />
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
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input placeholder="+54 11 5555-0100" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input placeholder="Street, city" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="document_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Document ID</FormLabel>
              <FormControl>
                <Input placeholder="DNI / passport number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="button"
          variant={registerPet ? 'secondary' : 'outline'}
          onClick={() => form.setValue('registerPet', !registerPet, { shouldValidate: true })}
        >
          {registerPet ? 'Remove pet section' : 'Also register a pet'}
        </Button>

        {registerPet && (
          <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="petName"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Pet name</FormLabel>
                  <FormControl>
                    <Input placeholder="Pet name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="petSex"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet sex</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a sex" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PET_SEX_OPTIONS.map((option) => (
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

            <FormField
              control={form.control}
              name="petSpeciesId"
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
              name="petBirthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet birth date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="petWeight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet weight (kg)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0" placeholder="e.g. 12.5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {globalError && (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {globalError}
          </p>
        )}

        <Button type="submit" className="gap-2" disabled={isPending}>
          {isPending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? 'Save changes' : 'Create client'}
        </Button>
      </form>
    </Form>
  );
}