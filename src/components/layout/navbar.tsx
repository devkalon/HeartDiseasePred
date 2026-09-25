'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, HeartPulse, Activity, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NAV_LINKS, ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  // Handle scroll effect
  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change during render
  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  const isDashboard = pathname.includes('/dashboard') ||
    pathname.includes('/patient') ||
    pathname.includes('/doctor') ||
    pathname.includes('/management') ||
    pathname.includes('/admin');

  if (isDashboard) return null;

  return (
    <header
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-300',
        scrolled
          ? 'bg-background/90 backdrop-blur-xl border-b border-border/80 shadow-[0_4px_24px_rgba(0,0,0,0.25)] py-2.5'
          : 'bg-gradient-to-b from-background/90 via-background/50 to-transparent py-4'
      )}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">

          {/* Logo with clinical telemetry status */}
          <div className="flex items-center gap-4">
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5 group">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary border border-primary/30 transition-all group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight font-sans">
                  Cardio<span className="text-primary font-black">AI</span>
                </span>
                <span className="text-[9px] font-mono tracking-widest text-muted-foreground uppercase -mt-1 hidden sm:inline">
                  Clinical Intelligence
                </span>
              </div>
            </Link>

            {/* Live Telemetry Beacon */}
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-muted/40 border border-border/60 text-[11px] font-mono text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-foreground font-semibold">94.5%</span> ACC
              <span className="text-border">|</span>
              <Activity className="h-3 w-3 text-primary animate-pulse" />
              <span>STACKING ENSEMBLE</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              if (link.isDashboard) return null;

              const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/');

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    'relative px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors rounded-lg',
                    isActive ? 'text-foreground font-semibold bg-muted/60' : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="navbar-active-indicator"
                      className="absolute bottom-0 left-2 right-2 h-[2px] bg-primary rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions Deck */}
          <div className="hidden md:flex items-center gap-2.5">
            <Link href={ROUTES.PREDICTION}>
              <Button size="sm" variant="outline" className="h-9 px-3.5 rounded-lg text-xs font-mono font-medium border-primary/40 bg-primary/5 hover:bg-primary/15 text-primary hover:text-primary gap-1.5 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
                <Zap className="h-3.5 w-3.5 fill-primary" /> Run Diagnostic
              </Button>
            </Link>
            <div className="h-4 w-px bg-border mx-1" />
            <Link href={ROUTES.LOGIN}>
              <Button variant="ghost" size="sm" className="h-9 px-3 text-xs font-medium text-muted-foreground hover:text-foreground">
                Sign In
              </Button>
            </Link>
            <Link href={ROUTES.REGISTER}>
              <Button size="sm" className="h-9 px-4 rounded-lg text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20">
                Register
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden flex items-center justify-center p-2 text-foreground rounded-lg border border-border/50 bg-card/60"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background/98 backdrop-blur-2xl border-b border-border overflow-hidden shadow-2xl"
          >
            <div className="container px-4 py-5 flex flex-col gap-3">
              <div className="flex items-center justify-between pb-3 border-b border-border/50">
                <span className="text-xs font-mono text-muted-foreground flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Model Engine: Stacking Ensemble
                </span>
                <span className="text-[10px] font-mono uppercase text-primary border border-primary/30 px-2 py-0.5 rounded-full bg-primary/10">v2.0 Active</span>
              </div>

              {NAV_LINKS.map((link) => {
                if (link.isDashboard) return null;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      'text-sm font-medium p-2.5 rounded-lg transition-colors flex items-center justify-between',
                      isActive ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                    )}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  </Link>
                );
              })}
              
              <div className="h-px bg-border my-1" />
              
              <Link href={ROUTES.PREDICTION} className="w-full">
                <Button className="w-full justify-center text-xs font-mono gap-2 h-10 bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                  <Zap className="h-3.5 w-3.5" /> Launch Prediction Console
                </Button>
              </Link>
              
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link href={ROUTES.LOGIN}>
                  <Button variant="outline" className="w-full justify-center text-xs h-9">
                    Sign In
                  </Button>
                </Link>
                <Link href={ROUTES.REGISTER}>
                  <Button variant="secondary" className="w-full justify-center text-xs h-9">
                    Register
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
