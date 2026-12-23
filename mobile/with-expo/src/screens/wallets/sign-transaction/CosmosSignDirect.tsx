import { useCosmosSignDirect } from '@/para/wallets/cosmos/useCosmosSignDirect';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function CosmosSignDirect(props: SignTransactionProps) {
  const signer = useCosmosSignDirect(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
