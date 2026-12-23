import { useAlchemyAccount } from '@/para/smart-account/useAlchemyAccount';
import { SmartAccountFlow, type SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';

export function AlchemyAccount(props: SmartAccountProps) {
  const session = useAlchemyAccount({ mode: props.mode });
  return <SmartAccountFlow {...props} provider="alchemy" session={session} />;
}
