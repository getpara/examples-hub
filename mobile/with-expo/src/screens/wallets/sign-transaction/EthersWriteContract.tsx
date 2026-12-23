import { useEthersWriteContract } from '@/para/wallets/evm/ethers/useEthersWriteContract';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function EthersWriteContract(props: SignTransactionProps) {
  const signer = useEthersWriteContract(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
