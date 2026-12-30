import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { clinicsApi } from '../api/clinicsApi';
import type { ClinicFormValues, ClinicUpdateFormValues } from '../schemas/clinic.schema';

/** All clinics (the /clinics endpoint is not paginated). */
export function useClinics() {
  return useQuery({
    queryKey: ['clinics'],
    queryFn: async () => {
      const response = await clinicsApi.list();
      return response.data ?? [];
    },
  });
}

/** Paginated clinics table query (server search/sort/filters). */
export function useClinicsTable(params: TableListParams) {
  return useQuery({
    queryKey: ['clinics', 'table', JSON.stringify(params)],
    queryFn: async () => {
      const response = await clinicsApi.listTable(params);
      return response.data;
    },
  });
}

/** Single clinic. Disabled for invalid ids. */
export function useClinic(id: number) {
  return useQuery({
    queryKey: ['clinic', id],
    queryFn: async () => {
      const response = await clinicsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateClinic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ClinicFormValues) => clinicsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clinics'] });
    },
  });
}

export function useUpdateClinic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ClinicUpdateFormValues }) =>
      clinicsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['clinics'] });
      void queryClient.invalidateQueries({ queryKey: ['clinic', variables.id] });
    },
  });
}

export function useDeleteClinic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => clinicsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clinics'] });
    },
  });
}
