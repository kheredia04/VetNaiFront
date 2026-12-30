import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { petsApi } from '../api/petsApi';
import type { PetFormValues } from '../schemas/pet.schema';
import type { PetsQueryParams } from '../types/pet.types';

/** Paginated pet list. */
export function usePets({ page, perPage, search, sortBy, sortDirection, filters }: PetsQueryParams) {
  return useQuery({
    queryKey: [
      'pets',
      page,
      perPage,
      search ?? '',
      sortBy ?? '',
      sortDirection ?? '',
      JSON.stringify(filters ?? {}),
    ],
    queryFn: async () => {
      const response = await petsApi.list({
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

/** Single pet. Disabled for invalid ids. */
export function usePet(id: number) {
  return useQuery({
    queryKey: ['pet', id],
    queryFn: async () => {
      const response = await petsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreatePet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PetFormValues) => petsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pets'] });
    },
  });
}

export function useUpdatePet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PetFormValues }) =>
      petsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['pets'] });
      void queryClient.invalidateQueries({ queryKey: ['pet', variables.id] });
    },
  });
}

export function useDeletePet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => petsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pets'] });
    },
  });
}