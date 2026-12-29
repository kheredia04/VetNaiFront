import { Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { Locale } from '@/stores/localeStore';

const LOCALES: { code: Locale; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'es', label: 'Español', short: 'ES' },
];

/** Inline flag icons (Windows does not render flag emojis). */
export function LanguageFlag({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  if (locale === 'es') {
    return (
      <svg
        viewBox="0 0 24 16"
        aria-hidden="true"
        className={cn('h-3.5 w-5 shrink-0 rounded-[2px] shadow-xs', className)}
      >
        <rect width="24" height="16" fill="#AA151B" />
        <rect y="4" width="24" height="8" fill="#F1BF00" />
        <rect x="5.5" y="5.5" width="3" height="5" rx="0.5" fill="#AA151B" />
        <rect x="6.4" y="6.4" width="1.2" height="3.2" rx="0.3" fill="#F1BF00" />
      </svg>
    );
  }

  const stripeHeight = 16 / 13;
  return (
    <svg
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={cn('h-3.5 w-5 shrink-0 rounded-[2px] shadow-xs', className)}
    >
      <rect width="24" height="16" fill="#FFFFFF" />
      {Array.from({ length: 7 }, (_, index) => (
        <rect
          key={index}
          x="0"
          y={index * 2 * stripeHeight}
          width="24"
          height={stripeHeight}
          fill="#B22234"
        />
      ))}
      <rect width="10" height={7 * stripeHeight} fill="#3C3B6E" />
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 4 }, (_col, column) => (
          <circle
            key={`${row}-${column}`}
            cx={1.4 + column * 2.2 + (row % 2 === 0 ? 0 : 0.5)}
            cy={1.1 + row * 1.5}
            r="0.38"
            fill="#FFFFFF"
          />
        )),
      )}
    </svg>
  );
}

/**
 * Language selector with flags (EN = US flag, ES = Spain flag). Used on
 * the login screen and in the dashboard navbar.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const current = LOCALES.find((item) => item.code === locale) ?? LOCALES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-8 gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors',
            className,
          )}
          aria-label={t('shell.language')}
          title={t('shell.language')}
        >
          <LanguageFlag locale={current.code} />
          {current.short}
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {LOCALES.map((item) => (
          <DropdownMenuItem
            key={item.code}
            className={cn(
              'flex cursor-pointer items-center gap-2',
              item.code === current.code && 'font-semibold',
            )}
            onSelect={() => setLocale(item.code)}
          >
            <LanguageFlag locale={item.code} />
            {item.label}
            {item.code === current.code && <Check className="ml-auto size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
