/**
 * Known roles in the PashuVet backend (Spatie permission guard names).
 */
export const ROLES = ['admin', 'staff', 'vet'] as const;

export interface SpeciesOption {
  id: number;
  name: string;
  code: string;
}

/**
 * Species mirror the backend SpeciesSeeder. The backend does NOT expose a
 * GET /species endpoint, so the frontend must replicate the seed: the
 * seeder inserts rows in this exact order, hence sequential ids 1..16.
 * The Spanish names are backend DATA, not UI copy, and must match the
 * seeder row-for-row.
 */
export const SPECIES_OPTIONS: SpeciesOption[] = [
  { id: 1, name: 'Perro', code: 'dog' },
  { id: 2, name: 'Gato', code: 'cat' },
  { id: 3, name: 'Conejo', code: 'rabbit' },
  { id: 4, name: 'Cobaya', code: 'guinea_pig' },
  { id: 5, name: 'Hámster', code: 'hamster' },
  { id: 6, name: 'Ave', code: 'bird' },
  { id: 7, name: 'Hurón', code: 'ferret' },
  { id: 8, name: 'Erizo', code: 'hedgehog' },
  { id: 9, name: 'Reptil', code: 'reptile' },
  { id: 10, name: 'Pez', code: 'fish' },
  { id: 11, name: 'Caballo', code: 'horse' },
  { id: 12, name: 'Vaca', code: 'cow' },
  { id: 13, name: 'Cerdo', code: 'pig' },
  { id: 14, name: 'Oveja', code: 'sheep' },
  { id: 15, name: 'Cabra', code: 'goat' },
  { id: 16, name: 'Otro', code: 'other' },
];