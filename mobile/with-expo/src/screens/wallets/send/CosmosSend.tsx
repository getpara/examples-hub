import { useCosmosBalance } from '@/para/wallets/cosmos/useCosmosBalance';
import { useCosmosSend } from '@/para/wallets/cosmos/useCosmosSend';
import { SendFlow, type SendProps } from '@/screens/wallets/send/SendFlow';

export function CosmosSend(props: SendProps) {
  const sender = useCosmosSend(props.wallet);
  const balance = useCosmosBalance(props.wallet.address);
  return <SendFlow {...props} sender={sender} balance={balance} />;
}
