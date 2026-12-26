import { AuthScreen } from '@/components/auth/auth-screen';

export default async function Page({ searchParams }: PageProps<'/forgot-password'>) {
  const { next, reason, error } = await searchParams;
  return <AuthScreen mode="help" next={typeof next === 'string' ? next : ''}
    timedOut={reason === 'inactivity_timeout'} googleError={error === 'google'} />;
}
