/** A clinic owner (business owner) as returned by GET /owner (ClinicOwnerResource). */
export interface Owner {
  id: number;
  name: string;
  email: string;
  phone: string;
  document_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}
