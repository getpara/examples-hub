import { useCdpAccount } from '@/para/smart-account/useCdpAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function CdpAccount(props: SmartAccountProps) {
  const session = useCdpAccount();
  return <SmartAccountFlow {...props} provider="cdp" session={session} />;
}
