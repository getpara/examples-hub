import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChainWallet } from '@/para/wallets/useChainWallet';
import { CosmosBalance } from '@/screens/wallets/wallet/CosmosBalance';
import { EvmBalance } from '@/screens/wallets/wallet/EvmBalance';
import { SolanaBalance } from '@/screens/wallets/wallet/SolanaBalance';
import { StellarBalance } from '@/screens/wallets/wallet/StellarBalance';
import { SuiBalance } from '@/screens/wallets/wallet/SuiBalance';
import type { WalletProps } from '@/screens/wallets/wallet/WalletFlow';
import { readChain } from '@/screens/wallets/walletRoutes';
import { NoticeView } from '@/ui/views/wallets/NoticeView';

function WalletContainer(props: WalletProps) {
  switch (props.chain) {
    case 'evm':
      return <EvmBalance {...props} />;
    case 'solana':
      return <SolanaBalance {...props} />;
    case 'cosmos':
      return <CosmosBalance {...props} />;
    case 'stellar':
      return <StellarBalance {...props} />;
    case 'sui':
      return <SuiBalance {...props} />;
  }
}

export function WalletScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const chain = readChain(params.type);
  const wallet = useChainWallet(chain);
  if (!chain) {
    return (
      <NoticeView
        testID="wallet-screen"
        message="This wallet type is not supported."
        onBack={() => router.back()}
      />
    );
  }
  return <WalletContainer key={chain} chain={chain} wallet={wallet} />;
}
