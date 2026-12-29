import { ArrowLeft, Stethoscope } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { formatDateTime } from '@/features/appointments/utils/format';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { MedicalRecordForm } from '../components/MedicalRecordForm';
import { useDeleteMedicalRecord, useMedicalRecord, useUpdateMedicalRecord } from '../hooks/useMedicalRecords';
import type { MedicalRecordUpdateFormValues } from '../schemas/medical-record.schema';
import type { MedicalRecord } from '../types/medical-record.types';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

function RecordInfoCard({ record }: { record: MedicalRecord }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Record #{record.id}</CardTitle>
        <CardDescription>Clinical history entry</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Pet id" value={`#${record.pet_id}`} />
          <DetailRow label="Clinic id" value={`#${record.clinic_id}`} />
          <DetailRow label="Diagnosis" value={record.diagnosis ?? '—'} />
          <DetailRow label="Treatment" value={record.treatment ?? '—'} />
          <DetailRow label="Notes" value={record.notes ?? '—'} />
          <DetailRow label="Created" value={formatDateTime(record.created_at)} />
        </dl>
      </CardContent>
    </Card>
  );
}

function RecordDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

/** Single medical record with the edit form and delete action. */
export function MedicalRecordDetailPage() {
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const recordId = Number(idParam);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: record, isPending, error, refetch } = useMedicalRecord(recordId);
  const updateRecord = useUpdateMedicalRecord();
  const deleteRecord = useDeleteMedicalRecord();

  const invalidId = !idParam || !Number.isInteger(recordId) || recordId <= 0;

  const handleUpdate = async (values: MedicalRecordUpdateFormValues) => {
    try {
      await updateRecord.mutateAsync({ id: recordId, payload: values });
      toast.success('Medical record updated');
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteRecord.mutate(recordId, {
      onSuccess: () => {
        toast.success('Medical record deleted');
        navigate(`/medical-records?petId=${record?.pet_id ?? ''}`);
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message="Invalid record id." />
        <Button variant="outline" onClick={() => navigate('/medical-records')}>
          <ArrowLeft />
          Back to medical records
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <RecordDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!record) {
    content = (
      <EmptyState
        icon={Stethoscope}
        mascot="cat-sleeping"
        title="Record not found"
        description="This medical record may have been removed."
      />
    );
  } else {
    content = (
      <>
        <RecordInfoCard record={record} />
        <Card>
          <CardHeader>
            <CardTitle>Edit record</CardTitle>
            <CardDescription>Update the diagnosis, treatment or notes.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <MedicalRecordForm
              mode="edit"
              defaultValues={record}
              pending={updateRecord.isPending}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
        <div>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                Delete record
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete medical record</DialogTitle>
                <DialogDescription>
                  This will permanently remove this clinical history entry. This action cannot
                  be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteRecord.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Medical record details" description="Clinical history entry">
        <Button variant="outline" onClick={() => navigate(`/medical-records?petId=${record?.pet_id ?? ''}`)}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
