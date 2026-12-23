import { useSuiConfirmation } from '@/para/wallets/sui/useSuiConfirmation';
import { ResultFlow, type ResultProps } from '@/screens/wallets/result/ResultFlow';

export function SuiConfirmation(props: ResultProps) {
  const confirmation = useSuiConfirmation(props.result.artifact);
  return (
    <ResultFlow
      {...props}
      confirmation={{ status: confirmation.status, error: confirmation.error }}
    />
  );
}
