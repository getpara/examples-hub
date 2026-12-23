import { useIsFullyLoggedIn, useParaState } from '@getpara/react-native-wallet';

export type SessionRestoreStatus = 'checking' | 'signed-in' | 'signed-out';

export function useSessionRestore(): { status: SessionRestoreStatus } {
  const state = useParaState();
  const { data: isFullyLoggedIn, isPending, isPlaceholderData } = useIsFullyLoggedIn();

  if (state?.corePhase === 'authenticated' || state?.corePhase === 'guest_mode') {
    if (isPending || isPlaceholderData) {
      return { status: 'checking' };
    }
    return { status: isFullyLoggedIn ? 'signed-in' : 'signed-out' };
  }

  if (
    state?.corePhase === 'error' ||
    state?.authPhase === 'error' ||
    state?.authPhase === 'unauthenticated'
  ) {
    return { status: 'signed-out' };
  }

  return { status: 'checking' };
}
