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
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { MedicalRecordForm } from '../components/MedicalRecordForm';
import { useDeleteMedicalRecord, useMedicalRecord, useUpdateMedicalRecord } from '../hooks/useMedicalRecords';
import '../i18n';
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
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('medicalRecords.detail.info.title', { id: record.id })}</CardTitle>
        <CardDescription>{t('medicalRecords.detail.info.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('medicalRecords.field.petId')} value={`#${record.pet_id}`} />
          <DetailRow label={t('medicalRecords.field.clinicId')} value={`#${record.clinic_id}`} />
          <DetailRow label={t('medicalRecords.field.diagnosis')} value={record.diagnosis ?? '—'} />
          <DetailRow label={t('medicalRecords.field.treatment')} value={record.treatment ?? '—'} />
          <DetailRow label={t('medicalRecords.field.notes')} value={record.notes ?? '—'} />
          <DetailRow
            label={t('medicalRecords.field.created')}
            value={formatDateTime(record.created_at)}
          />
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
  const { t } = useI18n();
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
      toast.success(t('medicalRecords.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteRecord.mutate(recordId, {
      onSuccess: () => {
        toast.success(t('medicalRecords.toast.deleted'));
        navigate(`/medical-records?petId=${record?.pet_id ?? ''}`);
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('medicalRecords.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/medical-records')}>
          <ArrowLeft />
          {t('medicalRecords.detail.backToList')}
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
        title={t('medicalRecords.detail.notFound.title')}
        description={t('medicalRecords.detail.notFound.description')}
      />
    );
  } else {
    content = (
      <>
        <RecordInfoCard record={record} />
        <Card>
          <CardHeader>
            <CardTitle>{t('medicalRecords.detail.edit.title')}</CardTitle>
            <CardDescription>{t('medicalRecords.detail.edit.description')}</CardDescription>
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
                {t('medicalRecords.detail.delete.button')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('medicalRecords.detail.delete.title')}</DialogTitle>
                <DialogDescription>{t('medicalRecords.detail.delete.description')}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  {t('medicalRecords.common.cancel')}
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteRecord.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  {t('medicalRecords.common.delete')}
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
      <PageHeader
        title={t('medicalRecords.detail.title')}
        description={t('medicalRecords.detail.description')}
      >
        <Button variant="outline" onClick={() => navigate(`/medical-records?petId=${record?.pet_id ?? ''}`)}>
          <ArrowLeft />
          {t('medicalRecords.common.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
