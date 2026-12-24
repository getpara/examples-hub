import { useCallback, useEffect, useRef } from 'react';
import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useSignInFlow, type SignInPhase } from '@/para/auth/SignInFlowProvider';

type SignInRoute = '/' | '/sign-in' | '/continue' | '/secure';

const SECURE_PHASES: SignInPhase['name'][] = [
  'choose-method',
  'passkey-pending',
  'passkey-login',
  'passkey-failed',
];

const UNFINISHED_PHASES: Record<SignInRoute, SignInPhase['name'][]> = {
  '/': [],
  '/sign-in': [],
  '/continue': ['portal', 'cancelled'],
  '/secure': SECURE_PHASES,
};

export function useSignInRoute(route: SignInRoute) {
  const router = useRouter();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { phase, reset } = useSignInFlow();
  const phaseRef = useRef(phase.name);
  phaseRef.current = phase.name;

  useFocusEffect(
    useCallback(() => {
      if (phase.name === 'signed-in') {
        navigation.reset({ index: 0, routes: [{ name: 'home' }] });
        return;
      }
      if (SECURE_PHASES.includes(phase.name) && route !== '/secure') {
        if (route === '/continue') {
          router.dismissTo('/secure');
        } else {
          router.push('/secure');
        }
        return;
      }
      if (phase.name === 'portal' && route === '/secure') {
        router.push('/continue');
        return;
      }
      const isFlowScreen = route === '/continue' || route === '/secure';
      if (isFlowScreen && (phase.name === 'failed' || phase.name === 'idle')) {
        router.dismissTo('/sign-in');
      }
    }, [phase.name, route, router, navigation])
  );

  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        if (UNFINISHED_PHASES[route].includes(phaseRef.current)) {
          reset();
        }
      }),
    [navigation, route, reset]
  );
}
