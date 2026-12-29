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
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HOME_PATH } from '@/config/app.config';
import { getApiError } from '@/services/http/errors';
import { useLogin } from '../hooks/useAuth';

const DEVICE_NAME = 'vetnai-web';

const loginSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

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
      setFormError(apiError?.message ?? 'No se pudo iniciar sesión.');
    }
  };

  const isLoading = isSubmitting || loginMutation.isPending;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_20px_50px_-15px_rgba(3,105,161,0.12)] sm:p-9">
      <div className="mb-7 text-center">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
          Iniciar Sesión
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Ingresa tus credenciales para acceder al sistema
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {formError}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
            Correo electrónico
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="ejemplo@pashuvet.com"
              aria-invalid={!!errors.email}
              className="h-11 rounded-xl border-slate-200 bg-slate-50/60 pr-4 pl-10 transition-colors focus:bg-white focus-visible:border-[#0EA5E9] focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/20"
              {...register('email')}
            />
          </div>
          {errors.email && (
            <p className="text-xs font-medium text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
            Contraseña
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!errors.password}
              className="h-11 rounded-xl border-slate-200 bg-slate-50/60 pr-10 pl-10 transition-colors focus:bg-white focus-visible:border-[#0EA5E9] focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/20"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs font-medium text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs sm:text-sm">
          <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-slate-600 select-none">
            <input
              type="checkbox"
              className="size-4 rounded border-slate-300 accent-[#0EA5E9]"
              {...register('remember')}
            />
            <span>Recordarme</span>
          </label>

          <a
            href="/forgot-password"
            className="whitespace-nowrap font-medium text-[#F59E0B] transition-colors hover:text-[#D97706]"
          >
            Olvidé mi contraseña
          </a>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="mt-1 h-11 w-full rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] text-sm font-semibold text-white shadow-md shadow-[#0EA5E9]/25 transition-all hover:brightness-105 active:scale-[0.99]"
        >
          {isLoading ? (
            <>
              <LoaderCircle className="mr-2 size-4 animate-spin" />
              <span>Iniciando sesión...</span>
            </>
          ) : (
            <>
              <span>Iniciar sesión</span>
              <ArrowRight className="ml-2 size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-center border-t border-slate-100 pt-4">
        <a
          href="/soporte"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#0EA5E9]"
        >
          <Headphones className="size-3.5 text-[#F59E0B]" />
          <span>
            ¿Necesitas ayuda?{' '}
            <span className="font-semibold text-[#F59E0B]">Soporte Técnico</span>
          </span>
        </a>
      </div>
    </div>
  );
}