import { useEthersSignTypedData } from '@/para/wallets/evm/ethers/useEthersSignTypedData';
import {
  SignMessageFlow,
  type SignMessageProps,
} from '@/screens/wallets/sign-message/SignMessageFlow';

export function EthersSignTypedData(props: SignMessageProps) {
  const signer = useEthersSignTypedData(props.wallet);
  return <SignMessageFlow {...props} signer={signer} />;
}
