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
import { useI18n } from '@/i18n';
import { SPECIES_OPTIONS } from '@/lib/constants';
import '../i18n';
import type { Pet, PetSex } from '../types/pet.types';

const SEX_LABELS: Record<PetSex, string> = {
  male: 'pets.sex.male',
  female: 'pets.sex.female',
  unknown: 'pets.sex.unknown',
};

/** Renders 'YYYY-MM-DD' regardless of the backend date format. */
function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
}

function speciesName(speciesId: number, t: (key: string) => string): string {
  const species = SPECIES_OPTIONS.find((option) => option.id === speciesId);
  if (!species) {
    return '—';
  }
  const key = `species.${species.code}`;
  const label = t(key);
  return label === key ? species.name : label;
}

interface DeletePetDialogProps {
  pet: Pet;
  onDelete?: (id: number) => void;
}

function DeletePetDialog({ pet, onDelete }: DeletePetDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={t('pets.table.deleteAria', { name: pet.name })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('pets.delete.title')}</DialogTitle>
          <DialogDescription>
            {t('pets.delete.description', { name: pet.name })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('pets.delete.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(pet.id);
            }}
          >
            {t('pets.delete.confirm')}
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
  const { t } = useI18n();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('pets.field.name')}</TableHead>
          <TableHead>{t('pets.field.species')}</TableHead>
          <TableHead>{t('pets.field.sex')}</TableHead>
          <TableHead>{t('pets.field.birthDate')}</TableHead>
          <TableHead className="text-right">{t('pets.table.actions')}</TableHead>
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
                <TableCell>{speciesName(pet.species_id, t)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{t(SEX_LABELS[pet.sex])}</Badge>
                </TableCell>
                <TableCell>{formatDate(pet.birth_date)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('pets.table.view', { name: pet.name })}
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
