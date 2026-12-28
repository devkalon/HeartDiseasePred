"use client";

import { Activity, Calendar, Users, FileText, User, Settings } from "lucide-react";
import { DOCTOR_SIDEBAR } from "@/lib/constants";
import { PortalLayout } from "./portal-layout";

const icons = { LayoutDashboard: Activity, Calendar, Users, FileText, User, Settings };
const links = DOCTOR_SIDEBAR.map(link => ({
  ...link, icon: icons[link.icon as keyof typeof icons],
}));

export function DoctorLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout role="doctor" links={links}>{children}</PortalLayout>;
}
