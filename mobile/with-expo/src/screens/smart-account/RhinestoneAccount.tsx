import { useRhinestoneAccount } from '@/para/smart-account/useRhinestoneAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function RhinestoneAccount(props: SmartAccountProps) {
  const session = useRhinestoneAccount();
  return <SmartAccountFlow {...props} provider="rhinestone" session={session} />;
}
