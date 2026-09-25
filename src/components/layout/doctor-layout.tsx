'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { motion } from 'framer-motion';
import { HeartPulse, Activity, Users, FileText, BarChart3, Calendar, MessageSquare, User, Settings, Bell, ArrowRight, Bot } from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import { LogoutButton } from '@/components/layout/logout-button';

const LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/doctor/dashboard' },
  { icon: Users, label: 'My Patients', href: '/doctor/patients' },
  { icon: FileText, label: 'Reports', href: '/doctor/reports' },
  { icon: BarChart3, label: 'Analytics', href: '/doctor/analytics' },
  { icon: Calendar, label: 'Appointments', href: '/doctor/appointments' },
  { icon: Bot, label: 'AI Assistant', href: '/doctor/assistant' },
  { icon: MessageSquare, label: 'Messages', href: '/doctor/messages' },
  { icon: User, label: 'Profile', href: '/doctor/profile' },
  { icon: Settings, label: 'Settings', href: '/doctor/settings' },
];

export function DoctorLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(true);
  const pathname = usePathname();
  return (
    <div className="min-h-screen flex bg-background">
      <aside className={`fixed top-0 left-0 z-40 h-full bg-card border-r border-border transition-all duration-300 ${open ? 'w-64' : 'w-16'}`}>
        <div className="flex items-center gap-3 p-4 border-b border-border h-16">
          <div className="h-8 w-8 rounded-lg bg-blue-500/10 shrink-0 flex items-center justify-center"><HeartPulse className="h-5 w-5 text-primary" /></div>
          {open && <span className="font-bold text-lg">Cardio<span className="text-primary">AI</span></span>}
        </div>
        <div className="p-3 border-b border-border">
          {open && <div className="flex items-center gap-3 p-2"><div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 text-white font-bold text-sm flex items-center justify-center shrink-0">SW</div><div><div className="font-semibold text-sm">Dr. Sarah Wilson</div><span className="text-xs text-muted-foreground">Cardiologist</span></div></div>}
        </div>
        <nav className="p-3 flex flex-col gap-1">
          {LINKS.map((l, i) => (
            <Link key={i} href={l.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${pathname === l.href ? 'bg-blue-500/10 text-blue-500 font-medium' : 'text-muted-foreground hover:bg-blue-500/10 hover:text-blue-500'}`}>
              <l.icon className="h-4 w-4 shrink-0" />{open && <span>{l.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-4 left-3 right-3 flex flex-col gap-1">
          <LogoutButton open={open} />
          <Link href={ROUTES.HOME} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-muted transition-colors">
            <ArrowRight className="h-4 w-4 shrink-0 rotate-180" />{open && <span>Back to Site</span>}
          </Link>
        </div>
      </aside>
      <main className={`flex-1 transition-all duration-300 ${open ? 'ml-64' : 'ml-16'}`}>
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
          <button onClick={() => setOpen(!open)} className="p-2 hover:bg-muted rounded-lg"><div className="space-y-1.5">{[...Array(3)].map((_,i)=><span key={i} className="block h-0.5 w-5 bg-foreground rounded"/>)}</div></button>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-muted rounded-lg"><Bell className="h-5 w-5 text-muted-foreground"/><span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"/></button>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 text-white font-bold text-sm flex items-center justify-center">SW</div>
          </div>
        </header>
        <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="p-6">{children}</motion.div>
      </main>
    </div>
  );
}
