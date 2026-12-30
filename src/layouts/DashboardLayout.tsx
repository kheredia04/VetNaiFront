import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  LayoutDashboard,
  Menu,
  Monitor,
  Moon,
  PawPrint,
  Scissors,
  Search,
  ShieldCheck,
  Stethoscope,
  Sun,
  Syringe,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useBrand } from '@/app/providers/ThemeProvider';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { BRAND_TAGLINE } from '@/config/app.config';
import { clinics as fetchClinics, profile as fetchProfile } from '@/features/auth/api/authApi';
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useUnreadNotificationsCount } from '@/features/notifications/hooks/useNotifications';
import { usePermissions } from '@/hooks/usePermissions';
import { useI18n } from '@/i18n';
import type { TranslationKey } from '@/i18n/translations';
import { cn } from '@/lib/utils';
import { useTenantStore } from '@/stores/tenantStore';
import { useUiStore } from '@/stores/uiStore';

const NAV_ITEMS: {
  to: string;
  key: TranslationKey;
  icon: typeof LayoutDashboard;
  permission: string;
}[] = [
  { to: '/dashboard', key: 'nav.dashboard', icon: LayoutDashboard, permission: 'menu.dashboard' },
  { to: '/clients', key: 'nav.clients', icon: Users, permission: 'menu.clients' },
  { to: '/pets', key: 'nav.pets', icon: PawPrint, permission: 'menu.pets' },
  { to: '/clinics', key: 'nav.clinics', icon: Building2, permission: 'menu.clinics' },
  { to: '/owners', key: 'nav.owners', icon: Briefcase, permission: 'menu.owners' },
  {
    to: '/appointments',
    key: 'nav.appointments',
    icon: CalendarDays,
    permission: 'menu.appointments',
  },
  {
    to: '/medical-records',
    key: 'nav.medical-records',
    icon: Stethoscope,
    permission: 'menu.medical-records',
  },
  {
    to: '/vaccinations',
    key: 'nav.vaccinations',
    icon: Syringe,
    permission: 'menu.vaccinations',
  },
  { to: '/grooming', key: 'nav.grooming', icon: Scissors, permission: 'menu.grooming' },
  {
    to: '/schedules',
    key: 'nav.schedules',
    icon: CalendarClock,
    permission: 'menu.schedules',
  },
  { to: '/slots', key: 'nav.slots', icon: Clock, permission: 'menu.slots' },
  {
    to: '/notifications',
    key: 'nav.notifications',
    icon: Bell,
    permission: 'menu.notifications',
  },
];

/** Decorative cat paw print for the sidebar background. */
function CatPawDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="currentColor">
      <path d="M50 46c-13 0-24 8-24 19 0 7 6 12 15 12 4 0 6-1 9-1s5 1 9 1c9 0 15-5 15-12 0-11-11-19-24-19Z" />
      <ellipse cx="24" cy="34" rx="8" ry="10" transform="rotate(-20 24 34)" />
      <ellipse cx="42" cy="20" rx="8" ry="11" transform="rotate(-6 42 20)" />
      <ellipse cx="61" cy="20" rx="8" ry="11" transform="rotate(6 61 20)" />
      <ellipse cx="78" cy="34" rx="8" ry="10" transform="rotate(20 78 34)" />
    </svg>
  );
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function formatRole(role?: string, t?: ReturnType<typeof useI18n>['t']): string {
  if (!role) {
    return '';
  }
  if (t) {
    const translated = t(`role.${role}` as TranslationKey);
    if (translated !== `role.${role}`) {
      return translated;
    }
  }
  const words = role.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Application shell: navy brand sidebar (slogan at the bottom), topbar
 * with patient search, notifications badge, profile-based clinic
 * selector, theme toggle and account menu; routed content in <Outlet />.
 */
export function DashboardLayout() {
  const brand = useBrand();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const clinic = useAuthStore((state) => state.clinic);
  const clinics = useAuthStore((state) => state.clinics);
  const setClinics = useAuthStore((state) => state.setClinics);
  const setActiveClinic = useAuthStore((state) => state.setActiveClinic);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const token = useAuthStore((state) => state.token);
  const { can, hasAnyRole } = usePermissions();
  const setCurrentClinic = useTenantStore((state) => state.setCurrentClinic);
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setSidebar = useUiStore((state) => state.setSidebar);

  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const unreadCount = useUnreadNotificationsCount();

  // Accessible clinics for the selector (super_admin: all, owner: owned,
  // staff: own clinic). Kept in the auth store for the session.
  const clinicsQuery = useQuery({
    queryKey: ['auth', 'clinics'],
    queryFn: async () => (await fetchClinics()).data ?? [],
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (clinicsQuery.data) {
      setClinics(clinicsQuery.data);
    }
  }, [clinicsQuery.data, setClinics]);

  // Refresh the session user (roles + effective menu permissions) so
  // access changes take effect without logging out.
  const profileQuery = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: async () => (await fetchProfile()).data,
    enabled: Boolean(token),
    staleTime: 30_000,
  });

  useEffect(() => {
    if (profileQuery.data) {
      setUser(profileQuery.data);
    }
  }, [profileQuery.data, setUser]);

  const navItems: { to: string; key: TranslationKey; icon: typeof LayoutDashboard }[] = [
    ...NAV_ITEMS.filter((item) => can(item.permission)),
    ...(hasAnyRole(['super_admin', 'owner'])
      ? [{ to: '/access', key: 'nav.access' as TranslationKey, icon: ShieldCheck }]
      : []),
  ];

  // Keep the white-label brand in sync with the persisted active clinic.
  useEffect(() => {
    if (clinic) {
      setCurrentClinic(clinic);
    }
  }, [clinic, setCurrentClinic]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/pets?search=${encodeURIComponent(query)}` : '/pets');
  };

  const handleSwitchClinic = (clinicId: string) => {
    const next = clinics.find((item) => String(item.id) === clinicId);
    if (!next || next.id === clinic?.id) {
      return;
    }
    setActiveClinic(next);
    setCurrentClinic(next);
    // Data belongs to the previous clinic: drop the cache so every query
    // refetches with the new X-Clinic-Id header.
    queryClient.clear();
  };

  const clinicName = clinic?.name ?? brand.name;
  const roleLabel = formatRole(user?.roles?.[0]?.name, t);
  const hasMultipleClinics = clinics.length > 1;

  return (
    <div className="flex min-h-svh bg-muted/30">
      {/* Mobile backdrop while the sidebar drawer is open */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebar(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 -translate-x-full flex-col gap-5 overflow-y-auto rounded-r-2xl border-r border-transparent bg-[linear-gradient(180deg,var(--sidebar-gradient-from),var(--sidebar-gradient-via),var(--sidebar-gradient-to))] p-4 text-white shadow-xl shadow-sky-950/10 transition-all duration-200 md:static md:z-auto md:translate-x-0',
          sidebarOpen ? 'translate-x-0 md:w-64' : 'md:w-[4.5rem] md:px-2',
          'relative',
        )}
      >
        {/* Decorative cat paw print (cat paw, not a dog paw). */}
        {sidebarOpen && (
          <CatPawDecor className="pointer-events-none absolute bottom-24 left-1/2 z-0 size-24 -translate-x-1/2 text-sky-200/25" />
        )}

        {/* Product identity: always the Vetyx lockup; the clinic
         * context (clinicName) lives in the header. Collapsed on desktop
         * shows only the brand mark. */}
        <div
          className={cn(
            'relative z-10 px-2 pt-2 [&_.text-foreground]:text-white',
            !sidebarOpen && 'md:flex md:justify-center md:px-0',
          )}
        >
          {sidebarOpen ? (
            <>
              <BrandLogo iconClassName="size-9" textClassName="text-2xl" />
              <p className="mt-1 text-[11px] font-medium text-sky-100/80">{BRAND_TAGLINE}</p>
            </>
          ) : (
            <img
              src={brand.logo}
              alt={brand.name}
              className="hidden size-9 rounded-lg md:block"
            />
          )}
        </div>

        <nav className="relative z-10 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const label = t(item.key);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                title={label}
                aria-label={label}
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setSidebar(false);
                  }
                }}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                    !sidebarOpen && 'md:justify-center md:px-0',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-sky-100/80 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon className="size-4 shrink-0" />
                <span className={cn('truncate', !sidebarOpen && 'md:hidden')}>{label}</span>
                {item.to === '/notifications' && unreadCount > 0 && (
                  <span
                    className={cn(
                      'ml-auto rounded-full bg-brand-accent px-1.5 text-[10px] font-bold text-amber-950',
                      !sidebarOpen && 'md:absolute md:top-0.5 md:right-0.5 md:ml-0 md:px-1',
                    )}
                  >
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="relative z-10 mt-auto px-2 pb-2 text-center">
            <p className="font-heading text-sm leading-tight font-semibold text-sky-100/90 italic">
              Porque ellos
              <br />
              también cuentan
            </p>
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? t('shell.collapseSidebar') : t('shell.expandSidebar')}
            title={sidebarOpen ? t('shell.collapseSidebar') : t('shell.expandSidebar')}
          >
            <Menu />
          </Button>

          <form onSubmit={submitSearch} className="relative hidden w-full max-w-md md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('shell.search.placeholder')}
              aria-label={t('shell.search.aria')}
              className="h-10 rounded-lg bg-muted/50 pr-16 pl-9"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              Ctrl K
            </kbd>
          </form>

          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate('/notifications')}
              aria-label={t('shell.notifications')}
              title={t('shell.notifications')}
            >
              <Bell />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>

            {hasMultipleClinics ? (
              <Select value={clinic ? String(clinic.id) : ''} onValueChange={handleSwitchClinic}>
                <SelectTrigger
                  className="hidden h-9 w-44 gap-2 sm:flex"
                  aria-label={t('shell.selectClinic')}
                >
                  <Building2 className="size-4 text-primary" />
                  <SelectValue placeholder={t('shell.selectClinic')} />
                </SelectTrigger>
                <SelectContent>
                  {clinics.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <span className="hidden items-center gap-2 rounded-lg border bg-background px-3 py-1.5 text-sm font-medium shadow-xs sm:inline-flex">
                <Building2 className="size-4 text-primary" />
                {clinicName}
              </span>
            )}

            <LanguageSwitcher />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('shell.theme')}
                  title={t('shell.theme')}
                >
                  {theme === 'dark' ? <Moon /> : theme === 'light' ? <Sun /> : <Monitor />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {(
                  [
                    { value: 'light', label: t('theme.light'), icon: Sun },
                    { value: 'dark', label: t('theme.dark'), icon: Moon },
                    { value: 'system', label: t('theme.system'), icon: Monitor },
                  ] as const
                ).map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <DropdownMenuItem
                      key={item.value}
                      className="flex cursor-pointer items-center gap-2"
                      onSelect={() => setTheme(item.value)}
                    >
                      <ItemIcon className="size-4" />
                      {item.label}
                      {theme === item.value && (
                        <Check className="ml-auto size-4 text-primary" />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-10 gap-2 rounded-full px-1.5 sm:px-2"
                  aria-label={t('shell.accountMenu')}
                >
                  <Avatar className="size-8">
                    <AvatarFallback>{user ? getInitials(user.name) : '?'}</AvatarFallback>
                  </Avatar>
                  <span className="hidden flex-col items-start leading-tight md:flex">
                    <span className="text-sm font-medium">{user?.name ?? t('shell.guest')}</span>
                    {roleLabel && (
                      <span className="text-[11px] font-normal text-muted-foreground">
                        {roleLabel}
                      </span>
                    )}
                  </span>
                  <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{user?.name ?? t('shell.guest')}</span>
                    {user?.email && (
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <LogoutButton />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
