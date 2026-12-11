'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { userHasOrganization } from '@/types/user';

const ALLOWED_PATHS = new Set([
  '/',
  '/login',
  '/signup',
  '/menu',
  '/products',
  '/dashboard/products',
]);

const ONBOARDING_PATH = '/dashboard/organizations';

function normalizePathname(pathname: string | null): string {
  if (!pathname || pathname === '/') {
    return '/';
  }
  return pathname.replace(/\/+$/, '') || '/';
}

export function ModuleAccessGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = normalizePathname(usePathname());
  const { user, loading } = useAuth();

  if (ALLOWED_PATHS.has(pathname)) {
    return <>{children}</>;
  }

  // Allow first-time organization onboarding right after signup.
  if (pathname === ONBOARDING_PATH) {
    if (loading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-paper">
          <p className="text-sm text-muted">Checking access…</p>
        </div>
      );
    }

    if (user && !userHasOrganization(user) && user.role === 'admin') {
      return <>{children}</>;
    }
  }

  const fallbackHref = user ? '/menu' : '/login';
  const fallbackLabel = user ? 'Go to Menu & Checkout' : 'Go to Log In';

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12">
      <div className="w-full max-w-md rounded-panel border border-border bg-surface p-8 text-center shadow-soft">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-paper text-muted">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink">
          Page Unavailable
        </h1>
        <p className="mt-2 text-sm text-muted">
          This module is currently disabled and cannot be accessed.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={fallbackHref}
            className="inline-flex items-center justify-center rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-ink-light"
          >
            {fallbackLabel}
          </Link>
          {user && user.role === 'admin' && (
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper"
            >
              Go to Inventory
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
