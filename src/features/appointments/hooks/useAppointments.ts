import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appointmentsApi } from '../api/appointmentsApi';
import type { AppointmentFormValues } from '../schemas/appointment.schema';
import type {
  AppointmentsQueryParams,
  AvailabilityPayload,
} from '../types/appointment.types';

/** Option for the clinic-specialty select. */
export interface ClinicSpecialtyOption {
  id: number;
  name: string;
}

/** Paginated appointment list (GET /appointments). */
export function useAppointments({
  page,
  perPage,
  search,
  sortBy,
  sortDirection,
  filters,
}: AppointmentsQueryParams) {
  return useQuery({
    queryKey: [
      'appointments',
      'list',
      page,
      perPage,
      search ?? '',
      sortBy ?? '',
      sortDirection ?? '',
      JSON.stringify(filters ?? {}),
    ],
    queryFn: async () => {
      const response = await appointmentsApi.list({
        page,
        perPage,
        search,
        sortBy,
        sortDirection,
        filters,
      });
      return response.data;
    },
  });
}

/** Upcoming appointments (scheduled/waiting, date >= now). */
export function useUpcomingAppointments(perPage: number) {
  return useQuery({
    queryKey: ['appointments', 'upcoming', perPage],
    queryFn: async () => {
      const response = await appointmentsApi.upcoming(perPage);
      return response.data;
    },
  });
}

/** All clinic appointments for a given day (defaults to today). */
export function useAppointmentsByDate(date?: string) {
  return useQuery({
    queryKey: ['appointments', 'by-date', date ?? 'today'],
    queryFn: async () => appointmentsApi.byDate(date),
  });
}

/** Availability of a clinic specialty (next ~30 days by default). */
export function useSpecialtyAvailability(clinicSpecialtyId: number) {
  return useQuery({
    queryKey: ['appointments', 'availability', clinicSpecialtyId],
    queryFn: async (): Promise<AvailabilityPayload> =>
      appointmentsApi.availability(clinicSpecialtyId),
    enabled: clinicSpecialtyId > 0,
  });
}

/**
 * Options for the clinic-specialty select. The backend exposes no
 * specialty catalog endpoint (verified gap), so they are derived from
 * the distinct specialties seen in the clinic's appointments
 * (GET /appointments/clinic embeds clinic_specialty.specialty).
 */
export function useClinicSpecialties() {
  return useQuery({
    queryKey: ['appointments', 'specialty-options'],
    queryFn: async (): Promise<ClinicSpecialtyOption[]> => {
      const payload = await appointmentsApi.clinic();
      const byId = new Map<number, ClinicSpecialtyOption>();

      for (const appointment of payload.appointments ?? []) {
        const clinicSpecialty = appointment.clinic_specialty;
        if (clinicSpecialty && !byId.has(clinicSpecialty.id)) {
          byId.set(clinicSpecialty.id, {
            id: clinicSpecialty.id,
            name: clinicSpecialty.specialty?.name ?? `Specialty #${clinicSpecialty.id}`,
          });
        }
      }

      return [...byId.values()];
    },
  });
}

/** Single appointment. Disabled for invalid ids. */
export function useAppointment(id: number) {
  return useQuery({
    queryKey: ['appointment', id],
    queryFn: async () => {
      const response = await appointmentsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AppointmentFormValues) => appointmentsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AppointmentFormValues }) =>
      appointmentsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['appointment', variables.id] });
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => appointmentsApi.cancel(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['appointment', id] });
    },
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => appointmentsApi.complete(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['appointment', id] });
    },
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => appointmentsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
