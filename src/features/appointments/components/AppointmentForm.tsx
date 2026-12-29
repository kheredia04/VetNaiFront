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
import { Textarea } from '@/components/ui/textarea';
import { useClientPets, useClients } from '@/features/clients/hooks/useClients';
import { appointmentSchema, type AppointmentFormValues } from '../schemas/appointment.schema';
import { toDatetimeLocalValue } from '../utils/format';
import { AppointmentAvailability } from './AppointmentAvailability';
import { useClinicSpecialties } from '../hooks/useAppointments';

/** Raw values produced by the form inputs (selects send strings). */
interface AppointmentFormInputs {
  pet_owner_id: string;
  pet_id: string;
  clinic_specialty_id: string;
  date: string;
  notes: string;
}

/** Editable subset of an appointment used to prefill the form. */
export interface AppointmentFormDefaultValues {
  pet_id?: number;
  pet_owner_id?: number;
  clinic_specialty_id?: number;
  date?: string;
  notes?: string | null;
}

function buildDefaultInputs(defaultValues?: AppointmentFormDefaultValues): AppointmentFormInputs {
  return {
    pet_owner_id: defaultValues?.pet_owner_id !== undefined ? String(defaultValues.pet_owner_id) : '',
    pet_id: defaultValues?.pet_id !== undefined ? String(defaultValues.pet_id) : '',
    clinic_specialty_id:
      defaultValues?.clinic_specialty_id !== undefined
        ? String(defaultValues.clinic_specialty_id)
        : '',
    date: toDatetimeLocalValue(defaultValues?.date),
    notes: defaultValues?.notes ?? '',
  };
}

interface AppointmentFormProps {
  mode: 'create' | 'edit';
  defaultValues?: AppointmentFormDefaultValues;
  /** Label of the preselected pet (kept selectable when its owner's list loads). */
  currentPetName?: string;
  /** Whether the submit mutation is in flight. */
  pending?: boolean;
  onSubmit: (values: AppointmentFormValues) => void;
}

/**
 * Create/edit appointment form. Owner and pet selects cascade (the
 * pet list comes from the owner's pets); the specialty select derives
 * its options from the clinic's existing appointments because the
 * backend has no specialty catalog endpoint.
 */
export function AppointmentForm({
  mode,
  defaultValues,
  currentPetName,
  pending,
  onSubmit,
}: AppointmentFormProps) {
  const { data: owners } = useClients();
  const { data: specialties, isPending: specialtiesPending } = useClinicSpecialties();

  const form = useForm<AppointmentFormInputs>({
    resolver: zodResolver(appointmentSchema) as unknown as Resolver<AppointmentFormInputs>,
    defaultValues: buildDefaultInputs(defaultValues),
  });

  const ownerId = Number(form.watch('pet_owner_id'));
  const { data: ownerWithPets, isPending: petsPending } = useClientPets(ownerId);

  // The preselected pet must stay selectable even while the owner's
  // pet list loads (or if the pivot relation no longer includes it).
  const petOptions = [...(ownerWithPets?.pets ?? [])];
  if (
    defaultValues?.pet_id !== undefined &&
    !petOptions.some((pet) => pet.id === defaultValues.pet_id)
  ) {
    petOptions.unshift({
      id: defaultValues.pet_id,
      name: currentPetName ?? `Pet #${defaultValues.pet_id}`,
    } as (typeof petOptions)[number]);
  }

  const specialtyId = Number(form.watch('clinic_specialty_id'));
  const specialtyOptionsEmpty = !specialtiesPending && (specialties?.length ?? 0) === 0;

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values as unknown as AppointmentFormValues);
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="pet_owner_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Owner</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    // Reset the pet when the owner changes.
                    form.setValue('pet_id', '');
                  }}
                >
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

          <FormField
            control={form.control}
            name="pet_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pet</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={ownerId <= 0}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={ownerId <= 0 ? 'Select an owner first' : 'Select a pet'}
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {petOptions.map((pet) => (
                      <SelectItem key={pet.id} value={String(pet.id)}>
                        {pet.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {petsPending && ownerId > 0 && (
                  <FormDescription>Loading pets…</FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="clinic_specialty_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Specialty</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a specialty" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(specialties ?? []).map((specialty) => (
                      <SelectItem key={specialty.id} value={String(specialty.id)}>
                        {specialty.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {specialtyOptionsEmpty && (
                  <FormDescription>
                    No specialties with appointments yet — the backend has no specialty catalog
                    endpoint, so specialties appear here once they have at least one appointment.
                  </FormDescription>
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
                <FormLabel>Date and time</FormLabel>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (optional)</FormLabel>
              <FormControl>
                <Textarea rows={3} placeholder="Reason for the visit, symptoms…" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <AppointmentAvailability clinicSpecialtyId={specialtyId} />

        <Button type="submit" className="gap-2" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === 'edit' ? 'Save changes' : 'Create appointment'}
        </Button>
      </form>
    </Form>
  );
}
