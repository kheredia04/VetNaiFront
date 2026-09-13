import { AuthLayout } from '@/layouts/AuthLayout';
import { LoginForm } from '../components/LoginForm';

/**
 * Guest-only page: centered brand card with the login form.
 */
export function LoginPage() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}