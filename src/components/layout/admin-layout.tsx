'use client';

import { Activity, Users, Brain, Database, ScrollText, Server, Settings } from 'lucide-react';
import { PortalLayout } from './portal-layout';

const LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/admin/dashboard' },
  { icon: Users, label: 'Users', href: '/admin/users' },
  { icon: Brain, label: 'Models', href: '/admin/models' },
  { icon: Database, label: 'Datasets', href: '/admin/datasets' },
  { icon: ScrollText, label: 'Activity log', href: '/admin/logs' },
  { icon: Activity, label: 'Analytics', href: '/admin/analytics' },
  { icon: Server, label: 'Service status', href: '/admin/server' },
  { icon: Settings, label: 'Settings', href: '/admin/settings' },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout role="admin" links={LINKS}>{children}</PortalLayout>;
}
