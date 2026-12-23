import { useSuiBalance } from '@/para/wallets/sui/useSuiBalance';
import { WalletFlow, type WalletProps } from '@/screens/wallets/wallet/WalletFlow';

export function SuiBalance(props: WalletProps) {
  const balance = useSuiBalance(props.wallet?.address ?? null);
  return <WalletFlow {...props} balance={balance} />;
}
