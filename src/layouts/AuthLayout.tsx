import type { ReactNode } from 'react';
import { useBrand } from '@/app/providers/ThemeProvider';
import { Card, CardContent } from '@/components/ui/card';

/**
 * Centered auth screen with the white-label brand header.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  const brand = useBrand();

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background p-4">
      {/* Subtle brand-colored gradient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--primary-color)_16%,transparent),transparent_65%)]"
      />
      <Card className="relative w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-6 pt-8 text-center">
          <img src={brand.logo} alt={`${brand.name} logo`} className="size-14" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary">
              {brand.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{brand.welcomeText}</p>
          </div>
          {children}
        </CardContent>
      </Card>
    </div>
  );
}