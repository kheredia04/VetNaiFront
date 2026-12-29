import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { useLogout } from '../hooks/useAuth';

/**
 * Triggers the logout mutation (always clears the local session and
 * redirects to /login, even if the backend call fails).
 */
export function LogoutButton() {
  const logoutMutation = useLogout();
  const { t } = useI18n();

  return (
    <Button
      variant="ghost"
      className="w-full justify-start gap-2"
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
    >
      <LogOut />
      {t('common.logout')}
    </Button>
  );
}
