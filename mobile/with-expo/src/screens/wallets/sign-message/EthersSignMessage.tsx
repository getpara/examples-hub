import { useEthersSignMessage } from '@/para/wallets/evm/ethers/useEthersSignMessage';
import {
  SignMessageFlow,
  type SignMessageProps,
} from '@/screens/wallets/sign-message/SignMessageFlow';

export function EthersSignMessage(props: SignMessageProps) {
  const signer = useEthersSignMessage(props.wallet);
  return <SignMessageFlow {...props} signer={signer} />;
}
