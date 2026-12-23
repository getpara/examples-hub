import { useRouter } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { shortAddress } from '@/lib/format';
import type { ResultParams } from '@/lib/result';
import { toHref, walletPath } from '@/screens/wallets/walletRoutes';
import { ResultView, type ConfirmationView } from '@/ui/views/wallets/ResultView';

export type ResultProps = {
  result: ResultParams;
};

type ResultFlowProps = ResultProps & {
  confirmation: ConfirmationView;
};

export function ResultFlow({ result, confirmation }: ResultFlowProps) {
  const router = useRouter();
  const backToWallet = () => router.dismissTo(toHref(walletPath(result.chain)));

  return (
    <ResultView
      outcome={result.outcome}
      artifactKind={result.artifactKind}
      artifact={result.artifact}
      shortArtifact={shortAddress(result.artifact)}
      wallet={shortAddress(result.wallet)}
      network={result.network}
      confirmation={confirmation}
      errorMessage={result.errorMessage}
      hasExplorer={result.explorerUrl !== ''}
      canRetry={result.retryPath !== ''}
      onClose={backToWallet}
      onDone={() => router.dismissTo('/home')}
      onOpenExplorer={() => void openBrowserAsync(result.explorerUrl)}
      onBackToWallet={backToWallet}
      onTryAgain={() => router.replace(toHref(result.retryPath))}
    />
  );
}
