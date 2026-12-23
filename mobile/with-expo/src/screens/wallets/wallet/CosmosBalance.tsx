import { useCosmosBalance } from '@/para/wallets/cosmos/useCosmosBalance';
import { WalletFlow, type WalletProps } from '@/screens/wallets/wallet/WalletFlow';

export function CosmosBalance(props: WalletProps) {
  const balance = useCosmosBalance(props.wallet?.address ?? null);
  return <WalletFlow {...props} balance={balance} />;
}
