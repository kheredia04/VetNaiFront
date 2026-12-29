/** Theme preference: explicit light/dark or follow the OS setting. */
export type ThemeMode = 'light' | 'dark' | 'system';

/** Resolves whether the dark class should be applied. */
export function resolveDark(theme: ThemeMode, prefersDark: boolean): boolean {
  if (theme === 'dark') {
    return true;
  }
  if (theme === 'light') {
    return false;
  }
  return prefersDark;
}
