import { Eye, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SPECIES_OPTIONS } from '@/lib/constants';
import type { Pet, PetSex } from '../types/pet.types';

const SEX_LABELS: Record<PetSex, string> = {
  male: 'Male',
  female: 'Female',
  unknown: 'Unknown',
};

/** Renders 'YYYY-MM-DD' regardless of the backend date format. */
function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
}

function speciesName(speciesId: number): string {
  return SPECIES_OPTIONS.find((species) => species.id === speciesId)?.name ?? '—';
}

interface DeletePetDialogProps {
  pet: Pet;
  onDelete?: (id: number) => void;
}

function DeletePetDialog({ pet, onDelete }: DeletePetDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={`Delete ${pet.name}`}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete pet</DialogTitle>
          <DialogDescription>
            This will permanently remove {pet.name} from the clinic. This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(pet.id);
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface PetTableProps {
  pets: Pet[];
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Pet list table with species, sex badge, birth date and row actions. */
export function PetTable({ pets, loading, onDelete }: PetTableProps) {
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Species</TableHead>
          <TableHead>Sex</TableHead>
          <TableHead>Birth date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={5}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : pets.map((pet) => (
              <TableRow key={pet.id}>
                <TableCell className="font-medium">{pet.name}</TableCell>
                <TableCell>{speciesName(pet.species_id)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{SEX_LABELS[pet.sex]}</Badge>
                </TableCell>
                <TableCell>{formatDate(pet.birth_date)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`View ${pet.name}`}
                      onClick={() => navigate(`/pets/${pet.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeletePetDialog pet={pet} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}