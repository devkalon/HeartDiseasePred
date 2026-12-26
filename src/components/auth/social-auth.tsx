'use client';

import { useEffect, useState } from 'react';

export function SocialAuth({ next, disabled, available }: { next: string; disabled: boolean; available: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const restore = () => setPending(false);
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  async function start() {
    setPending(true);
    setError(false);
    try {
      const res = await fetch('/api/auth/google/url?next=' + encodeURIComponent(next));
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error();
      window.location.assign(data.url);
    } catch {
      setPending(false);
      setError(true);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
      </div>
      <button type="button" className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-zinc-400 bg-white text-sm font-medium text-zinc-800 transition enabled:hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-70"
        aria-describedby={available ? undefined : 'google-status'}
        disabled={!available || pending || disabled} onClick={start}>
        <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
          <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.71-1.57 2.69-3.89 2.69-6.62Z" />
          <path fill="#34A853" d="M9 18c2.43 0 4.47-.81 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.95v2.33A9 9 0 0 0 9 18Z" />
          <path fill="#FBBC05" d="M3.96 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.95a9 9 0 0 0 0 8.08Z" />
          <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .95 4.96l3.01 2.33A5.37 5.37 0 0 1 9 3.58Z" />
        </svg>
        {pending ? 'Opening Google...' : 'Continue with Google'}
      </button>
      {!available && <p id="google-status" className="text-center text-xs text-muted-foreground">
        Google sign-in is unavailable. Please use email and password.
      </p>}
      {error && <p role="alert">Google sign-in is unavailable. Please try again.</p>}
    </div>
  );
}
