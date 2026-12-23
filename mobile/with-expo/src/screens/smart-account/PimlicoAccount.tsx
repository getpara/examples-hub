import { usePimlicoAccount } from '@/para/smart-account/usePimlicoAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function PimlicoAccount(props: SmartAccountProps) {
  const session = usePimlicoAccount({ mode: props.mode });
  return <SmartAccountFlow {...props} provider="pimlico" session={session} />;
}
