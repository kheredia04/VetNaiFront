import type { ReactNode } from 'react';
import { CheckCircle2, Globe } from 'lucide-react';
import { useBrand } from '@/app/providers/ThemeProvider';
import { BrandLogo } from '@/components/branding/BrandLogo';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useI18n } from '@/i18n';
import type { TranslationKey } from '@/i18n/translations';

const HIGHLIGHT_KEYS: TranslationKey[] = [
  'auth.highlights.1',
  'auth.highlights.2',
  'auth.highlights.3',
];

function BrandPatternOverlay() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 800"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full text-white"
    >
      {/* Ondas suaves en esquinas */}
      <path
        d="M420,-40 C510,50 630,90 660,210 L660,-40 Z"
        fill="currentColor"
        fillOpacity="0.10"
      />
      <path
        d="M-60,640 C70,610 150,700 220,830 L-60,830 Z"
        fill="currentColor"
        fillOpacity="0.09"
      />

      {/* Huellas decorativas */}
      <g fill="currentColor" fillOpacity="0.16">
        <ellipse cx="115" cy="275" rx="14" ry="11" />
        <circle cx="94" cy="256" r="5.5" />
        <circle cx="109" cy="249" r="5.5" />
        <circle cx="125" cy="251" r="5.5" />
        <circle cx="137" cy="260" r="5" />

        <ellipse cx="485" cy="325" rx="15" ry="12" />
        <circle cx="463" cy="305" r="6" />
        <circle cx="480" cy="297" r="6" />
        <circle cx="497" cy="300" r="6" />
        <circle cx="510" cy="310" r="5.5" />

        <ellipse cx="495" cy="605" rx="13" ry="10" />
        <circle cx="476" cy="588" r="5" />
        <circle cx="491" cy="581" r="5" />
        <circle cx="505" cy="584" r="5" />
        <circle cx="516" cy="592" r="4.5" />
      </g>

      {/* Cruces suaves */}
      <g fill="currentColor" fillOpacity="0.14">
        <path d="M80 420h14v-14h10v14h14v10h-14v14H94v-14H80z" />
        <path d="M445 255h12v-12h8v12h12v8h-12v12h-8v-12h-12z" />
        <path d="M500 475h12v-12h8v12h12v8h-12v12h-8v-12h-12z" />
      </g>
    </svg>
  );
}

export function AuthLayout({ children }: { children: ReactNode }) {
  const brand = useBrand();
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="grid min-h-svh w-full grid-cols-1 bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* Panel izquierdo */}
      <aside className="relative hidden min-w-0 flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#0EA5E9] via-[#0284C7] to-[#0369A1] px-8 py-9 text-white lg:flex">
        {/* Glows de esquina */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 size-80 rounded-full bg-sky-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-28 size-80 rounded-full bg-sky-950/35 blur-3xl"
        />

        {/* Patrón de huellas, cruces y ondas */}
        <BrandPatternOverlay />

        {/* Scrims keep the blue-panel copy at AA contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-sky-950/50 via-sky-950/20 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-sky-950/50 via-sky-950/20 to-transparent"
        />

        {/* Cabecera de marca integrada sobre el azul */}
        <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
          <div className="[&_.text-foreground]:text-white [&_.text-brand-accent]:text-amber-300">
            <BrandLogo
              name={brand.name}
              iconClassName="size-30 shrink-0 rounded-2xl bg-white/95 p-1.5 shadow-lg shadow-sky-950/20"
              textClassName="text-8xl xl:text8xl text-white"
            />
          </div>
          {brand.welcomeText && (
            <p className="mt-0 text-sm font-medium text-sky-50">
              {brand.welcomeText}
            </p>
          )}
        </div>

        {/* Ilustración de mascotas con halo suave */}
        <div className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center px-2 py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-64 w-80 rounded-full bg-sky-200/25 blur-3xl"
          />
          <img
            src="/assets/images/vetyx-pets.png"
            alt={t('auth.mascotsAlt')}
            className="relative max-h-[min(340px,42vh)] w-auto max-w-full object-contain [filter:drop-shadow(0_0_30px_rgba(255,255,255,0.65))_drop-shadow(0_14px_24px_rgba(3,105,161,0.35))]"
          />
        </div>

        {/* Pills de beneficios */}
        <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {HIGHLIGHT_KEYS.map((key) => (
              <span
                key={key}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-sm backdrop-blur-sm"
              >
                <CheckCircle2 className="size-3.5 shrink-0 text-sky-200" />
                {t(key)}
              </span>
            ))}
          </div>
          <p className="text-center text-xs text-sky-50">
            {t('auth.trusted', { brand: brand.name })}
          </p>
        </div>
      </aside>

      {/* Panel derecho */}
      <main className="relative flex min-h-svh min-w-0 flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.08),transparent_45%),#F8FBFF] px-6 py-6 sm:px-10">
        <header className="flex w-full items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <BrandLogo
              name={brand.name}
              iconClassName="size-9 shrink-0"
              textClassName="text-xl"
            />
          </div>

          <div className="flex items-center gap-2.5 text-xs text-slate-500">
            <span>v1.4.2</span>
            <Select
              value={locale}
              onValueChange={(value) => setLocale(value as 'en' | 'es')}
            >
              <SelectTrigger
                className="h-7 w-20 gap-1.5 rounded-lg border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 shadow-2xs"
                aria-label={t('shell.language')}
              >
                <Globe className="size-3.5 text-slate-500" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">EN</SelectItem>
                <SelectItem value="es">ES</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <div className="my-auto flex w-full justify-center py-6">
          <div className="w-full max-w-[440px]">
            {/* Mascotas de bienvenida en mobile (el panel de marca está oculto) */}
            <div className="mb-4 flex justify-center lg:hidden">
              <img
                src="/assets/images/vetyx-pets.png"
                alt={t('auth.mascotsAlt')}
                className="h-24 w-auto object-contain"
              />
            </div>
            {children}
          </div>
        </div>

        <footer className="text-center text-xs text-slate-500">
          {t('auth.footer', { year: new Date().getFullYear(), brand: brand.name })}
        </footer>
      </main>
    </div>
  );
}