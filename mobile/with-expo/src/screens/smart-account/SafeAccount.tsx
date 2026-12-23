import { useSafeAccount } from '@/para/smart-account/useSafeAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function SafeAccount(props: SmartAccountProps) {
  const session = useSafeAccount();
  return <SmartAccountFlow {...props} provider="safe" session={session} />;
}
