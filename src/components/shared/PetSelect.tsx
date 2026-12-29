import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePets } from '@/features/pets/hooks/usePets';

/**
 * Clinic pet selector shared by pet-scoped features (medical records,
 * vaccinations, grooming). Fetches up to 100 pets (the backend caps
 * per_page at 100).
 */
export function PetSelect({ value, onChange }: { value: number; onChange: (petId: number) => void }) {
  const { data, isPending } = usePets({ page: 1, perPage: 100 });
  const pets = data?.data ?? [];

  return (
    <Select
      value={value > 0 ? String(value) : ''}
      onValueChange={(next) => onChange(Number(next))}
      disabled={isPending}
    >
      <SelectTrigger className="w-64" aria-label="Select a pet">
        <SelectValue placeholder={isPending ? 'Loading pets…' : 'Select a pet'} />
      </SelectTrigger>
      <SelectContent>
        {pets.map((pet) => (
          <SelectItem key={pet.id} value={String(pet.id)}>
            {pet.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
