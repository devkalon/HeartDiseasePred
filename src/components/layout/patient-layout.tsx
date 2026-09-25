'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  HeartPulse, Activity, Calendar, FileText, Settings,
  User, History, Lightbulb, Bell, ArrowRight, Brain, MessageSquare
} from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import { LogoutButton } from '@/components/layout/logout-button';

const SIDEBAR_LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/patient/dashboard' },
  { icon: HeartPulse, label: 'AI Prediction', href: '/prediction' },
  { icon: History, label: 'Prediction History', href: '/patient/history' },
  { icon: Brain, label: 'Explainable AI', href: '/patient/xai' },
  { icon: FileText, label: 'My Reports', href: '/patient/reports' },
  { icon: MessageSquare, label: 'AI Assistant', href: '/patient/assistant' },
  { icon: Lightbulb, label: 'Recommendations', href: '/patient/recommendations' },
  { icon: Calendar, label: 'Appointments', href: '/patient/appointments' },
  { icon: User, label: 'Profile', href: '/patient/profile' },
  { icon: Settings, label: 'Settings', href: '/patient/settings' },
];

export function PatientLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 h-full bg-card border-r border-border transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className="flex items-center gap-3 p-4 border-b border-border h-16">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <HeartPulse className="h-5 w-5 text-primary" />
          </div>
          {isSidebarOpen && <span className="font-bold text-lg">Cardio<span className="text-primary">AI</span></span>}
        </div>
        <div className="p-3 border-b border-border">
          {isSidebarOpen && (
            <div className="flex items-center gap-3 p-2">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-red-700 flex items-center justify-center text-white font-bold text-sm shrink-0">JD</div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">John Doe</div>
                <div className="flex items-center gap-1">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-green-500" />
                  <span className="text-xs text-muted-foreground">Patient</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <nav className="p-3 flex flex-col gap-1">
          {SIDEBAR_LINKS.map((link, i) => (
            <Link
              key={i}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                pathname === link.href
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-primary/10 hover:text-primary'
              }`}
            >
              <link.icon className="h-4 w-4 shrink-0" />
              {isSidebarOpen && <span>{link.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-4 left-3 right-3 flex flex-col gap-1">
          <LogoutButton open={isSidebarOpen} />
          <Link href={ROUTES.HOME} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-muted transition-colors">
            <ArrowRight className="h-4 w-4 shrink-0 rotate-180" />
            {isSidebarOpen && <span>Back to Site</span>}
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <div className="space-y-1.5">
              <span className="block h-0.5 w-5 bg-foreground rounded" />
              <span className="block h-0.5 w-5 bg-foreground rounded" />
              <span className="block h-0.5 w-5 bg-foreground rounded" />
            </div>
          </button>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-muted rounded-lg">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
            </button>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-red-700 flex items-center justify-center text-white font-bold text-sm">JD</div>
          </div>
        </header>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="p-6"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
