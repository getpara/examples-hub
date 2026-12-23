import { useStellarSignTransaction } from '@/para/wallets/stellar/useStellarSignTransaction';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function StellarSignTransaction(props: SignTransactionProps) {
  const signer = useStellarSignTransaction(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
