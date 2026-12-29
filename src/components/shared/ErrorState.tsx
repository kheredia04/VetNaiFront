import { CircleAlert, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Full-width error panel with the failure message and an optional
 * retry action.
 */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-10 text-center">
      <CircleAlert className="size-10 text-destructive" />
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
          <RefreshCw className="size-4" />
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}