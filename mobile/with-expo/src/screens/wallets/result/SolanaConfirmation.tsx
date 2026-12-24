import { useSolanaConfirmation } from '@/para/wallets/solana/useSolanaConfirmation';
import { ResultFlow, type ResultProps } from '@/screens/wallets/result/ResultFlow';

export function SolanaConfirmation(props: ResultProps) {
  const confirmation = useSolanaConfirmation(props.result.artifact);
  return (
    <ResultFlow
      {...props}
      confirmation={{ status: confirmation.status, error: confirmation.error }}
    />
  );
}
