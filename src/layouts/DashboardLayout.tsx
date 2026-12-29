import {
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  Clock,
  LayoutDashboard,
  Menu,
  Moon,
  PawPrint,
  Scissors,
  Stethoscope,
  Sun,
  Syringe,
  Users,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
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
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { useAuthStore } from '@/features/auth/store/authStore';
import { cn } from '@/lib/utils';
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

/**
 * Application shell: brand sidebar + topbar (clinic name, theme toggle,
 * account dropdown) with an <Outlet /> for the routed content.
 */
export function DashboardLayout() {
  const brand = useBrand();
  const clinic = useAuthStore((state) => state.clinic);
  const user = useAuthStore((state) => state.user);
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setSidebar = useUiStore((state) => state.setSidebar);

  const clinicName = clinic?.name ?? brand.name;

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
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 -translate-x-full flex-col gap-6 border-r bg-sidebar p-4 transition-transform duration-200 md:static md:z-auto md:translate-x-0',
          sidebarOpen && 'translate-x-0',
        )}
      >
        {/* Product identity: always the PashuVet lockup; the clinic
         * context (clinicName) lives in the header. */}
        <div className="px-2">
          <BrandLogo iconClassName="size-8" />
        </div>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                  )
                }
              >
                <Icon className="size-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu />
          </Button>

          <span className="font-semibold">{clinicName}</span>

          <div className="ml-auto flex items-center gap-1">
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
                  className="size-9 rounded-full p-0"
                  aria-label="Account menu"
                >
                  <Avatar className="size-8">
                    <AvatarFallback>{user ? getInitials(user.name) : '?'}</AvatarFallback>
                  </Avatar>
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