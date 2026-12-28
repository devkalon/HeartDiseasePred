'use client';

import { Activity, Users, Stethoscope, Building2, Calendar, FileText, CreditCard, TrendingUp, Settings } from 'lucide-react';
import { PortalLayout } from './portal-layout';

const LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/management/dashboard' },
  { icon: Stethoscope, label: 'Doctors', href: '/management/doctors' },
  { icon: Users, label: 'Patients', href: '/management/patients' },
  { icon: Building2, label: 'Departments', href: '/management/departments' },
  { icon: Calendar, label: 'Appointments', href: '/management/appointments' },
  { icon: FileText, label: 'Reports', href: '/management/reports' },
  { icon: CreditCard, label: 'Billing', href: '/management/billing' },
  { icon: TrendingUp, label: 'Analytics', href: '/management/analytics' },
  { icon: Settings, label: 'Settings', href: '/management/settings' },
];

export function ManagementLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout role="management" links={LINKS}>{children}</PortalLayout>;
}
