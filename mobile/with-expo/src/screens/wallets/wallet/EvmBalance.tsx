import { useEvmBalance } from '@/para/wallets/evm/useEvmBalance';
import { WalletFlow, type WalletProps } from '@/screens/wallets/wallet/WalletFlow';

export function EvmBalance(props: WalletProps) {
  const balance = useEvmBalance(props.wallet?.address ?? null);
  return <WalletFlow {...props} balance={balance} />;
}
