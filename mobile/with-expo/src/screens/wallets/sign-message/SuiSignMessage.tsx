import { useSuiSignMessage } from '@/para/wallets/sui/useSuiSignMessage';
import {
  SignMessageFlow,
  type SignMessageProps,
} from '@/screens/wallets/sign-message/SignMessageFlow';

export function SuiSignMessage(props: SignMessageProps) {
  const signer = useSuiSignMessage(props.wallet);
  return <SignMessageFlow {...props} signer={signer} />;
}
