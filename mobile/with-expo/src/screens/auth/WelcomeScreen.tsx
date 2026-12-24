import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { PARA_ENVIRONMENT_KEY } from '@/para/config';
import { useSessionRestore } from '@/para/auth/useSessionRestore';
import { useSignInFlow } from '@/para/auth/SignInFlowProvider';
import { useSignInRoute } from '@/screens/auth/useSignInRoute';
import { WelcomeView } from '@/ui/views/auth/WelcomeView';

export function WelcomeScreen() {
  const router = useRouter();
  const { status } = useSessionRestore();
  const { phase } = useSignInFlow();
  useSignInRoute('/');

  useFocusEffect(
    useCallback(() => {
      if (status === 'signed-in' && phase.name === 'idle') {
        router.replace('/home');
      }
    }, [status, phase.name, router])
  );

  return (
    <WelcomeView
      environment={PARA_ENVIRONMENT_KEY}
      isRestoring={status !== 'signed-out'}
      onGetStarted={() => router.push('/sign-in')}
    />
  );
}
