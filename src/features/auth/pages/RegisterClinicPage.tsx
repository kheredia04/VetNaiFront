import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HOME_PATH, LOGIN_PATH } from '@/config/app.config';
import { useI18n } from '@/i18n';
import { AuthLayout } from '@/layouts/AuthLayout';
import { getApiError } from '@/services/http/errors';
import { useRegisterClinic } from '../hooks/useAuth';

const DEFAULT_PRIMARY = '#0EA5E9';
const DEFAULT_SECONDARY = '#F59E0B';

/** Public self-service clinic signup: clinic + responsible + brand colors. */
export function RegisterClinicPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const registerClinic = useRegisterClinic();

  const [clinicName, setClinicName] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [primaryColor, setPrimaryColor] = useState(DEFAULT_PRIMARY);
  const [secondaryColor, setSecondaryColor] = useState(DEFAULT_SECONDARY);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!clinicName.trim() || !responsibleName.trim() || !email.trim()) {
      setError(t('auth.registerClinic.errors.required'));
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError(t('auth.registerClinic.errors.email'));
      return;
    }
    if (password.length < 8) {
      setError(t('auth.registerClinic.errors.passwordLength'));
      return;
    }
    if (password !== passwordConfirmation) {
      setError(t('auth.registerClinic.errors.passwords'));
      return;
    }

    try {
      await registerClinic.mutateAsync({
        clinic_name: clinicName.trim(),
        responsible_name: responsibleName.trim(),
        responsible_email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
      });
      navigate(HOME_PATH, { replace: true });
    } catch (submitError) {
      setError(getApiError(submitError).message);
    }
  };

  return (
    <AuthLayout>
      <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_20px_50px_-15px_rgba(3,105,161,0.12)] sm:p-9 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 text-center">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('auth.registerClinic.title')}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {t('auth.registerClinic.subtitle')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              {t('auth.registerClinic.clinicSection')}
            </legend>
            <div className="space-y-1.5">
              <Label htmlFor="clinic_name">{t('auth.registerClinic.clinicName')}</Label>
              <Input
                id="clinic_name"
                value={clinicName}
                onChange={(event) => setClinicName(event.target.value)}
                placeholder={t('auth.registerClinic.clinicNamePlaceholder')}
                autoComplete="organization"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="primary_color">{t('auth.registerClinic.primaryColor')}</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="primary_color"
                    type="color"
                    value={primaryColor}
                    onChange={(event) => setPrimaryColor(event.target.value)}
                    className="size-9 cursor-pointer rounded-lg border bg-transparent p-1"
                  />
                  <span className="text-xs text-muted-foreground">{primaryColor}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="secondary_color">{t('auth.registerClinic.secondaryColor')}</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="secondary_color"
                    type="color"
                    value={secondaryColor}
                    onChange={(event) => setSecondaryColor(event.target.value)}
                    className="size-9 cursor-pointer rounded-lg border bg-transparent p-1"
                  />
                  <span className="text-xs text-muted-foreground">{secondaryColor}</span>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              {t('auth.registerClinic.responsibleSection')}
            </legend>
            <div className="space-y-1.5">
              <Label htmlFor="responsible_name">
                {t('auth.registerClinic.responsibleName')}
              </Label>
              <Input
                id="responsible_name"
                value={responsibleName}
                onChange={(event) => setResponsibleName(event.target.value)}
                placeholder={t('auth.registerClinic.responsibleNamePlaceholder')}
                autoComplete="name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="responsible_email">{t('auth.registerClinic.email')}</Label>
              <Input
                id="responsible_email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('auth.email.placeholder')}
                autoComplete="email"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="register_password">{t('auth.registerClinic.password')}</Label>
                <Input
                  id="register_password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="register_password_confirmation">
                  {t('auth.registerClinic.passwordConfirmation')}
                </Label>
                <Input
                  id="register_password_confirmation"
                  type="password"
                  value={passwordConfirmation}
                  onChange={(event) => setPasswordConfirmation(event.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </div>
          </fieldset>

          <Button
            type="submit"
            disabled={registerClinic.isPending}
            className="h-11 w-full rounded-xl text-sm font-semibold"
          >
            {registerClinic.isPending ? (
              <>
                <LoaderCircle className="mr-2 size-4 animate-spin" />
                {t('auth.registerClinic.submitting')}
              </>
            ) : (
              <>
                {t('auth.registerClinic.submit')}
                <ArrowRight className="ml-2 size-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>{t('auth.registerClinic.haveAccount')}</span>
          <Link
            to={LOGIN_PATH}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
          >
            <ArrowLeft className="size-3.5" />
            {t('auth.registerClinic.goLogin')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
