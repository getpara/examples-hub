import { useCosmosSignAmino } from '@/para/wallets/cosmos/useCosmosSignAmino';
import {
  SignTransactionFlow,
  type SignTransactionProps,
} from '@/screens/wallets/sign-transaction/SignTransactionFlow';

export function CosmosSignAmino(props: SignTransactionProps) {
  const signer = useCosmosSignAmino(props.wallet);
  return <SignTransactionFlow {...props} signer={signer} />;
}
