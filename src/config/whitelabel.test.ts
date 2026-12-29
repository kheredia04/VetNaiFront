import { describe, expect, it } from 'vitest';
import { APP_NAME } from './app.config';
import { whitelabelConfig } from './whitelabel';

/**
 * Pins the official PashuVet brand values of the default tenant so the
 * identity cannot silently drift back to the legacy palette.
 */
describe('PashuVet brand defaults', () => {
  it('uses the PashuVet product name', () => {
    expect(APP_NAME).toBe('PashuVet');
    expect(whitelabelConfig.default.name).toBe('PashuVet');
    expect(whitelabelConfig.default.welcomeText).toBe('Tu aliado en el cuidado veterinario');
  });

  it('uses the official palette: sky-500 primary, amber-500 secondary', () => {
    expect(whitelabelConfig.default.primaryColor).toBe('#0EA5E9');
    expect(whitelabelConfig.default.secondaryColor).toBe('#F59E0B');
  });

  it('points at the PashuVet brand mark asset', () => {
    expect(whitelabelConfig.default.logo).toBe('/assets/images/pashuvet-icon.png');
  });
});
