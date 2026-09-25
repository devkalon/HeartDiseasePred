// ============================================
// CardioAI - Application Constants
// ============================================

import type { UserRole } from '@/types';

export const APP_NAME = 'CardioAI';
export const APP_TAGLINE = 'Predict Heart Disease Before It Predicts You.';
export const APP_DESCRIPTION = 'AI-powered cardiovascular risk prediction using Deep Learning, Explainable AI, and personalized healthcare recommendations.';

// API
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// Auth
export const TOKEN_KEY = 'cardioai-token';
export const REFRESH_TOKEN_KEY = 'cardioai-refresh-token';
export const USER_KEY = 'cardioai-user';

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  ABOUT: '/about',
  RESEARCH: '/research',
  EDUCATION: '/education',
  ANALYTICS: '/analytics',
  CONTACT: '/contact',
  TECHNOLOGY: '/technology',
  REPORTS: '/reports',
  PREDICTION: '/prediction',
  PREDICTION_RESULT: '/prediction/result',

  // Patient
  PATIENT_DASHBOARD: '/patient/dashboard',
  PATIENT_HISTORY: '/patient/history',
  PATIENT_REPORTS: '/patient/reports',
  PATIENT_RECOMMENDATIONS: '/patient/recommendations',
  PATIENT_PROFILE: '/patient/profile',
  PATIENT_SETTINGS: '/patient/settings',
  PATIENT_APPOINTMENTS: '/patient/appointments',

  // Doctor
  DOCTOR_DASHBOARD: '/doctor/dashboard',
  DOCTOR_PATIENTS: '/doctor/patients',
  DOCTOR_REPORTS: '/doctor/reports',
  DOCTOR_ANALYTICS: '/doctor/analytics',
  DOCTOR_APPOINTMENTS: '/doctor/appointments',
  DOCTOR_MESSAGES: '/doctor/messages',
  DOCTOR_PROFILE: '/doctor/profile',

  // Management
  MANAGEMENT_DASHBOARD: '/management/dashboard',
  MANAGEMENT_DOCTORS: '/management/doctors',
  MANAGEMENT_PATIENTS: '/management/patients',
  MANAGEMENT_DEPARTMENTS: '/management/departments',
  MANAGEMENT_APPOINTMENTS: '/management/appointments',
  MANAGEMENT_REPORTS: '/management/reports',
  MANAGEMENT_BILLING: '/management/billing',
  MANAGEMENT_INVENTORY: '/management/inventory',
  MANAGEMENT_ANALYTICS: '/management/analytics',
  MANAGEMENT_SETTINGS: '/management/settings',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_DOCTORS: '/admin/doctors',
  ADMIN_PATIENTS: '/admin/patients',
  ADMIN_MANAGEMENT: '/admin/management',
  ADMIN_MODELS: '/admin/models',
  ADMIN_DATASETS: '/admin/datasets',
  ADMIN_LOGS: '/admin/logs',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_SERVER: '/admin/server',
  ADMIN_SETTINGS: '/admin/settings',
} as const;

// Dashboard redirect by role
export const DASHBOARD_ROUTES: Record<UserRole, string> = {
  patient: ROUTES.PATIENT_DASHBOARD,
  doctor: ROUTES.DOCTOR_DASHBOARD,
  management: ROUTES.MANAGEMENT_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
};

// Navigation
export const NAV_LINKS = [
  { label: 'Home', href: ROUTES.HOME },
  { label: 'Features', href: '/#features' },
  { label: 'Prediction', href: ROUTES.PREDICTION },
  { label: 'Dashboard', href: '#', isDashboard: true },
  { label: 'Technology', href: ROUTES.TECHNOLOGY },
  { label: 'Research', href: ROUTES.RESEARCH },
  { label: 'Education', href: ROUTES.EDUCATION },
  { label: 'Analytics', href: ROUTES.ANALYTICS },
  { label: 'About', href: ROUTES.ABOUT },
  { label: 'Contact', href: ROUTES.CONTACT },
];

// Sidebar menus
export const PATIENT_SIDEBAR = [
  { label: 'Dashboard', href: ROUTES.PATIENT_DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Prediction', href: ROUTES.PREDICTION, icon: 'Brain' },
  { label: 'History', href: ROUTES.PATIENT_HISTORY, icon: 'History' },
  { label: 'Reports', href: ROUTES.PATIENT_REPORTS, icon: 'FileText' },
  { label: 'Recommendations', href: ROUTES.PATIENT_RECOMMENDATIONS, icon: 'Lightbulb' },
  { label: 'Appointments', href: ROUTES.PATIENT_APPOINTMENTS, icon: 'Calendar' },
  { label: 'Profile', href: ROUTES.PATIENT_PROFILE, icon: 'User' },
  { label: 'Settings', href: ROUTES.PATIENT_SETTINGS, icon: 'Settings' },
];

export const DOCTOR_SIDEBAR = [
  { label: 'Dashboard', href: ROUTES.DOCTOR_DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Patients', href: ROUTES.DOCTOR_PATIENTS, icon: 'Users' },
  { label: 'Reports', href: ROUTES.DOCTOR_REPORTS, icon: 'FileText' },
  { label: 'Analytics', href: ROUTES.DOCTOR_ANALYTICS, icon: 'BarChart3' },
  { label: 'Appointments', href: ROUTES.DOCTOR_APPOINTMENTS, icon: 'Calendar' },
  { label: 'Messages', href: ROUTES.DOCTOR_MESSAGES, icon: 'MessageSquare' },
  { label: 'Profile', href: ROUTES.DOCTOR_PROFILE, icon: 'User' },
];

export const MANAGEMENT_SIDEBAR = [
  { label: 'Dashboard', href: ROUTES.MANAGEMENT_DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Doctors', href: ROUTES.MANAGEMENT_DOCTORS, icon: 'Stethoscope' },
  { label: 'Patients', href: ROUTES.MANAGEMENT_PATIENTS, icon: 'Users' },
  { label: 'Departments', href: ROUTES.MANAGEMENT_DEPARTMENTS, icon: 'Building2' },
  { label: 'Appointments', href: ROUTES.MANAGEMENT_APPOINTMENTS, icon: 'Calendar' },
  { label: 'Reports', href: ROUTES.MANAGEMENT_REPORTS, icon: 'FileText' },
  { label: 'Billing', href: ROUTES.MANAGEMENT_BILLING, icon: 'CreditCard' },
  { label: 'Inventory', href: ROUTES.MANAGEMENT_INVENTORY, icon: 'Package' },
  { label: 'Analytics', href: ROUTES.MANAGEMENT_ANALYTICS, icon: 'TrendingUp' },
  { label: 'Settings', href: ROUTES.MANAGEMENT_SETTINGS, icon: 'Settings' },
];

export const ADMIN_SIDEBAR = [
  { label: 'Dashboard', href: ROUTES.ADMIN_DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Users', href: ROUTES.ADMIN_USERS, icon: 'Users' },
  { label: 'Doctors', href: ROUTES.ADMIN_DOCTORS, icon: 'Stethoscope' },
  { label: 'Patients', href: ROUTES.ADMIN_PATIENTS, icon: 'UserCheck' },
  { label: 'Management', href: ROUTES.ADMIN_MANAGEMENT, icon: 'Building2' },
  { label: 'AI Models', href: ROUTES.ADMIN_MODELS, icon: 'Brain' },
  { label: 'Datasets', href: ROUTES.ADMIN_DATASETS, icon: 'Database' },
  { label: 'Logs', href: ROUTES.ADMIN_LOGS, icon: 'ScrollText' },
  { label: 'Analytics', href: ROUTES.ADMIN_ANALYTICS, icon: 'BarChart3' },
  { label: 'Server', href: ROUTES.ADMIN_SERVER, icon: 'Server' },
  { label: 'Settings', href: ROUTES.ADMIN_SETTINGS, icon: 'Settings' },
];

// Demo accounts
export const DEMO_ACCOUNTS = [
  { email: 'patient@cardioai.com', password: 'demo1234', role: 'patient' as UserRole, name: 'John Doe' },
  { email: 'doctor@cardioai.com', password: 'demo1234', role: 'doctor' as UserRole, name: 'Dr. Sarah Wilson' },
  { email: 'management@cardioai.com', password: 'demo1234', role: 'management' as UserRole, name: 'Emily Chen' },
  { email: 'admin@cardioai.com', password: 'demo1234', role: 'admin' as UserRole, name: 'Alex Kumar' },
];

// Colors
export const RISK_COLORS = {
  low: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/20', hex: '#00C853' },
  medium: { bg: 'bg-amber-500/10', text: 'text-amber-600', border: 'border-amber-500/20', hex: '#FFB300' },
  high: { bg: 'bg-red-500/10', text: 'text-red-600', border: 'border-red-500/20', hex: '#E53935' },
};

export const STAT_COLORS = {
  red: { bg: 'bg-red-500/10', text: 'text-red-600', icon: 'text-red-500' },
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-600', icon: 'text-blue-500' },
  green: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', icon: 'text-emerald-500' },
  orange: { bg: 'bg-amber-500/10', text: 'text-amber-600', icon: 'text-amber-500' },
  purple: { bg: 'bg-purple-500/10', text: 'text-purple-600', icon: 'text-purple-500' },
};
