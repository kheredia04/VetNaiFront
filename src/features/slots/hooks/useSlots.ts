import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { slotsApi } from '../api/slotsApi';
import type { SlotFormValues } from '../schemas/slot.schema';
import type { SlotsFilters } from '../types/slot.types';

/** Slots of the clinic, optionally filtered by specialty and/or date. */
export function useSlots({ clinicSpecialtyId, date }: SlotsFilters = {}) {
  return useQuery({
    queryKey: ['slots', clinicSpecialtyId ?? 'all', date ?? 'all'],
    queryFn: async () => {
      const response = await slotsApi.list({ clinicSpecialtyId, date });
      return response.data;
    },
  });
}

/** Paginated slots table query (server sort/filters/pagination). */
export function useSlotsTable(params: TableListParams) {
  return useQuery({
    queryKey: ['slots', 'table', JSON.stringify(params)],
    queryFn: async () => {
      const response = await slotsApi.listTable(params);
      return response.data;
    },
  });
}

/** Single slot. Disabled for invalid ids. */
export function useSlot(id: number) {
  return useQuery({
    queryKey: ['slot', id],
    queryFn: async () => {
      const response = await slotsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SlotFormValues) => slotsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
  });
}

export function useUpdateSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SlotFormValues }) =>
      slotsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['slots'] });
      void queryClient.invalidateQueries({ queryKey: ['slot', variables.id] });
    },
  });
}

export function useDeleteSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => slotsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
  });
}
