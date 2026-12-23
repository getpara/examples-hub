import { useStellarBalance } from '@/para/wallets/stellar/useStellarBalance';
import { WalletFlow, type WalletProps } from '@/screens/wallets/wallet/WalletFlow';

export function StellarBalance(props: WalletProps) {
  const balance = useStellarBalance(props.wallet?.address ?? null);
  return <WalletFlow {...props} balance={balance} />;
}
