import { useEvmConfirmation } from '@/para/wallets/evm/useEvmConfirmation';
import { ResultFlow, type ResultProps } from '@/screens/wallets/result/ResultFlow';

export function EvmConfirmation(props: ResultProps) {
  const confirmation = useEvmConfirmation(props.result.artifact);
  return (
    <ResultFlow
      {...props}
      confirmation={{ status: confirmation.status, error: confirmation.error }}
    />
  );
}
