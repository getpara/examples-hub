import { useLocalSearchParams, useRouter } from 'expo-router';
import { readResultParams } from '@/lib/result';
import { EvmConfirmation } from '@/screens/wallets/result/EvmConfirmation';
import { ResultFlow, type ResultProps } from '@/screens/wallets/result/ResultFlow';
import { SolanaConfirmation } from '@/screens/wallets/result/SolanaConfirmation';
import { SuiConfirmation } from '@/screens/wallets/result/SuiConfirmation';
import type { ConfirmationView } from '@/ui/views/wallets/ResultView';
import { NoticeView } from '@/ui/views/wallets/NoticeView';

const CONFIRMED: ConfirmationView = { status: 'confirmed', error: null };

function ConfirmationContainer(props: ResultProps) {
  switch (props.result.chain) {
    case 'evm':
      return <EvmConfirmation {...props} />;
    case 'solana':
      return <SolanaConfirmation {...props} />;
    case 'sui':
      return <SuiConfirmation {...props} />;
    case 'cosmos':
    case 'stellar':
      return <ResultFlow {...props} confirmation={CONFIRMED} />;
  }
}

export function ResultScreen() {
  const router = useRouter();
  const result = readResultParams(useLocalSearchParams());
  if (!result) {
    return (
      <NoticeView
        testID="result-screen"
        message="This result has no outcome to show."
        onBack={() => router.dismissTo('/home')}
      />
    );
  }
  if (result.outcome === 'submitted' && result.confirmed === 'false') {
    return <ConfirmationContainer key={result.artifact} result={result} />;
  }
  return <ResultFlow result={result} confirmation={CONFIRMED} />;
}
