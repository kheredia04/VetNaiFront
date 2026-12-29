import { cn } from '@/lib/utils';
import { APP_NAME } from '@/config/app.config';
import { useBrand } from '@/app/providers/ThemeProvider';

interface BrandLogoProps {
  /**
   * Wordmark name. Defaults to the product name; pass the white-label
   * brand name (e.g. the tenant or clinic) to render that instead.
   */
  name?: string;
  /** Tailwind size class for the mark, e.g. 'size-8'. */
  iconClassName?: string;
  /** Tailwind text class for the wordmark, e.g. 'text-lg'. */
  textClassName?: string;
}

/**
 * Official brand lockup: rounded veterinary-cross mark plus the Vetyx
 * wordmark ("Vet" inherits the foreground color, "yx" uses the amber
 * brand accent). Non-Vetyx white-label names render as a plain wordmark.
 */
export function BrandLogo({
  name = APP_NAME,
  iconClassName = 'size-8',
  textClassName = 'text-lg',
}: BrandLogoProps) {
  const brand = useBrand();
  const isPlatformBrand = name === APP_NAME;

  return (
    <span className="inline-flex items-center gap-2">
      <img src={brand.logo} alt={`${name} logo`} className={iconClassName} />
      {isPlatformBrand ? (
        <span
          aria-hidden="true"
          className={cn('font-heading font-extrabold tracking-tight', textClassName)}
        >
          <span className="text-foreground">Vet</span>
          <span className="text-brand-accent">yx</span>
        </span>
      ) : (
        <span className={cn('font-heading font-semibold tracking-tight', textClassName)}>
          {name}
        </span>
      )}
    </span>
  );
}
