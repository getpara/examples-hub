import { useViemSignTransaction } from '@/para/wallets/evm/viem/useViemSignTransaction';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function ViemSignTransaction(props: SignTransactionProps) {
  const signer = useViemSignTransaction(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
