import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { clientsApi } from '../api/clientsApi';
import type {
  CreatePetOwnerPayload,
  SaveOwnerPetsPayload,
  UpdatePetOwnerPayload,
} from '../types/client.types';

/** All pet owners (no pagination on the pet-owner endpoint). */
export function useClients() {
  return useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const response = await clientsApi.list();
      return response.data ?? [];
    },
  });
}

/** Paginated clients table query (server search/sort/filters). */
export function useClientsTable(params: TableListParams) {
  return useQuery({
    queryKey: ['clients', 'table', JSON.stringify(params)],
    queryFn: async () => {
      const response = await clientsApi.listTable(params);
      return response.data;
    },
  });
}

/** Single pet owner. Disabled for invalid ids. */
export function useClient(id: number) {
  return useQuery({
    queryKey: ['client', id],
    queryFn: async () => {
      const response = await clientsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

/** Pet owner profile with their pet summaries. */
export function useClientPets(id: number) {
  return useQuery({
    queryKey: ['client-pets', id],
    queryFn: async () => {
      const response = await clientsApi.findWithPets(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePetOwnerPayload) => clientsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdatePetOwnerPayload }) =>
      clientsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
      void queryClient.invalidateQueries({ queryKey: ['client', variables.id] });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => clientsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

/** Creates a client and a pet in one backend transaction. */
export function useSaveOwnerWithPets() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SaveOwnerPetsPayload) => clientsApi.saveOwnerWithPets(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}