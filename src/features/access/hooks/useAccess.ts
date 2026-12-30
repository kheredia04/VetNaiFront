import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { accessApi } from '../api/accessApi';
import type { UpdateUserAccessPayload } from '../types/access.types';

/** Access overview: menu catalog and role matrix (optionally scoped to a clinic). */
export function useAccessOverview(clinicId?: number | null) {
  return useQuery({
    queryKey: ['access', 'overview', clinicId ?? 'default'],
    queryFn: async () => {
      const response = await accessApi.overview(clinicId);
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

/** Paginated manageable users. */
export function useAccessUsers(params: TableListParams) {
  return useQuery({
    queryKey: ['access', 'users', JSON.stringify(params)],
    queryFn: async () => {
      const response = await accessApi.users(params);
      return response.data;
    },
  });
}

export function useUpdateRolePermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      role,
      permissions,
      clinicId,
    }: {
      role: string;
      permissions: string[];
      clinicId?: number | null;
    }) => accessApi.updateRole(role, permissions, clinicId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['access'] });
      void queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
  });
}

export function useUpdateUserAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateUserAccessPayload }) =>
      accessApi.updateUser(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['access'] });
      void queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
  });
}
