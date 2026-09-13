import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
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
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Email + password form backed by React Hook Form + zod. Field-level
 * validation errors from the backend are mapped to their inputs; any other
 * error (401/500/network) is shown as a global message.
 */
export function LoginForm() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setGlobalError(null);

    try {
      await loginMutation.mutateAsync({
        ...values,
        device_name: DEVICE_NAME,
      });
      navigate(HOME_PATH);
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.fieldErrors && Object.keys(apiError.fieldErrors).length > 0) {
        for (const [field, messages] of Object.entries(apiError.fieldErrors)) {
          if (field === 'email' || field === 'password') {
            setError(field, { message: messages[0] });
          }
        }
      } else {
        setGlobalError(apiError.message);
      }
    }
  });

  const isPending = loginMutation.isPending;

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-4" noValidate>
      <div className="grid w-full gap-2 text-left">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={errors.email ? 'true' : undefined}
          {...register('email')}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <div className="grid w-full gap-2 text-left">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          aria-invalid={errors.password ? 'true' : undefined}
          {...register('password')}
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      {globalError && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {globalError}
        </p>
      )}

      <Button type="submit" className="w-full gap-2" disabled={isPending}>
        {isPending && <LoaderCircle className="animate-spin" />}
        Sign in
      </Button>
    </form>
  );
}