import { useCallback } from 'react';
import { useLocaleStore, type Locale } from '@/stores/localeStore';
import { translations, type TranslationKey } from './translations';

export type TranslateVars = Record<string, string | number>;

/**
 * Translates a key for the given locale with `{name}` interpolation.
 * Falls back to English and then to the key itself.
 */
export function translate(locale: Locale, key: TranslationKey, vars?: TranslateVars): string {
  const dictionary = translations[locale] ?? translations.en;
  const template = dictionary[key] ?? translations.en[key] ?? key;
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
    (key: TranslationKey, vars?: TranslateVars) => translate(locale, key, vars),
    [locale],
  );

  return { locale, setLocale, t };
}
