import { useState } from 'react';
import { useRouter } from 'expo-router';
import { setStringAsync } from 'expo-clipboard';
import { openBrowserAsync } from 'expo-web-browser';
import { formatAmount } from '@/para/wallets/amount';
import type { BalanceReader, EvmLibrary } from '@/para/wallets/types';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useKeyExport } from '@/para/wallets/useKeyExport';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { shortAddress } from '@/lib/format';
import { walletActions } from '@/screens/wallets/wallet/walletActions';
import { actionPath, toHref } from '@/screens/wallets/walletRoutes';
import { WalletView } from '@/ui/views/wallets/WalletView';

export type WalletProps = {
  chain: WalletChain;
  wallet: ChainWallet | null;
};

type WalletFlowProps = WalletProps & {
  balance: BalanceReader;
};

export function WalletFlow({ chain, wallet, balance }: WalletFlowProps) {
  const router = useRouter();
  const keyExport = useKeyExport();
  const [library, setLibrary] = useState<EvmLibrary>('viem');
  const [isExportOpen, setIsExportOpen] = useState(false);

  return (
    <WalletView
      chain={chain}
      address={wallet?.address ?? null}
      shortAddress={wallet ? shortAddress(wallet.address) : null}
      balance={balance.balance ? formatAmount(balance.balance) : null}
      isBalanceLoading={balance.isLoading}
      balanceError={balance.error}
      library={library}
      actions={walletActions(chain, library)}
      isExportOpen={isExportOpen}
      isExporting={keyExport.isRunning}
      exportError={keyExport.error}
      onBack={() => router.back()}
      onLibraryChange={setLibrary}
      onAction={(action) => router.push(toHref(actionPath(chain, library, action)))}
      onCopyAddress={() => {
        if (wallet) {
          void setStringAsync(wallet.address);
        }
      }}
      onOpenExplorer={() => {
        if (wallet) {
          void openBrowserAsync(CHAINS[chain].explorerAddressUrl(wallet.address));
        }
      }}
      onOpenExport={() => setIsExportOpen(true)}
      onCloseExport={() => setIsExportOpen(false)}
      onConfirmExport={async () => {
        if (wallet && (await keyExport.run(wallet.walletId))) {
          setIsExportOpen(false);
        }
      }}
    />
  );
}
