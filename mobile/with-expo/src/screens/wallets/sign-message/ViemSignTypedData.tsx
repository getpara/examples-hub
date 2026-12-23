import { useViemSignTypedData } from '@/para/wallets/evm/viem/useViemSignTypedData';
import {
  SignMessageFlow,
  type SignMessageProps,
} from '@/screens/wallets/sign-message/SignMessageFlow';

export function ViemSignTypedData(props: SignMessageProps) {
  const signer = useViemSignTypedData(props.wallet);
  return <SignMessageFlow {...props} signer={signer} />;
}
