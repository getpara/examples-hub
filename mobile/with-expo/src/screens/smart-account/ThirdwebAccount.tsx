import { useThirdwebAccount } from '@/para/smart-account/useThirdwebAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function ThirdwebAccount(props: SmartAccountProps) {
  const session = useThirdwebAccount({ mode: props.mode });
  return <SmartAccountFlow {...props} provider="thirdweb" session={session} />;
}
