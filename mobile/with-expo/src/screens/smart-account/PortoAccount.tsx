import { usePortoAccount } from '@/para/smart-account/usePortoAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function PortoAccount(props: SmartAccountProps) {
  const session = usePortoAccount();
  return <SmartAccountFlow {...props} provider="porto" session={session} />;
}
