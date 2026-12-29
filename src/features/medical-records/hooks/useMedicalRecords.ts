import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { medicalRecordsApi } from '../api/medicalRecordsApi';
import type {
  MedicalRecordFormValues,
  MedicalRecordUpdateFormValues,
} from '../schemas/medical-record.schema';
import type { MedicalRecordsQueryParams } from '../types/medical-record.types';

/** Paginated medical records of one pet. Disabled for invalid ids. */
export function usePetMedicalRecords(petId: number, { page, perPage }: MedicalRecordsQueryParams) {
  return useQuery({
    queryKey: ['medical-records', petId, page, perPage],
    queryFn: async () => {
      const response = await medicalRecordsApi.listByPet(petId, { page, perPage });
      return response.data;
    },
    enabled: petId > 0,
  });
}

/** Single medical record. Disabled for invalid ids. */
export function useMedicalRecord(id: number) {
  return useQuery({
    queryKey: ['medical-record', id],
    queryFn: async () => {
      const response = await medicalRecordsApi.find(id);
      return response.data;
    },
    enabled: id > 0,
  });
}

export function useCreateMedicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ petId, payload }: { petId: number; payload: MedicalRecordFormValues }) =>
      medicalRecordsApi.create(petId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['medical-records', variables.petId] });
    },
  });
}

export function useUpdateMedicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: MedicalRecordUpdateFormValues }) =>
      medicalRecordsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['medical-records'] });
      void queryClient.invalidateQueries({ queryKey: ['medical-record', variables.id] });
    },
  });
}

export function useDeleteMedicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => medicalRecordsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['medical-records'] });
    },
  });
}
