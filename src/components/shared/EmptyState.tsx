import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Mascot, type MascotPose } from '@/components/branding/Mascot';

interface EmptyStateProps {
  icon?: LucideIcon;
  /** Mascot illustration; when present it replaces the icon medallion. */
  mascot?: MascotPose;
  title: string;
  description?: string;
  /** Optional action, e.g. a "New client" button. */
  children?: ReactNode;
}

/**
 * Placeholder shown when a list has no records (optionally with a call
 * to action).
 */
export function EmptyState({
  icon: Icon,
  mascot,
  title,
  description,
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center">
      {mascot ? (
        <Mascot pose={mascot} className="size-24" />
      ) : (
        Icon && (
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Icon className="size-6 text-muted-foreground" />
          </div>
        )
      )}
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
