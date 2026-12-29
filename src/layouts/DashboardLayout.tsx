import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  Clock,
  LayoutDashboard,
  Menu,
  Moon,
  PawPrint,
  Scissors,
  Search,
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
import { BRAND_TAGLINE } from '@/config/app.config';
import { clinics as fetchClinics } from '@/features/auth/api/authApi';
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useUnreadNotificationsCount } from '@/features/notifications/hooks/useNotifications';
import { cn } from '@/lib/utils';
import { useTenantStore } from '@/stores/tenantStore';
import { useUiStore } from '@/stores/uiStore';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/pets', label: 'Pets', icon: PawPrint },
  { to: '/clinics', label: 'Clinics', icon: Building2 },
  { to: '/owners', label: 'Owners', icon: Briefcase },
  { to: '/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/medical-records', label: 'Medical records', icon: Stethoscope },
  { to: '/vaccinations', label: 'Vaccinations', icon: Syringe },
  { to: '/grooming', label: 'Grooming', icon: Scissors },
  { to: '/schedules', label: 'Schedules', icon: CalendarClock },
  { to: '/slots', label: 'Slots', icon: Clock },
  { to: '/notifications', label: 'Notifications', icon: Bell },
] as const;

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function formatRole(role?: string): string {
  if (!role) {
    return '';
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
  const clinic = useAuthStore((state) => state.clinic);
  const clinics = useAuthStore((state) => state.clinics);
  const setClinics = useAuthStore((state) => state.setClinics);
  const setActiveClinic = useAuthStore((state) => state.setActiveClinic);
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setCurrentClinic = useTenantStore((state) => state.setCurrentClinic);
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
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
  const roleLabel = formatRole(user?.roles?.[0]?.name);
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
        )}
      >
        {/* Product identity: always the Vetyx lockup; the clinic
         * context (clinicName) lives in the header. Collapsed on desktop
         * shows only the brand mark. */}
        <div
          className={cn(
            'px-2 pt-2 [&_.text-foreground]:text-white',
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

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                title={item.label}
                aria-label={item.label}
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
                      ? 'bg-white/15 text-white shadow-xs'
                      : 'text-sky-100/80 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon className="size-4 shrink-0" />
                <span className={cn('truncate', !sidebarOpen && 'md:hidden')}>{item.label}</span>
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
          <div className="mt-auto px-2 pb-2 text-center">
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
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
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
              placeholder="Search patients…"
              aria-label="Search patients"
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
              aria-label="Notifications"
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
                  aria-label="Select clinic"
                >
                  <Building2 className="size-4 text-primary" />
                  <SelectValue placeholder="Select clinic" />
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

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-10 gap-2 rounded-full px-1.5 sm:px-2"
                  aria-label="Account menu"
                >
                  <Avatar className="size-8">
                    <AvatarFallback>{user ? getInitials(user.name) : '?'}</AvatarFallback>
                  </Avatar>
                  <span className="hidden flex-col items-start leading-tight md:flex">
                    <span className="text-sm font-medium">{user?.name ?? 'Guest'}</span>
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
                    <span>{user?.name ?? 'Guest'}</span>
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
