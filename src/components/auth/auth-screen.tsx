'use client';

import {Recovery} from "./recovery";
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Activity, ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, Mail, LockKeyhole, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { credentials, destination, registration } from '@/lib/auth-flow';
import { SocialAuth } from './social-auth';

type Mode = 'login' | 'register' | 'help';
type Field = 'name' | 'email' | 'password' | 'confirm';
const icons = { name: UserRound, email: Mail, password: LockKeyhole, confirm: LockKeyhole };

function HeartTrace() {
  return (
    <svg className="w-full max-w-[490px] self-center" viewBox="0 0 500 360" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="trace" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#bdfaff" /><stop offset=".5" stopColor="#65c7ff" /><stop offset="1" stopColor="#fff" />
        </linearGradient>
      </defs>
      {Array.from({ length: 40 }, (_, i) => (
        <path key={i} d="M250 326C210 287 71 204 71 121C71 33 173 2 250 92C327 2 429 33 429 121C429 204 290 287 250 326Z"
          stroke="url(#trace)" strokeWidth="1.3" opacity={0.88 - i * 0.016}
          transform={'translate(250 171) rotate(' + i * 0.68 + ') scale(' + (1 - i * 0.021) + ') translate(-250 -171)'} />
      ))}
      <path d="M0 175H157L169 160L182 175H207L224 209L247 105L272 247L290 175H313L327 155L344 175H500"
        stroke="white" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="382" cy="175" r="6" fill="white" />
      <circle cx="382" cy="175" r="13" stroke="white" opacity=".45" />
    </svg>
  );
}

interface AuthProps {
  mode: Mode;
  next: string;
  timedOut: boolean;
  googleError: boolean;
  googleAvailable?: boolean;
}

export function AuthScreen({ mode, next, timedOut, googleError, googleAvailable = false }: AuthProps) {
  const registering = mode === 'register';
  const help = mode === 'help';
  const suffix = next ? '?next=' + encodeURIComponent(next) : '';
  const { user, isLoading, announceLogin } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const alert = useRef<HTMLParagraphElement>(null);
  const schema = registering ? registration : credentials;
  const parsed = schema.safeParse(values);
  const errors: Partial<Record<Field, string>> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors[issue.path[0] as Field] ??= issue.message;
  }
  if (registering && values.password !== values.confirm) errors.confirm = 'Passwords do not match.';

  useEffect(() => {
    if (user && !help) {
      window.location.replace(destination(user.role, !user.patientProfile?.age && !user.patientProfile?.dateOfBirth, next));
    }
  }, [user, help, next]);
  useEffect(() => { if (error) alert.current?.focus(); }, [error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || isLoading || user) return;
    setTouched({ name: true, email: true, password: true, confirm: true });
    const first = Object.keys(errors)[0];
    if (!parsed.success || first) {
      document.getElementById(first)?.focus();
      return;
    }
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/auth/' + mode, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        setError(data.error || 'Unable to continue. Please try again.');
        setPending(false);
        return;
      }
      announceLogin();
      window.location.replace(destination(data.user.role, data.needsOnboarding, next));
    } catch {
      setError('We could not confirm your session. Check your connection and try signing in.');
      setPending(false);
    }
  }

  function field(key: Field, label: string, placeholder: string) {
    const Icon = icons[key];
    const secret = key === 'password' || key === 'confirm';
    const message = (touched[key] || (key === 'confirm' && values.confirm.length > 0)) && errors[key];
    const hint = registering && key === 'password';
    return (
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <label className="font-medium" htmlFor={key}>{label}</label>
          {secret && !registering && <Link className="font-medium text-primary hover:underline" href={'/forgot-password' + suffix}>Forgot password?</Link>}
        </div>
        <div className="relative">
          <Icon aria-hidden className="pointer-events-none absolute left-4 top-4 size-4 text-muted-foreground" />
          <input id={key} name={key} required disabled={pending}
            type={secret ? (visible ? 'text' : 'password') : key === 'email' ? 'email' : 'text'}
            autoComplete={secret ? registering ? 'new-password' : 'current-password' : key === 'email' ? 'username' : 'name'}
            autoCapitalize={key === 'name' ? 'words' : 'none'} spellCheck={false}
            aria-invalid={!!message} aria-describedby={message || hint ? key + '-note' : undefined}
            placeholder={placeholder} value={values[key]}
            onBlur={() => setTouched(old => ({ ...old, [key]: true }))}
            onChange={event => { setValues({ ...values, [key]: event.target.value }); setError(''); }}
            className="h-12 w-full rounded-xl border border-border bg-background/50 pl-11 pr-12 text-base outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15 aria-invalid:border-red-500 sm:text-sm" />
          {key === 'password' && (
            <button type="button" className="absolute right-1 top-1 grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
              aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        {(message || hint) && <p id={key + '-note'} aria-live="polite" className={'mt-1.5 text-xs ' + (message ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground')}>
          {message || 'Use at least 8 characters.'}
        </p>}
      </div>
    );
  }

  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-[46%_54%]">
      <aside className="relative hidden flex-col justify-center overflow-hidden bg-[radial-gradient(ellipse_at_60%_40%,#166acc,#0d4296_54%,#092756)] px-12 py-10 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 opacity-10 [background-image:linear-gradient(#ffffff55_1px,transparent_1px),linear-gradient(90deg,#ffffff55_1px,transparent_1px)] [background-size:32px_32px]" />
        <HeartTrace />
        <div className="mx-auto mt-8 max-w-md text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Your heart health, in one place.</h2>
          <p className="mt-4 text-base leading-7 text-blue-100">Review assessments, track changes over time and stay connected with your care team.</p>
        </div>
      </aside>
      <div className="flex flex-col px-6 py-7 sm:px-12 lg:px-16 lg:py-10">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-600 text-white"><Activity size={21} /></span>
            <span>Cardio<span className="text-primary">AI</span></span>
          </Link>
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16} /> Home</Link>
        </header>
        <div className="mx-auto flex w-full max-w-[410px] flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{help ? 'Account recovery' : registering ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-muted-foreground">
            {help ? 'Reset links expire in 15 minutes. Contact support if email delivery is unavailable.' :
             registering ? 'Create a patient account to save your assessments and view reports.' : 'Sign in with the email address linked to your account.'}
          </p>
          {help ? (
            <><Recovery/><a href="mailto:cardioai@rvitm.edu.in?subject=Account%20recovery" className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 text-sm font-semibold text-white hover:bg-blue-700">
              <Mail size={17} /> cardioai@rvitm.edu.in
            </a></>
          ) : (
            <>
              {timedOut && <p role="status" className="mb-5 rounded-xl bg-muted p-3 text-sm">You were signed out after a period of inactivity. Sign in to continue.</p>}
              {googleError && <p role="alert" className="mb-5 text-sm">Google sign-in was not completed. Please try again.</p>}
              <form onSubmit={submit} noValidate className="space-y-5" aria-busy={pending}>
                {registering && field('name', 'Full name', 'Your full name')}
                {field('email', 'Email address', 'you@example.com')}
                {field('password', 'Password', registering ? 'Create a password' : 'Enter your password')}
                {registering && field('confirm', 'Confirm password', 'Re-enter your password')}
                {error && <p role="alert" ref={alert} tabIndex={-1} className="rounded-xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
                <button type="submit" disabled={pending || isLoading || !!user} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
                  {pending || isLoading || user ? <LoaderCircle className="size-4 animate-spin" /> : null}
                  {pending ? registering ? 'Creating account...' : 'Signing in...' : isLoading || user ? 'Checking session...' : registering ? 'Create account' : 'Sign in'}
                  {!pending && !isLoading && !user && <ArrowRight size={17} />}
                </button>
              </form>
              <SocialAuth available={googleAvailable} next={next} disabled={pending || isLoading || !!user} />
            </>
          )}
          <p className="mt-7 text-center text-sm text-muted-foreground">
            {help ? '' : registering ? 'Already have an account? ' : 'New to CardioAI? '}
            <Link href={(mode === 'login' ? '/register' : '/login') + suffix} className="font-semibold text-primary hover:underline">
              {help ? 'Back to sign in' : registering ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
