'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Activity, ChevronRight, Stethoscope, LayoutDashboard, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { NAV_LINKS, ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

const ROLE_DASHBOARDS: Record<string, string> = {
  patient: '/patient/dashboard',
  doctor: '/doctor/dashboard',
  management: '/management/dashboard',
  admin: '/admin/dashboard',
};

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  const isDashboard =
    ['/login', '/register', '/forgot-password'].includes(pathname) ||
    pathname.includes('/dashboard') ||
    pathname.includes('/patient') ||
    pathname.includes('/doctor') ||
    pathname.includes('/management') ||
    pathname.includes('/admin');

  if (isDashboard) return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-200">
      {/* Apple-Style Translucent Frosted Glass Navigation Bar */}
      <div
        className={cn(
          'transition-all duration-300 border-b',
          scrolled
            ? 'bg-background/85 backdrop-blur-xl border-black/[0.06] dark:border-white/[0.08] shadow-[0_2px_10px_rgba(0,0,0,0.03)] py-3'
            : 'bg-background/70 backdrop-blur-md border-black/[0.04] dark:border-white/[0.06] py-3.5'
        )}
      >
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="flex items-center justify-between">
            {/* Minimalist Apple-Style Brandmark */}
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5 group">
              <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
                <Activity className="h-4 w-4" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-semibold tracking-tight text-foreground">
                  Cardio<span className="text-primary font-bold">AI</span>
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Health
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 bg-muted/50 p-1 rounded-full border border-black/[0.04] dark:border-white/[0.06]">
              {NAV_LINKS.map((link) => {
                if (link.isDashboard) return null;
                const isActive =
                  pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/');

                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      'px-3.5 py-1.5 text-xs font-medium rounded-full transition-all',
                      isActive
                        ? 'bg-card text-foreground shadow-2xs font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/60'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Header Right Actions */}
            <div className="hidden lg:flex items-center gap-2">
              <ThemeToggle />
              {isAuthenticated && user ? (
                <div className="flex items-center gap-1.5">
                  <Link href={ROLE_DASHBOARDS[user.role] || '/patient/dashboard'}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-xs font-medium border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary rounded-full gap-1.5 transition-all"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      <span className="max-w-[110px] truncate">{user.name.split(' ')[0]} ({user.role})</span>
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => logout('manual')}
                    title="Sign out"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <Link
                  href={ROUTES.LOGIN}
                  className="h-8 px-3 text-xs font-medium text-muted-foreground hover:text-foreground rounded-full flex items-center justify-center hover:bg-muted transition-colors"
                >
                  Sign in
                </Link>
              )}
              <Link href={ROUTES.PREDICTION}>
                <Button
                  size="sm"
                  className="h-8 px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-xs gap-1.5 active:scale-[0.98] transition-all"
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>Risk Assessment</span>
                </Button>
              </Link>
            </div>

            {/* Mobile Actions */}
            <div className="flex lg:hidden items-center gap-1.5">
              <ThemeToggle />
              <button
                className="p-2 rounded-xl text-foreground hover:bg-muted transition-colors"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen}
              >
                {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="lg:hidden bg-background/95 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08] shadow-lg max-h-[80dvh] overflow-y-auto"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => {
                if (link.isDashboard) return null;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      'text-xs font-medium px-3.5 py-2.5 rounded-xl flex items-center justify-between transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                  </Link>
                );
              })}

              <div className="h-px bg-border/60 my-2" />

              <div className="grid grid-cols-2 gap-2 pt-1">
                {isAuthenticated && user ? (
                  <>
                    <Link href={ROLE_DASHBOARDS[user.role] || '/patient/dashboard'}>
                      <Button variant="outline" className="w-full text-xs h-9 justify-center rounded-xl gap-1.5">
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        Dashboard
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      onClick={() => logout('manual')}
                      className="w-full text-xs h-9 justify-center rounded-xl text-destructive hover:bg-destructive/10"
                    >
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href={ROUTES.LOGIN}
                      onClick={() => setIsOpen(false)}
                      className="w-full text-xs h-9 flex items-center justify-center rounded-xl border border-border bg-background hover:bg-muted font-medium transition-colors"
                    >
                      Sign in
                    </Link>
                    <Link href={ROUTES.PREDICTION}>
                      <Button className="w-full text-xs h-9 justify-center bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                        Risk Assessment
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
