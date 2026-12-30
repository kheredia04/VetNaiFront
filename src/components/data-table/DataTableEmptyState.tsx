import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { MascotPose } from '@/components/branding/Mascot';
import { EmptyState } from '@/components/shared/EmptyState';

interface DataTableEmptyStateProps {
  icon?: LucideIcon;
  mascot?: MascotPose;
  title: string;
  description?: string;
  children?: ReactNode;
}

/** Empty / no-results placeholder for tables (delegates to EmptyState). */
export function DataTableEmptyState(props: DataTableEmptyStateProps) {
  return <EmptyState {...props} />;
}
