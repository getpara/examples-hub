import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChainWallet } from '@/para/wallets/useChainWallet';
import { CosmosSend } from '@/screens/wallets/send/CosmosSend';
import { EthersSendTransaction } from '@/screens/wallets/send/EthersSendTransaction';
import type { SendProps } from '@/screens/wallets/send/SendFlow';
import { SolanaSend } from '@/screens/wallets/send/SolanaSend';
import { StellarSend } from '@/screens/wallets/send/StellarSend';
import { SuiSend } from '@/screens/wallets/send/SuiSend';
import { ViemSendTransaction } from '@/screens/wallets/send/ViemSendTransaction';
import { readChain, readLibrary } from '@/screens/wallets/walletRoutes';
import { NoticeView } from '@/ui/views/wallets/NoticeView';

function SendContainer(props: SendProps) {
  switch (props.chain) {
    case 'evm':
      return props.library === 'viem' ? (
        <ViemSendTransaction {...props} />
      ) : (
        <EthersSendTransaction {...props} />
      );
    case 'solana':
      return <SolanaSend {...props} />;
    case 'cosmos':
      return <CosmosSend {...props} />;
    case 'stellar':
      return <StellarSend {...props} />;
    case 'sui':
      return <SuiSend {...props} />;
  }
}

export function SendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const chain = readChain(params.chain);
  const library = readLibrary(params.library);
  const wallet = useChainWallet(chain);
  if (!chain) {
    return (
      <NoticeView
        testID="send-screen"
        message="This wallet type is not supported."
        onBack={() => router.back()}
      />
    );
  }
  if (!wallet) {
    return (
      <NoticeView
        testID="send-screen"
        message="Create this wallet on Home first."
        onBack={() => router.back()}
      />
    );
  }
  return (
    <SendContainer
      key={`${wallet.walletId}-${library}`}
      chain={chain}
      library={library}
      wallet={wallet}
    />
  );
}
