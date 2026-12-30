import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { ownersApi } from '../api/ownersApi';
import type { OwnerFormValues } from '../schemas/owner.schema';

/** All clinic owners (the /owner endpoint is not paginated). */
export function useOwners() {
  return useQuery({
    queryKey: ['owners'],
    queryFn: async () => {
      const response = await ownersApi.list();
      return response.data ?? [];
    },
  });
}

/** Paginated clinic owners table query (server search/sort/filters). */
export function useOwnersTable(params: TableListParams) {
  return useQuery({
    queryKey: ['owners', 'table', JSON.stringify(params)],
    queryFn: async () => {
      const response = await ownersApi.listTable(params);
      return response.data;
    },
  });
}

/** Single clinic owner. Disabled for invalid ids. */
export function useOwner(id: number) {
  return useQuery({
    queryKey: ['owner', id],
    queryFn: async () => {
      const response = await ownersApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: OwnerFormValues) => ownersApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['owners'] });
    },
  });
}

export function useUpdateOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: OwnerFormValues }) =>
      ownersApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['owners'] });
      void queryClient.invalidateQueries({ queryKey: ['owner', variables.id] });
    },
  });
}

export function useDeleteOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => ownersApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['owners'] });
    },
  });
}
