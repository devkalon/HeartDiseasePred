'use client';

import { LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface LogoutButtonProps {
  open?: boolean;
}

/**
 * Invokes centralized AuthProvider logout which calls /api/auth/logout,
 * notifies open tabs via BroadcastChannel, and redirects to /login.
 */
export function LogoutButton({ open }: LogoutButtonProps) {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout('manual');
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-500/10 transition-colors w-full text-left"
    >
      <LogOut className="h-4 w-4 shrink-0" />
      {open && <span>Logout</span>}
    </button>
  );
}
