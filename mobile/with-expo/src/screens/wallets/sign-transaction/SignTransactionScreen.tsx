import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChainWallet } from '@/para/wallets/useChainWallet';
import { CosmosSignAmino } from '@/screens/wallets/sign-transaction/CosmosSignAmino';
import { CosmosSignDirect } from '@/screens/wallets/sign-transaction/CosmosSignDirect';
import { EthersWriteContract } from '@/screens/wallets/sign-transaction/EthersWriteContract';
import type { SignTransactionProps } from '@/screens/wallets/sign-transaction/SignTransactionFlow';
import { SolanaSignTransaction } from '@/screens/wallets/sign-transaction/SolanaSignTransaction';
import { StellarSignAuthEntry } from '@/screens/wallets/sign-transaction/StellarSignAuthEntry';
import { StellarSignTransaction } from '@/screens/wallets/sign-transaction/StellarSignTransaction';
import { SuiSignTransaction } from '@/screens/wallets/sign-transaction/SuiSignTransaction';
import { ViemSignTransaction } from '@/screens/wallets/sign-transaction/ViemSignTransaction';
import { ViemWriteContract } from '@/screens/wallets/sign-transaction/ViemWriteContract';
import { readChain, readLibrary, readTransactionMode } from '@/screens/wallets/walletRoutes';
import { NoticeView } from '@/ui/views/wallets/NoticeView';

function UnsupportedTransaction() {
  const router = useRouter();
  return (
    <NoticeView
      testID="sign-transaction-screen"
      message="This wallet type can't sign this kind of transaction."
      onBack={() => router.back()}
    />
  );
}

function SignTransactionContainer(props: SignTransactionProps) {
  const isViem = props.library === 'viem';
  switch (props.mode) {
    case 'evm':
      return isViem ? <ViemSignTransaction {...props} /> : <UnsupportedTransaction />;
    case 'evm-contract':
      return isViem ? <ViemWriteContract {...props} /> : <EthersWriteContract {...props} />;
    case 'solana':
      return <SolanaSignTransaction {...props} />;
    case 'cosmos-direct':
      return <CosmosSignDirect {...props} />;
    case 'cosmos-amino':
      return <CosmosSignAmino {...props} />;
    case 'stellar':
      return <StellarSignTransaction {...props} />;
    case 'stellar-auth-entry':
      return <StellarSignAuthEntry {...props} />;
    case 'sui':
      return <SuiSignTransaction {...props} />;
  }
}

export function SignTransactionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const chain = readChain(params.chain);
  const library = readLibrary(params.library);
  const mode = chain ? readTransactionMode(params.mode, chain) : null;
  const wallet = useChainWallet(chain);
  if (!chain || !mode) {
    return <UnsupportedTransaction />;
  }
  if (!wallet) {
    return (
      <NoticeView
        testID="sign-transaction-screen"
        message="Create this wallet on Home first."
        onBack={() => router.back()}
      />
    );
  }
  return (
    <SignTransactionContainer
      key={`${wallet.walletId}-${library}-${mode}`}
      chain={chain}
      library={library}
      mode={mode}
      wallet={wallet}
    />
  );
}
