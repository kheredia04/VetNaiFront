import { httpClient } from '@/services/http/client';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { AppointmentFormValues } from '../schemas/appointment.schema';
import type {
  Appointment,
  AppointmentClinicPayload,
  AppointmentsQueryParams,
  AvailabilityPayload,
} from '../types/appointment.types';

/**
 * Appointment endpoints. Enveloped routes resolve ApiEnvelope; the
 * clinic, by-date and availability routes return their payload raw
 * (backend successResponse) and are typed accordingly.
 */
export const appointmentsApi = {
  /** GET /appointments -> { data: PaginatedData<Appointment> }. */
  list: ({ page, perPage, search, sortBy, sortDirection, filters }: AppointmentsQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Appointment>>>('/appointments', {
      params: {
        page,
        per_page: perPage,
        ...(search ? { search } : {}),
        ...(sortBy ? { sort_by: sortBy, sort_direction: sortDirection ?? 'asc' } : {}),
        ...(filters ?? {}),
      },
    }),
  /**
   * GET /appointments/upcoming -> { data: PaginatedData<Appointment> }
   * (scheduled/waiting, date >= now, ordered by date).
   */
  upcoming: (perPage: number) =>
    httpClient.get<ApiEnvelope<PaginatedData<Appointment>>>('/appointments/upcoming', {
      params: { per_page: perPage },
    }),
  /** GET /appointments/clinic -> raw { clinic, appointments }. */
  clinic: () => httpClient.get<AppointmentClinicPayload>('/appointments/clinic'),
  /** GET /appointments/by-date?date= -> raw { clinic, appointments }. */
  byDate: (date?: string) =>
    httpClient.get<AppointmentClinicPayload>('/appointments/by-date', {
      params: date ? { date } : undefined,
    }),
  /** GET /appointments/availability/{clinicSpecialtyId} -> raw payload. */
  availability: (clinicSpecialtyId: number, startDate?: string, endDate?: string) =>
    httpClient.get<AvailabilityPayload>(
      `/appointments/availability/${clinicSpecialtyId}`,
      {
        params:
          startDate || endDate
            ? { start_date: startDate, end_date: endDate }
            : undefined,
      },
    ),
  /** GET /appointments/{id} -> { data: Appointment }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Appointment>>(`/appointments/${id}`),
  /** POST /appointments -> { data: Appointment, message } (201). */
  create: (payload: AppointmentFormValues) =>
    httpClient.post<ApiEnvelope<Appointment>>('/appointments', payload),
  /** PUT /appointments/{id} -> { data: Appointment }. */
  update: (id: number, payload: AppointmentFormValues) =>
    httpClient.put<ApiEnvelope<Appointment>>(`/appointments/${id}`, payload),
  /** PATCH /appointments/{id}/cancel -> { data: Appointment }. */
  cancel: (id: number) =>
    httpClient.patch<ApiEnvelope<Appointment>>(`/appointments/${id}/cancel`),
  /** PATCH /appointments/{id}/complete -> { data: Appointment }. */
  complete: (id: number) =>
    httpClient.patch<ApiEnvelope<Appointment>>(`/appointments/${id}/complete`),
  /** DELETE /appointments/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/appointments/${id}`),
};
