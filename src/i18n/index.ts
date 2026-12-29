import { useCallback } from 'react';
import { useLocaleStore, type Locale } from '@/stores/localeStore';
import { translations } from './translations';

export type TranslateVars = Record<string, string | number>;

type CoreDictionary = Record<string, string>;
const coreEn = translations.en as unknown as CoreDictionary;
const coreEs = translations.es as unknown as CoreDictionary;

/** Feature-scoped messages registered by feature i18n modules. */
const extraMessages: Record<Locale, CoreDictionary> = { en: {}, es: {} };

/** Registers feature messages for one locale (called at module load). */
export function registerMessages(locale: Locale, messages: CoreDictionary): void {
  Object.assign(extraMessages[locale], messages);
}

/**
 * Translates a key for the given locale with `{name}` interpolation.
 * Fallback order: locale feature messages -> English feature messages
 * -> locale core messages -> English core messages -> the key itself.
 */
export function translate(locale: Locale, key: string, vars?: TranslateVars): string {
  const template =
    extraMessages[locale]?.[key] ??
    extraMessages.en[key] ??
    (locale === 'es' ? coreEs[key] : coreEn[key]) ??
    coreEn[key] ??
    key;

  if (!vars) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`,
  );
}

/** Current locale + bound translator hook. */
export function useI18n() {
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);

  const t = useCallback(
    (key: string, vars?: TranslateVars) => translate(locale, key, vars),
    [locale],
  );

  return { locale, setLocale, t };
}
