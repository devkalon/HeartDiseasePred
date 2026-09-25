// ============================================
// CardioAI - Dashboard & Widget Types
// ============================================

export interface StatCard {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: string;
  color: 'red' | 'blue' | 'green' | 'orange' | 'purple';
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
  }[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  type: 'checkup' | 'follow-up' | 'consultation' | 'emergency';
  notes?: string;
}

export interface Report {
  id: string;
  title: string;
  type: 'prediction' | 'clinical' | 'financial' | 'operational';
  date: string;
  status: 'ready' | 'generating' | 'failed';
  patientName?: string;
  size?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  doctorCount: number;
  patientCount: number;
  status: 'active' | 'inactive';
}

export interface SystemStatus {
  service: string;
  status: 'operational' | 'degraded' | 'down' | 'maintenance';
  uptime: string;
  responseTime?: number;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  target: string;
  timestamp: string;
  type: 'auth' | 'prediction' | 'admin' | 'system';
}

export type { UserRole } from './user';
