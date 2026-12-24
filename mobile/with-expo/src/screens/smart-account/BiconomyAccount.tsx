import { useBiconomyAccount } from '@/para/smart-account/useBiconomyAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function BiconomyAccount(props: SmartAccountProps) {
  const session = useBiconomyAccount({ mode: props.mode });
  return <SmartAccountFlow {...props} provider="biconomy" session={session} />;
}
