import { useSignInFlow, type SignInPhase } from '@/para/auth/SignInFlowProvider';
import { useSignInRoute } from '@/screens/auth/useSignInRoute';
import { SecureAccountView, type SecureAccountState } from '@/ui/views/auth/SecureAccountView';

function toViewState(phase: SignInPhase): SecureAccountState {
  switch (phase.name) {
    case 'choose-method':
      return { name: 'choose', methods: phase.methods };
    case 'passkey-pending':
      return { name: 'passkey-pending', methods: phase.methods };
    case 'passkey-login':
      return { name: 'passkey-login' };
    case 'passkey-failed':
      return {
        name: 'passkey-failed',
        ceremony: phase.ceremony,
        code: phase.code,
        message: phase.message,
        fallback: phase.methods.includes('password')
          ? 'password'
          : phase.methods.includes('pin')
            ? 'pin'
            : null,
      };
    default:
      return { name: 'choose', methods: [] };
  }
}

export function SecureAccountScreen() {
  const flow = useSignInFlow();
  useSignInRoute('/secure');

  const openPortalPage = (method: 'password' | 'pin') => {
    if (method === 'password') {
      flow.choosePassword();
    } else {
      flow.choosePin();
    }
  };

  return (
    <SecureAccountView
      state={toViewState(flow.phase)}
      onBack={flow.reset}
      onPasskey={flow.createPasskey}
      onPortalMethod={openPortalPage}
      onRetryPasskey={flow.retryPasskey}
      onBackToSignIn={flow.reset}
    />
  );
}
