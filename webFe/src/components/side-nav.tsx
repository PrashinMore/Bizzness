'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import type React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useOutlet } from '@/contexts/outlet-context';
import { settingsApi, type Settings } from '@/lib/api-client';
import { BrandLogo } from '@/components/brand-logo';
import { cn, ui } from '@/lib/ui';
import {
  ChartColumn,
  ClipboardList,
  CreditCard,
  HandCoins,
  LayoutGrid,
  Lock,
  LogOut,
  Package,
  Settings as SettingsIcon,
  Store,
  Users,
} from 'lucide-react';

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  enabled?: boolean;
  disabled?: boolean;
};

export function SideNav() {
  const [open, setOpen] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('sidenav-open') !== '0';
  });
  const pathname = usePathname();
  const router = useRouter();
  const { token, logout, user } = useAuth();
  const { selectedOutlet, outlets, setSelectedOutlet, loading: outletsLoading } = useOutlet();
  const [settings, setSettings] = useState<Settings | null>(null);
  const organizationId = user?.organizations?.[0]?.id ?? null;

  useEffect(() => {
    // Settings endpoint is currently disabled on the backend.
    // async function loadSettings() {
    //   if (!token || !organizationId) return;
    //   try {
    //     const data = await settingsApi.get(token);
    //     setSettings(data);
    //   } catch (err) {
    //     const message = err instanceof Error ? err.message : '';
    //     if (!message.includes('assigned to at least one organization')) {
    //       console.error('Failed to load settings:', err);
    //     }
    //   }
    // }
    // loadSettings();
  }, [token, organizationId]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('sidenav-open', next ? '1' : '0');
    }
  };

  const linkClasses = (href: string) =>
    cn(
      'relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-200',
      ui.focusRing,
      pathname?.startsWith(href)
        ? 'bg-ink-light text-paper'
        : 'text-paper/70 hover:bg-ink-light/60 hover:text-paper',
    );

  const activeIndicator = (href: string) =>
    pathname?.startsWith(href) ? (
      <span
        aria-hidden="true"
        className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent"
      />
    ) : null;

  const businessName = settings?.businessName || 'Bizzness';
  const businessLogo = settings?.businessLogo;

  const navItems: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid, disabled: true },
    { label: 'Menu & Checkout', href: '/menu', icon: CreditCard },
    { label: 'Expenses', href: '/expenses', icon: HandCoins, disabled: true },
    { label: 'Sales', href: '/sales', icon: ClipboardList, disabled: true },
    { label: 'Users', href: '/users', icon: Users, disabled: true },
    { label: 'Inventory', href: '/products', icon: Package },
    { label: 'Tables', href: '/dashboard/tables', icon: Store, disabled: true },
    { label: 'CRM', href: '/crm', icon: Users, disabled: true },
    { label: 'Outlets', href: '/dashboard/outlets', icon: Store, disabled: true },
    { label: 'Reports', href: '/reports', icon: ChartColumn, disabled: true },
    { label: 'Settings', href: '/settings', icon: SettingsIcon, disabled: true },
  ];

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <>
      <button
        aria-label="Toggle navigation"
        onClick={toggle}
        className={cn(
          'fixed left-4 top-4 z-50 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink shadow-soft hover:bg-paper md:hidden',
          ui.focusRing,
        )}
      >
        ☰
      </button>

      {!open && (
        <button
          aria-label="Show sidebar"
          onClick={toggle}
          className={cn(
            'fixed left-4 top-4 z-50 hidden rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink shadow-soft hover:bg-paper md:flex',
            ui.focusRing,
          )}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 hidden h-full w-64 border-r border-ink-dark bg-ink shadow-lifted transition-transform duration-200 md:flex md:flex-col',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-ink-light px-4">
          <div className="flex min-w-0 items-center gap-3">
            {businessLogo ? (
              <img
                src={`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}${businessLogo}`}
                alt={businessName}
                className="h-9 w-9 rounded-lg object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <BrandLogo variant="onDark" className="shrink-0 [&_svg]:h-9 [&_svg]:w-9" />
            )}
            <span className="truncate font-display text-sm font-semibold text-paper">{businessName}</span>
          </div>
          <button
            onClick={toggle}
            aria-label="Toggle sidebar"
            className={cn(
              'hidden rounded p-1.5 text-paper/70 transition hover:bg-ink-light hover:text-paper md:flex',
              ui.focusRing,
            )}
          >
            {open ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
        {!outletsLoading && outlets.length > 0 && (
          <div className="border-b border-ink-light px-4 py-3">
            <label className="mb-1 block text-xs font-medium text-paper/60">Outlet</label>
            {outlets.length === 1 ? (
              <div className="rounded-lg border border-ink-light bg-ink-light px-2.5 py-2 text-xs text-paper">
                {selectedOutlet?.name || outlets[0].name}
                {(selectedOutlet?.isPrimary ?? outlets[0].isPrimary) ? ' (Primary)' : ''}
              </div>
            ) : (
              <select
                value={selectedOutlet?.id || ''}
                onChange={(e) => {
                  const outlet = outlets.find((o) => o.id === e.target.value);
                  if (outlet) setSelectedOutlet(outlet);
                }}
                className={cn(
                  'w-full rounded-lg border border-ink-light bg-ink-light px-2.5 py-2 text-xs text-paper',
                  ui.focusRing,
                )}
              >
                {outlets.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>
                    {outlet.name} {outlet.isPrimary && '(Primary)'}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
        <nav className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-3">
            {navItems
              .filter((item) => item.enabled !== false)
              .map((item) =>
                item.disabled ? (
                  <div
                    key={item.href}
                    aria-disabled="true"
                    title="This module is currently disabled"
                    className="relative flex cursor-not-allowed select-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-paper/35 opacity-55"
                  >
                    <span className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </div>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={linkClasses(item.href)}
                    prefetch={false}
                  >
                    {activeIndicator(item.href)}
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                ),
              )}
          </div>
          <div className="border-t border-ink-light p-2">
            <button
              onClick={handleLogout}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-paper/70 transition hover:bg-ink-light hover:text-paper',
                ui.focusRing,
              )}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </nav>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 px-2 py-2 backdrop-blur md:hidden">
        <div className="grid grid-cols-5 gap-1">
          {navItems
            .filter(
              (item) =>
                ['/dashboard', '/menu', '/sales', '/products', '/settings'].includes(item.href) &&
                item.enabled !== false,
            )
            .map((item) =>
              item.disabled ? (
                <span
                  key={item.href}
                  aria-disabled="true"
                  title="This module is currently disabled"
                  className="flex cursor-not-allowed select-none flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-medium text-muted/40 opacity-50"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label.split(' ')[0]}
                </span>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-medium',
                    ui.focusRing,
                    pathname?.startsWith(item.href)
                      ? 'bg-accent-muted text-ink'
                      : 'text-muted',
                  )}
                  prefetch={false}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label.split(' ')[0]}
                </Link>
              ),
            )}
        </div>
      </nav>
    </>
  );
}
