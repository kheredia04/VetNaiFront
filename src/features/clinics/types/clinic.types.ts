/** A clinic as returned by GET /clinics (ClinicResource). */
export interface Clinic {
  id: number;
  name: string;
  description: string;
  domain: string;
  status: boolean;
  url: string | null;
  use_specialty_slots: boolean;
  owner_id: number;
  created_at: string | null;
  updated_at: string | null;
}
