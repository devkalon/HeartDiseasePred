'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity, Calendar, FileText, Settings,
  User, History, Lightbulb, Bell, ArrowLeft, Brain, MessageSquare,
  ChevronLeft, ChevronRight, HeartPulse
} from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import { LogoutButton } from '@/components/layout/logout-button';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { RoleGuard } from '@/components/auth/role-guard';

const SIDEBAR_LINKS = [
  { icon: Activity, label: 'Health Overview', href: '/patient/dashboard' },
  { icon: HeartPulse, label: 'Risk Check', href: '/prediction' },
  { icon: History, label: 'Past Results', href: '/patient/history' },
  { icon: Brain, label: 'What Drives Your Score', href: '/patient/xai' },
  { icon: MessageSquare, label: 'Messages', href: '/patient/messages' },
  { icon: FileText, label: 'Reports', href: '/patient/reports' },
  { icon: MessageSquare, label: 'Health Assistant', href: '/patient/assistant' },
  { icon: Lightbulb, label: 'Care Plan', href: '/patient/recommendations' },
  { icon: Calendar, label: 'Appointments', href: '/patient/appointments' },
  { icon: User, label: 'My Profile', href: '/patient/profile' },
  { icon: Settings, label: 'Settings', href: '/patient/settings' },
];

export function PatientLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const pathname = usePathname();

  const displayName = user?.name || 'Patient User';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'PT';
  const displayId = user?.patientProfile?.id
    ? `ID: ${user.patientProfile.id.slice(0, 8)}`
    : `ID: ${user?.id ? user.id.slice(0, 8) : '908214'}`;

  return (
    <RoleGuard allowedRole="patient">
      <div className="min-h-screen flex bg-background text-foreground">
      {/* Apple-Style Minimal Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-full bg-card border-r border-black/[0.05] dark:border-white/[0.08] transition-all duration-300 flex flex-col',
          isSidebarOpen ? 'w-64' : 'w-16'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between">
          <Link href={ROUTES.HOME} className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-xs">
              <Activity className="h-4 w-4" />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-tight text-foreground">
                  Cardio<span className="text-primary font-bold">AI</span>
                </span>
                <span className="text-[11px] text-muted-foreground -mt-0.5">
                  Patient Health Hub
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle sidebar"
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
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>{displayId}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto no-scrollbar">
          {SIDEBAR_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all',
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
      <div className={cn('flex-1 flex flex-col min-w-0 transition-all duration-300', isSidebarOpen ? 'ml-64' : 'ml-16')}>
        {/* Apple Translucent Header Bar */}
        <header className="h-16 border-b border-black/[0.05] dark:border-white/[0.08] bg-background/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              Patient Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Records Up to Date</span>
            </div>

            <ThemeToggle />

            <button className="relative p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
            </button>

            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-medium text-xs flex items-center justify-center">
              JD
            </div>
          </div>
        </header>

        <main className="p-6 sm:p-8 flex-1 bg-background">
          {children}
        </main>
      </div>
    </div>
    </RoleGuard>
  );
}
