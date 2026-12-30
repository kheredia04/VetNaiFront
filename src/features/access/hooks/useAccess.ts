import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TableListParams } from '@/lib/tableParams';
import { accessApi } from '../api/accessApi';
import type { UpdateUserAccessPayload } from '../types/access.types';

/** Access overview: menu catalog and role matrix. */
export function useAccessOverview() {
  return useQuery({
    queryKey: ['access', 'overview'],
    queryFn: async () => {
      const response = await accessApi.overview();
      return response.data;
    },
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
    mutationFn: ({ role, permissions }: { role: string; permissions: string[] }) =>
      accessApi.updateRole(role, permissions),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['access', 'overview'] });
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
