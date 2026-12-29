import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groomingApi } from '../api/groomingApi';
import type { GroomingFormValues } from '../schemas/grooming.schema';
import type { GroomingServicesQueryParams } from '../types/grooming.types';

/** Paginated grooming services of one pet. Disabled for invalid ids. */
export function usePetGroomingServices(
  petId: number,
  { page, perPage }: GroomingServicesQueryParams,
) {
  return useQuery({
    queryKey: ['grooming-services', petId, page, perPage],
    queryFn: async () => {
      const response = await groomingApi.listByPet(petId, { page, perPage });
      return response.data;
    },
    enabled: petId > 0,
  });
}

/** Single grooming service. Disabled for invalid ids. */
export function useGroomingService(serviceId: number, petId: number) {
  return useQuery({
    queryKey: ['grooming-service', serviceId, petId],
    queryFn: async () => {
      const response = await groomingApi.find(serviceId, petId);
      return response.data;
    },
    enabled: serviceId > 0 && petId > 0,
  });
}

/** Pet linked to a grooming service (GET /grooming-service/{id}/pet). */
export function useGroomingServicePet(serviceId: number) {
  return useQuery({
    queryKey: ['grooming-service-pet', serviceId],
    queryFn: async () => {
      const response = await groomingApi.findPet(serviceId);
      return response.data;
    },
    enabled: serviceId > 0,
  });
}

export function useCreateGroomingService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ petId, payload }: { petId: number; payload: GroomingFormValues }) =>
      groomingApi.create(petId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['grooming-services', variables.petId] });
    },
  });
}

export function useUpdateGroomingService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      serviceId,
      petId,
      payload,
    }: {
      serviceId: number;
      petId: number;
      payload: GroomingFormValues;
    }) => groomingApi.update(serviceId, petId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['grooming-services'] });
      void queryClient.invalidateQueries({
        queryKey: ['grooming-service', variables.serviceId, variables.petId],
      });
    },
  });
}

export function useDeleteGroomingService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, petId }: { serviceId: number; petId: number }) =>
      groomingApi.remove(serviceId, petId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['grooming-services'] });
    },
  });
}
