'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

interface LogoutButtonProps {
  open?: boolean;
}

/**
 * Calls POST /api/auth/logout to clear the session cookie,
 * then navigates to /login. Uses POST so cross-site requests
 * cannot trigger a logout via a crafted <img> tag.
 */
export function LogoutButton({ open }: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Even if the request fails, navigate to login
    }
    router.push('/login');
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
