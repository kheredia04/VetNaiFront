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
  /** GET /access/overview(?clinic_id=) -> permission catalog + roles matrix. */
  overview: (clinicId?: number | null) =>
    httpClient.get<ApiEnvelope<AccessOverview>>('/access/overview', {
      params: clinicId != null ? { clinic_id: clinicId } : undefined,
    }),
  /** GET /access/users -> paginated manageable users. */
  users: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<AccessUser>>>('/access/users', {
      params: toTableQueryParams(params),
    }),
  /**
   * PUT /access/roles/{role} -> update the menu permissions of a role.
   * Without `clinicId` it updates the global role defaults (super admin).
   * With `clinicId` it saves a per-clinic override (super admin or owner).
   */
  updateRole: (role: string, permissions: string[], clinicId?: number | null) =>
    httpClient.put<ApiEnvelope<AccessRole>>(`/access/roles/${role}`, {
      permissions,
      ...(clinicId != null ? { clinic_id: clinicId } : {}),
    }),
  /** PUT /access/users/{id} -> update role and/or direct menu permissions. */
  updateUser: (id: number, payload: UpdateUserAccessPayload) =>
    httpClient.put<ApiEnvelope<AccessUser>>(`/access/users/${id}`, payload),
};
