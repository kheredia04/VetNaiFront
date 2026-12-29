/**
 * Weekly availability window of a clinic specialty. Mirrors
 * ScheduleResource.php.
 */
export interface Schedule {
  id: number;
  clinic_specialty_id: number;
  /** 0 = Sunday .. 6 = Saturday. */
  weekday: number;
  /** "HH:mm" or "HH:mm:ss" as returned by the backend time column. */
  start_time: string;
  end_time: string;
  enabled: boolean | number;
  created_at: string | null;
  updated_at: string | null;
}
