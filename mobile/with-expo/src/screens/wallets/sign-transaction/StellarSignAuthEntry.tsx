import { useStellarSignAuthEntry } from '@/para/wallets/stellar/useStellarSignAuthEntry';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function StellarSignAuthEntry(props: SignTransactionProps) {
  const signer = useStellarSignAuthEntry(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
