import { useSuiSignTransaction } from '@/para/wallets/sui/useSuiSignTransaction';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function SuiSignTransaction(props: SignTransactionProps) {
  const signer = useSuiSignTransaction(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
