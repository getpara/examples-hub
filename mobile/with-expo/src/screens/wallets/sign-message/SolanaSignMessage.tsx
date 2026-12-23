import { useSolanaSignMessage } from '@/para/wallets/solana/useSolanaSignMessage';
import {
  SignMessageFlow,
  type SignMessageProps,
} from '@/screens/wallets/sign-message/SignMessageFlow';

export function SolanaSignMessage(props: SignMessageProps) {
  const signer = useSolanaSignMessage(props.wallet);
  return <SignMessageFlow {...props} signer={signer} />;
}
