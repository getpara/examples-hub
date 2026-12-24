import { useSolanaSignTransaction } from '@/para/wallets/solana/useSolanaSignTransaction';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function SolanaSignTransaction(props: SignTransactionProps) {
  const signer = useSolanaSignTransaction(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
