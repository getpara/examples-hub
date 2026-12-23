import { usePreventRemove } from '@react-navigation/native';
import { useSignInFlow } from '@/para/auth/SignInFlowProvider';
import { useSignInRoute } from '@/screens/auth/useSignInRoute';
import { ContinueInBrowserView } from '@/ui/views/auth/ContinueInBrowserView';

export function ContinueInBrowserScreen() {
  const { phase, reopenPortal, reset } = useSignInFlow();
  useSignInRoute('/continue');
  usePreventRemove(phase.name === 'finishing', () => {});

  if (phase.name === 'finishing') {
    return (
      <ContinueInBrowserView status={phase.preparingWallets ? 'preparing-wallets' : 'finishing'} />
    );
  }

  return (
    <ContinueInBrowserView
      status={phase.name === 'cancelled' ? 'cancelled' : 'waiting'}
      onOpenPortal={reopenPortal}
      onCancel={reset}
    />
  );
}
