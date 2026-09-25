// ============================================
// CardioAI - User & Role Types
// ============================================

export type UserRole = 'patient' | 'doctor' | 'management' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface Patient extends User {
  role: 'patient';
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup: string;
  medicalHistory?: string[];
  emergencyContact?: string;
  address?: string;
  healthScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  assignedDoctor?: string;
}

export interface Doctor extends User {
  role: 'doctor';
  specialization: string;
  licenseNumber: string;
  department: string;
  experience: number;
  qualifications: string[];
  patientCount: number;
  rating: number;
  availability: 'available' | 'busy' | 'offline';
}

export interface ManagementStaff extends User {
  role: 'management';
  department: string;
  position: string;
}

export interface Admin extends User {
  role: 'admin';
  accessLevel: 'super' | 'standard';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
}
