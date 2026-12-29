import type { ReactNode } from 'react';
import { Mascot, type MascotPose } from '@/components/branding/Mascot';
import { cn } from '@/lib/utils';

interface MascotNoteProps {
  pose: MascotPose;
  /** Optional second mascot shown beside the first (e.g. the pet pair). */
  companionPose?: MascotPose;
  title: string;
  description?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Soft brand-tinted strip pairing a mascot with a short message.
 * Intended for page headers and section intros, never inside
 * data-dense tables or complex forms.
 */
export function MascotNote({
  pose,
  companionPose,
  title,
  description,
  className,
  children,
}: MascotNoteProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-2xl border border-brand/20 bg-brand/5 px-4 py-3 text-center sm:flex-row sm:text-left',
        className,
      )}
    >
      <div className="flex shrink-0 items-end">
        <Mascot pose={pose} className="size-20 sm:size-24" />
        {companionPose && <Mascot pose={companionPose} className="-ml-3 size-16 sm:size-20" />}
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
    </div>
  );
}
