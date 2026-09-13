import type { Pet, PetSummary, PetSex } from '@/features/pets/types/pet.types';

/**
 * Pet owner (client) record. Mirrors PetOwnerResource.php.
 */
export interface PetOwner {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  document_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

/**
 * Compact owner object emitted by GET /pet-owner/{id}/pets
 * (PetOwnerWithPetsResource.php): the phone key is intentionally absent.
 */
export interface ClientOwnerSummary {
  id: number;
  name: string;
  email: string | null;
  address: string | null;
  document_id: string | null;
}

/**
 * Payload of GET /pet-owner/{id}/pets: the owner plus their pet summaries.
 */
export interface ClientWithPets {
  owner: ClientOwnerSummary;
  pets: PetSummary[];
}

/** POST /pet-owner body. Email is required by the backend. */
export interface CreatePetOwnerPayload {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  document_id?: string;
}

export type UpdatePetOwnerPayload = CreatePetOwnerPayload;

/** POST /pet-owner/save-owner-pets body (combined client + pet creation). */
export interface SaveOwnerPetsPayload {
  petowner: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    document_id?: string;
  };
  pet: {
    name: string;
    sex: PetSex;
    birth_date?: string;
    color?: string;
    weight?: number;
    health_status?: string;
    sterilized?: boolean;
    species_id: number;
  };
  pivot: {
    role: string;
  };
}

/**
 * Data payload of the combined creation response
 * (PetOwnerWithPetResource.php): the full owner and pet side by side.
 */
export interface OwnerWithPet {
  pet_owner: PetOwner;
  pet: Pet;
}

/** Flat values of the client form (simple create/edit mode). */
export interface ClientFormValues {
  name: string;
  email: string;
  phone: string;
  address: string;
  document_id: string;
}

/**
 * Flat values of the client form when the optional pet section is
 * enabled. Pet fields are prefixed because the backend wraps them under
 * the `pet` key.
 */
export interface ClientWithPetFormValues extends ClientFormValues {
  registerPet: boolean;
  petName: string;
  petSex: string;
  petSpeciesId: string;
  petBirthDate: string;
  petWeight: string;
}