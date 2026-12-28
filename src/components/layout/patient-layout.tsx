'use client';

import { Activity, Calendar, FileText, Settings, User, History, HeartPulse } from 'lucide-react';
import { PortalLayout } from './portal-layout';

const SIDEBAR_LINKS = [
  { icon: Activity, label: 'Health Overview', href: '/patient/dashboard' },
  { icon: HeartPulse, label: 'Risk Check', href: '/prediction' },
  { icon: History, label: 'Past Results', href: '/patient/history' },
  { icon: FileText, label: 'Reports', href: '/patient/reports' },
  { icon: Calendar, label: 'Appointments', href: '/patient/appointments' },
  { icon: User, label: 'My Profile', href: '/patient/profile' },
  { icon: Settings, label: 'Settings', href: '/patient/settings' },
];

export function PatientLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout role="patient" links={SIDEBAR_LINKS}>{children}</PortalLayout>;
}
