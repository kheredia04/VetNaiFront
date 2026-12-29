import type { ImgHTMLAttributes } from 'react';
import catHappy from '@/assets/mascots/cat-happy.png';
import catSleeping from '@/assets/mascots/cat-sleeping.png';
import catWriting from '@/assets/mascots/cat-writing.png';
import pashuHappy from '@/assets/mascots/pashu-happy.png';
import pashuSleeping from '@/assets/mascots/pashu-sleeping.png';
import pashuThinking from '@/assets/mascots/pashu-thinking.png';
import { cn } from '@/lib/utils';

/** Poses cropped from the official PashuVet family sheet. */
export type MascotPose =
  | 'pashu-happy'
  | 'pashu-thinking'
  | 'pashu-sleeping'
  | 'cat-happy'
  | 'cat-writing'
  | 'cat-sleeping';

const MASCOT_SOURCES: Record<MascotPose, string> = {
  'pashu-happy': pashuHappy,
  'pashu-thinking': pashuThinking,
  'pashu-sleeping': pashuSleeping,
  'cat-happy': catHappy,
  'cat-writing': catWriting,
  'cat-sleeping': catSleeping,
};

interface MascotProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  pose: MascotPose;
  /**
   * Decorative by default (empty alt + aria-hidden). Pass alt text only
   * when the mascot carries information.
   */
  alt?: string;
}

/**
 * PashuVet mascot illustration. Use it to accompany cards, banners and
 * empty states — never inside data-dense tables, forms or admin flows.
 */
export function Mascot({ pose, alt, className, ...props }: MascotProps) {
  const decorative = !alt;

  return (
    <img
      src={MASCOT_SOURCES[pose]}
      alt={alt ?? ''}
      aria-hidden={decorative || undefined}
      draggable={false}
      className={cn('select-none object-contain', className)}
      {...props}
    />
  );
}
