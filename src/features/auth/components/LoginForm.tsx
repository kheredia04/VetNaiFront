import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Headphones,
  LoaderCircle,
  Lock,
  Mail,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HOME_PATH } from '@/config/app.config';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { useLogin } from '../hooks/useAuth';

const DEVICE_NAME = 'vetyx-web';

type LoginFormValues = {
  email: string;
  password: string;
  remember?: boolean;
};

export function LoginForm() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t('auth.email.required')),
        password: z.string().min(1, t('auth.password.required')),
        remember: z.boolean().optional(),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    try {
      await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
        device_name: DEVICE_NAME,
        remember: values.remember,
      });
      navigate(HOME_PATH, { replace: true });
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError?.message ?? t('auth.error.fallback'));
    }
  };

  const isLoading = isSubmitting || loginMutation.isPending;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_20px_50px_-15px_rgba(3,105,161,0.12)] sm:p-9 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-7 text-center">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t('auth.login.title')}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 dark:text-slate-400">
          {t('auth.login.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {formError}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t('auth.email.label')}
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t('auth.email.placeholder')}
              aria-invalid={!!errors.email}
              className="h-11 rounded-xl border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/60 pr-4 pl-10 transition-colors focus:bg-white focus-visible:border-ring dark:text-white dark:focus:bg-slate-800 focus-visible:ring-2 focus-visible:ring-ring/20"
              {...register('email')}
            />
          </div>
          {errors.email && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t('auth.password.label')}
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!errors.password}
              className="h-11 rounded-xl border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/60 pr-10 pl-10 transition-colors focus:bg-white focus-visible:border-ring dark:text-white dark:focus:bg-slate-800 focus-visible:ring-2 focus-visible:ring-ring/20"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? t('auth.password.hide') : t('auth.password.show')
              }
              className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs sm:text-sm">
          <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-slate-600 select-none dark:text-slate-300">
            <input
              type="checkbox"
              className="size-4 rounded border-slate-300 accent-primary dark:border-slate-600"
              {...register('remember')}
            />
            <span>{t('auth.remember')}</span>
          </label>

          <a
            href="/forgot-password"
            className="whitespace-nowrap font-medium text-amber-700 transition-colors hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
          >
            {t('auth.forgot')}
          </a>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="mt-1 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.99]"
        >
          {isLoading ? (
            <>
              <LoaderCircle className="mr-2 size-4 animate-spin" />
              <span>{t('auth.submitting')}</span>
            </>
          ) : (
            <>
              <span>{t('auth.submit')}</span>
              <ArrowRight className="ml-2 size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <Link
          to="/registro"
          className="font-semibold text-amber-700 underline-offset-2 hover:text-amber-800 hover:underline dark:text-amber-400 dark:hover:text-amber-300"
        >
          {t('auth.registerClinic.link')}
        </Link>
      </div>

      <div className="mt-6 flex items-center justify-center border-t border-slate-100 pt-4 dark:border-slate-800">
        <a
          href="/soporte"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors hover:text-primary"
        >
          <Headphones className="size-3.5 text-brand-accent" />
          <span>
            {t('auth.help.prefix')}{' '}
            <span className="font-semibold text-amber-700 dark:text-amber-400">{t('auth.help.support')}</span>
          </span>
        </a>
      </div>
    </div>
  );
}
