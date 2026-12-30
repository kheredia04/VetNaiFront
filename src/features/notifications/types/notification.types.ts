/**
 * In-app notification of the authenticated user. Mirrors
 * NotificationResource.php: `id` is the notification UUID and `type` is
 * the backend notification class.
 */
export interface NotificationData {
  message?: string;
  pet_name?: string | null;
  [key: string]: unknown;
}

export interface AppNotification {
  id: string;
  type: string;
  data: NotificationData;
  read_at: string | null;
  created_at: string | null;
}

/** Query parameters for the paginated list endpoint. */
export interface NotificationsQueryParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  filters?: Record<string, string>;
}
