import { useGelatoAccount } from '@/para/smart-account/useGelatoAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function GelatoAccount(props: SmartAccountProps) {
  const session = useGelatoAccount();
  return <SmartAccountFlow {...props} provider="gelato" session={session} />;
}
