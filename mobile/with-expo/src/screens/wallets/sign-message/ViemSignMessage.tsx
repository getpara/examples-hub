import { useViemSignMessage } from '@/para/wallets/evm/viem/useViemSignMessage';
import {
  SignMessageFlow,
  type SignMessageProps,
} from '@/screens/wallets/sign-message/SignMessageFlow';

export function ViemSignMessage(props: SignMessageProps) {
  const signer = useViemSignMessage(props.wallet);
  return <SignMessageFlow {...props} signer={signer} />;
}
