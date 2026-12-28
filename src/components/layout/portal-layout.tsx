'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity, Menu, ArrowLeft, type LucideIcon,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ROUTES } from '@/lib/constants';
import { LogoutButton } from '@/components/layout/logout-button';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { RoleGuard } from '@/components/auth/role-guard';

export function PortalLayout({ children, role, links }: {
  role: 'doctor' | 'patient' | 'management' | 'admin';
  links: { icon: LucideIcon; label: string; href: string }[]; children: React.ReactNode;
}) {
  const label = { doctor: 'Doctor', patient: 'Patient', management: 'Management', admin: 'Admin' }[role];
  const hasProfile = role === 'doctor' || role === 'patient';
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname();

  const displayName = user?.name || label;
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || label.slice(0, 2).toUpperCase();
  const displayId = user?.patientProfile?.id ?? user?.id;

  return (
    <RoleGuard allowedRole={role}>
      <div className="min-h-screen flex bg-background text-foreground">
      {/* Apple-Style Minimal Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-full bg-card border-r border-black/[0.05] dark:border-white/[0.08] transition-all duration-300 hidden lg:flex print:hidden flex-col',
          isSidebarOpen ? 'w-64' : 'w-16'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between">
          <Link href={ROUTES.HOME} className={cn("items-center gap-2.5 overflow-hidden", isSidebarOpen ? "flex" : "hidden")}>
            <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-xs">
              <Activity className="h-4 w-4" />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-tight text-foreground">
                  Cardio<span className="text-primary font-bold">AI</span>
                </span>
                <span className="text-xs text-muted-foreground -mt-0.5">
                  {label} portal
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle sidebar" aria-expanded={isSidebarOpen}
          >
            {isSidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>

        {/* User Identity Chip */}
        <div className="p-3 border-b border-black/[0.04] dark:border-white/[0.06]">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-muted/40 border border-black/[0.04] dark:border-white/[0.06]">
            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-medium text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            {isSidebarOpen && (
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-foreground truncate">{displayName}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>{displayId && 'ID: ' + displayId.slice(0, 8)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto no-scrollbar">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                aria-label={link.label}
                aria-current={isActive ? "page" : undefined}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
                title={!isSidebarOpen ? link.label : undefined}
              >
                <link.icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground')} />
                {isSidebarOpen && <span className="truncate">{link.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-black/[0.04] dark:border-white/[0.06] flex flex-col gap-1">
          <LogoutButton open={isSidebarOpen} />
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {isSidebarOpen && <span>Back to Home</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content Stage */}
      <div className={cn('flex-1 flex flex-col min-w-0 print:ml-0', isSidebarOpen ? 'lg:ml-64' : 'lg:ml-16')}>
        {/* Apple Translucent Header Bar */}
        <header className="h-16 border-b border-black/[0.05] dark:border-white/[0.08] bg-background/80 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger aria-label="Open menu" className="lg:hidden p-2"><Menu className="size-5" /></SheetTrigger>
              <SheetContent side="left" className="p-4 overflow-y-auto">
                <SheetTitle>{label} Portal</SheetTitle>
                <nav className="space-y-1">
                  {links.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={pathname === href ? "page" : undefined}
                      className="flex gap-3 items-center rounded-xl p-3 aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary">
                      <Icon className="size-4" />{label}
                    </Link>
                  ))}
                </nav>
                <LogoutButton open />
                <Link className="p-3" href={ROUTES.HOME}>Back to Home</Link>
              </SheetContent>
            </Sheet>
            <span className="text-sm font-medium text-muted-foreground">
              {label} Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href={"/" + role + (hasProfile ? "/profile" : "/settings")} aria-label={hasProfile ? "My profile" : "Account settings"} className="h-8 w-8 rounded-full bg-primary/10 text-primary font-medium text-xs flex items-center justify-center">
              {initials}
            </Link>
          </div>
        </header>

        <div className="mx-auto w-full max-w-screen-2xl min-w-0 p-4 sm:p-6 lg:p-8 flex-1 bg-background">
          {children}
        </div>
      </div>
    </div>
    </RoleGuard>
  );
}
