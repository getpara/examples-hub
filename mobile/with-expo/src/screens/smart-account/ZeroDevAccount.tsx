import { useZeroDevAccount } from '@/para/smart-account/useZeroDevAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function ZeroDevAccount(props: SmartAccountProps) {
  const session = useZeroDevAccount({ mode: props.mode });
  return <SmartAccountFlow {...props} provider="zerodev" session={session} />;
}
