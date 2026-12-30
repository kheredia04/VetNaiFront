import { httpClient } from '@/services/http/client';
import { toTableQueryParams, type TableListParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type {
  AccessOverview,
  AccessRole,
  AccessUser,
  UpdateUserAccessPayload,
} from '../types/access.types';

/**
 * Access management endpoints: role menu permissions, user listing and
 * per-user role/permission updates.
 */
export const accessApi = {
  /** GET /access/overview -> permission catalog + roles matrix. */
  overview: () => httpClient.get<ApiEnvelope<AccessOverview>>('/access/overview'),
  /** GET /access/users -> paginated manageable users. */
  users: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<AccessUser>>>('/access/users', {
      params: toTableQueryParams(params),
    }),
  /** PUT /access/roles/{role} -> update the menu permissions of a role. */
  updateRole: (role: string, permissions: string[]) =>
    httpClient.put<ApiEnvelope<AccessRole>>(`/access/roles/${role}`, { permissions }),
  /** PUT /access/users/{id} -> update role and/or direct menu permissions. */
  updateUser: (id: number, payload: UpdateUserAccessPayload) =>
    httpClient.put<ApiEnvelope<AccessUser>>(`/access/users/${id}`, payload),
};
