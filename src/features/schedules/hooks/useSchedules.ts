import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { schedulesApi } from '../api/schedulesApi';
import type { ScheduleFormValues } from '../schemas/schedule.schema';

/** All schedules of the clinic, optionally filtered by specialty. */
export function useSchedules(clinicSpecialtyId?: number) {
  return useQuery({
    queryKey: ['schedules', clinicSpecialtyId ?? 'all'],
    queryFn: async () => {
      const response = await schedulesApi.list(clinicSpecialtyId);
      return response.data;
    },
  });
}

/** Paginated schedules table query (server sort/filters/pagination). */
export function useSchedulesTable(params: TableListParams) {
  return useQuery({
    queryKey: ['schedules', 'table', JSON.stringify(params)],
    queryFn: async () => {
      const response = await schedulesApi.listTable(params);
      return response.data;
    },
  });
}

/** Single schedule. Disabled for invalid ids. */
export function useSchedule(id: number) {
  return useQuery({
    queryKey: ['schedule', id],
    queryFn: async () => {
      const response = await schedulesApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ScheduleFormValues) => schedulesApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ScheduleFormValues }) =>
      schedulesApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['schedules'] });
      void queryClient.invalidateQueries({ queryKey: ['schedule', variables.id] });
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => schedulesApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}
