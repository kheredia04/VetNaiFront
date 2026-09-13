import { z } from 'zod';

/**
 * Simple pet-owner validation (POST/PUT /pet-owner). Email is required;
 * the rest of the fields are optional.
 */
export const clientSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().max(20, 'Phone must be at most 20 characters').optional(),
  address: z.string().optional(),
  document_id: z.string().optional(),
});

/** Email that may be empty but must be valid when filled in. */
const optionalEmail = z
  .string()
  .refine((value) => value === '' || z.string().email().safeParse(value).success, 'Enter a valid email address')
  .optional();

/**
 * POST /pet-owner/save-owner-pets validation. The backend requires
 * petowner.name, petowner.phone, petowner.address and pet fields; email
 * and document_id are optional.
 */
export const saveOwnerPetsSchema = z.object({
  petowner: z.object({
    name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
    phone: z.string().min(1, 'Phone is required').max(20, 'Phone must be at most 20 characters'),
    email: optionalEmail,
    address: z.string().min(1, 'Address is required'),
    document_id: z.string().optional(),
  }),
  pet: z.object({
    name: z.string().min(1, 'Pet name is required').max(255, 'Pet name must be at most 255 characters'),
    sex: z.enum(['male', 'female', 'unknown']),
    birth_date: z.string().optional(),
    color: z.string().optional(),
    weight: z.coerce.number().positive('Weight must be positive').optional(),
    health_status: z.string().optional(),
    sterilized: z.boolean().optional(),
    // Required by the backend (PetOwnerController::storeOwnerWithPet:
    // 'pet.species_id' => 'required|numeric').
    species_id: z.coerce.number().int().positive('Species is required'),
  }),
  pivot: z.object({
    role: z.string().min(1, 'Role is required').default('guardian'),
  }),
});

/**
 * Flat React Hook Form variant used by ClientForm. Requiredness changes
 * with the "register a pet" toggle: simple mode requires email, combined
 * mode requires phone, address and the pet fields.
 */
export const clientWithPetFormSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
    email: optionalEmail,
    phone: z.string().max(20, 'Phone must be at most 20 characters'),
    address: z.string(),
    document_id: z.string(),
    registerPet: z.boolean(),
    petName: z.string(),
    petSex: z.string(),
    petSpeciesId: z.string(),
    petBirthDate: z.string(),
    petWeight: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.registerPet) {
      if (!data.phone.trim()) {
        ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Phone is required when registering a pet' });
      }
      if (!data.address.trim()) {
        ctx.addIssue({ code: 'custom', path: ['address'], message: 'Address is required when registering a pet' });
      }
      if (!data.petName.trim()) {
        ctx.addIssue({ code: 'custom', path: ['petName'], message: 'Pet name is required' });
      }
      if (data.petSex !== 'male' && data.petSex !== 'female' && data.petSex !== 'unknown') {
        ctx.addIssue({ code: 'custom', path: ['petSex'], message: 'Select a sex' });
      }
      if (data.petSpeciesId === '') {
        ctx.addIssue({ code: 'custom', path: ['petSpeciesId'], message: 'Select a species' });
      }
      return;
    }
    if (!data.email?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['email'], message: 'Email is required' });
    }
  });