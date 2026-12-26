import { googleConfig } from '@/lib/google-oauth';
import { AuthScreen } from '@/components/auth/auth-screen';

export default async function Page({ searchParams }: PageProps<'/register'>) {
  const { next, reason, error } = await searchParams;
  return <AuthScreen mode="register" next={typeof next === 'string' ? next : ''}
    googleAvailable={!!googleConfig()} timedOut={reason === 'inactivity_timeout'} googleError={error === 'google'} />;
}
