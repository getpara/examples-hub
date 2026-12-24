import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChainWallet } from '@/para/wallets/useChainWallet';
import { EthersSignMessage } from '@/screens/wallets/sign-message/EthersSignMessage';
import { EthersSignTypedData } from '@/screens/wallets/sign-message/EthersSignTypedData';
import type { SignMessageProps } from '@/screens/wallets/sign-message/SignMessageFlow';
import { SolanaSignMessage } from '@/screens/wallets/sign-message/SolanaSignMessage';
import { SuiSignMessage } from '@/screens/wallets/sign-message/SuiSignMessage';
import { ViemSignMessage } from '@/screens/wallets/sign-message/ViemSignMessage';
import { ViemSignTypedData } from '@/screens/wallets/sign-message/ViemSignTypedData';
import { readChain, readLibrary, readMessageKind } from '@/screens/wallets/walletRoutes';
import { NoticeView } from '@/ui/views/wallets/NoticeView';

function UnsupportedMessage() {
  const router = useRouter();
  return (
    <NoticeView
      testID="sign-message-screen"
      message="This wallet type can't sign this kind of message."
      onBack={() => router.back()}
    />
  );
}

function SignMessageContainer(props: SignMessageProps) {
  const isMessage = props.kind === 'message';
  switch (props.chain) {
    case 'evm':
      if (props.library === 'ethers') {
        return isMessage ? <EthersSignMessage {...props} /> : <EthersSignTypedData {...props} />;
      }
      return isMessage ? <ViemSignMessage {...props} /> : <ViemSignTypedData {...props} />;
    case 'solana':
      return isMessage ? <SolanaSignMessage {...props} /> : <UnsupportedMessage />;
    case 'sui':
      return isMessage ? <SuiSignMessage {...props} /> : <UnsupportedMessage />;
    case 'cosmos':
    case 'stellar':
      return <UnsupportedMessage />;
  }
}

export function SignMessageScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const chain = readChain(params.chain);
  const library = readLibrary(params.library);
  const kind = readMessageKind(params.kind);
  const wallet = useChainWallet(chain);
  if (!chain) {
    return <UnsupportedMessage />;
  }
  if (!wallet) {
    return (
      <NoticeView
        testID="sign-message-screen"
        message="Create this wallet on Home first."
        onBack={() => router.back()}
      />
    );
  }
  return (
    <SignMessageContainer
      key={`${wallet.walletId}-${library}-${kind}`}
      chain={chain}
      library={library}
      kind={kind}
      wallet={wallet}
    />
  );
}
