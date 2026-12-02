'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  Calendar,
  LayoutGrid,
  type LucideIcon,
  Plus,
  Shield,
  ShoppingBag,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useClubPermissions } from '../lib/auth-context';
import { BrandLogo } from './brand-logo';
import { ThemeToggle } from './theme-toggle';
import { UserSessionBar } from './user-session-bar';

interface NavPillar {
  href: string;
  label: string;
  shortLabel: string;
  matchPrefix?: string;
  Icon: LucideIcon;
}

const NAV_PILLARS: NavPillar[] = [
  {
    href: '/',
    label: 'Tổng quan',
    shortLabel: 'Tổng quan',
    Icon: LayoutGrid,
  },
  {
    href: '/matches',
    label: 'Kèo giao lưu',
    shortLabel: 'Giao lưu',
    matchPrefix: '/matches',
    Icon: Calendar,
  },
  {
    href: '/market',
    label: 'Chợ vợt',
    shortLabel: 'Chợ vợt',
    matchPrefix: '/market',
    Icon: ShoppingBag,
  },
  {
    href: '/clubs',
    label: 'CLB cố định',
    shortLabel: 'CLB',
    matchPrefix: '/clubs',
    Icon: Users,
  },
];

function isNavActive(pathname: string, pillar: NavPillar): boolean {
  if (pillar.href === '/') {
    return pathname === '/';
  }
  return Boolean(pillar.matchPrefix && pathname.startsWith(pillar.matchPrefix));
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isPlatformAdmin } = useClubPermissions();
  const activePillar = NAV_PILLARS.find((p) => isNavActive(pathname, p));

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="flex min-h-dvh">
        {/* Desktop Edge-to-Edge Sidebar (>= 1024px) */}
        <aside
          aria-label="Điều hướng chính"
          className="hidden w-64 shrink-0 flex-col justify-between border-r border-border/80 bg-card/70 px-4 py-5 backdrop-blur-sm lg:sticky lg:top-0 lg:flex lg:h-dvh"
        >
          <div className="space-y-6">
            {/* Brand Mark */}
            <Link
              href="/"
              className="flex items-center gap-3 rounded-tile px-2 py-1.5 transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card p-1 shadow-tile">
                <BrandLogo alt="SmashBill" size={28} />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold tracking-tight text-foreground">
                  Smash<span className="text-primary">Bill</span>
                </p>
                <p className="truncate text-[11px] text-muted-foreground">Badminton &amp; VietQR</p>
              </div>
            </Link>

            {/* Primary Navigation */}
            <nav aria-label="Menu 4 trụ cột" className="space-y-1">
              {NAV_PILLARS.map((pillar) => {
                const active = isNavActive(pathname, pillar);
                const Icon = pillar.Icon;
                return (
                  <Link
                    key={pillar.href}
                    href={pillar.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[42px] items-center gap-3 rounded-tile px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active
                        ? 'bg-primary-soft font-semibold text-primary'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                  >
                    <Icon
                      className={cn('h-4 w-4 shrink-0', active && 'text-primary')}
                      aria-hidden="true"
                    />
                    <span>{pillar.label}</span>
                  </Link>
                );
              })}

              {isPlatformAdmin && (
                <Link
                  href="/admin"
                  aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                  className={cn(
                    'mt-2 flex min-h-[42px] items-center justify-between rounded-tile px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    pathname.startsWith('/admin')
                      ? 'bg-primary-soft font-semibold text-primary'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Quản trị</span>
                  </span>
                  <Badge variant="soft" className="font-mono text-[10px]">
                    ADMIN
                  </Badge>
                </Link>
              )}
            </nav>

            <Separator />

            {/* Clean Primary Quick Action */}
            <Button asChild className="w-full justify-center">
              <Link href="/clubs/new">
                <Plus aria-hidden="true" />
                <span>Tạo CLB mới</span>
              </Link>
            </Button>
          </div>

          {/* Sidebar Footer */}
          <div className="space-y-3 pt-4">
            <Separator />
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-muted-foreground">Giao diện</span>
              <ThemeToggle />
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Frosted Topbar */}
          <header className="sticky top-0 z-30 border-b border-border/80 bg-background/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2.5">
                <Link
                  href="/"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card p-1 shadow-tile lg:hidden"
                >
                  <BrandLogo alt="SmashBill" size={26} />
                </Link>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-base font-bold tracking-tight lg:hidden">
                    Smash<span className="text-primary">Bill</span>
                  </span>
                  <span className="hidden text-sm font-medium text-muted-foreground lg:inline">
                    {activePillar?.label ?? 'SmashBill'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="lg:hidden">
                  <ThemeToggle />
                </div>
                <UserSessionBar />
              </div>
            </div>
          </header>

          {/* Spacious Canvas Content */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Floating Frosted Dock (< 1024px) */}
      <nav
        aria-label="Điều hướng di động"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3 lg:hidden"
      >
        <ul className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 gap-1 rounded-2xl border border-border/80 bg-card/90 p-1.5 shadow-lg backdrop-blur-xl">
          {NAV_PILLARS.map((pillar) => {
            const active = isNavActive(pathname, pillar);
            const Icon = pillar.Icon;
            return (
              <li key={pillar.href}>
                <Link
                  href={pillar.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [touch-action:manipulation]',
                    active
                      ? 'bg-primary-soft font-semibold text-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{pillar.shortLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
