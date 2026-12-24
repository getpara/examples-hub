import { useViemWriteContract } from '@/para/wallets/evm/viem/useViemWriteContract';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function ViemWriteContract(props: SignTransactionProps) {
  const signer = useViemWriteContract(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
