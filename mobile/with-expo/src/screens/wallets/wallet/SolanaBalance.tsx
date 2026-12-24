import { useSolanaBalance } from '@/para/wallets/solana/useSolanaBalance';
import { WalletFlow, type WalletProps } from '@/screens/wallets/wallet/WalletFlow';

export function SolanaBalance(props: WalletProps) {
  const balance = useSolanaBalance(props.wallet?.address ?? null);
  return <WalletFlow {...props} balance={balance} />;
}
