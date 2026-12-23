import { useSuiBalance } from '@/para/wallets/sui/useSuiBalance';
import { useSuiSend } from '@/para/wallets/sui/useSuiSend';
import { SendFlow, type SendProps } from '@/screens/wallets/send/SendFlow';

export function SuiSend(props: SendProps) {
  const sender = useSuiSend(props.wallet);
  const balance = useSuiBalance(props.wallet.address);
  return <SendFlow {...props} sender={sender} balance={balance} />;
}
