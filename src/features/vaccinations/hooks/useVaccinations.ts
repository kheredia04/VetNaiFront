import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { vaccinationsApi } from '../api/vaccinationsApi';
import type { VaccinationFormValues } from '../schemas/vaccination.schema';
import type { VaccinationsQueryParams } from '../types/vaccination.types';

/** Paginated vaccinations of one pet. Disabled for invalid ids. */
export function usePetVaccinations(
  petId: number,
  { page, perPage }: VaccinationsQueryParams,
) {
  return useQuery({
    queryKey: ['vaccinations', petId, page, perPage],
    queryFn: async () => {
      const response = await vaccinationsApi.listByPet(petId, { page, perPage });
      return response.data;
    },
    enabled: petId > 0,
  });
}

/** Single vaccination. Disabled for invalid ids. */
export function useVaccination(id: number) {
  return useQuery({
    queryKey: ['vaccination', id],
    queryFn: async () => {
      const response = await vaccinationsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateVaccination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ petId, payload }: { petId: number; payload: VaccinationFormValues }) =>
      vaccinationsApi.create(petId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['vaccinations', variables.petId] });
    },
  });
}

export function useUpdateVaccination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: VaccinationFormValues }) =>
      vaccinationsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['vaccinations'] });
      void queryClient.invalidateQueries({ queryKey: ['vaccination', variables.id] });
    },
  });
}

export function useDeleteVaccination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => vaccinationsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vaccinations'] });
    },
  });
}
