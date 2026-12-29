import { describe, expect, it } from 'vitest';
import { translate } from './index';

describe('translate', () => {
  it('returns the English copy by default', () => {
    expect(translate('en', 'nav.dashboard')).toBe('Dashboard');
    expect(translate('en', 'dashboard.hero.newAppointment')).toBe('New appointment');
  });

  it('returns the Spanish copy when selected', () => {
    expect(translate('es', 'nav.pets')).toBe('Pacientes');
    expect(translate('es', 'dashboard.hero.newAppointment')).toBe('Nueva Cita');
  });

  it('interpolates variables', () => {
    expect(translate('en', 'dashboard.hero.greeting', { name: 'Kevin' })).toBe(
      'Hi, Kevin! 👋',
    );
    expect(translate('es', 'dashboard.kpi.newHint', { count: 3 })).toBe(
      '3 nuevos en los últimos 30 días',
    );
  });
});
