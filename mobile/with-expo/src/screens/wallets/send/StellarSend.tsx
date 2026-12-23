import { useStellarBalance } from '@/para/wallets/stellar/useStellarBalance';
import { useStellarSend } from '@/para/wallets/stellar/useStellarSend';
import { SendFlow, type SendProps } from '@/screens/wallets/send/SendFlow';

export function StellarSend(props: SendProps) {
  const sender = useStellarSend(props.wallet);
  const balance = useStellarBalance(props.wallet.address);
  return <SendFlow {...props} sender={sender} balance={balance} />;
}
