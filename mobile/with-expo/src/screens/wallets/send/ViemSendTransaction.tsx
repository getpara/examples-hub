import { useEvmBalance } from '@/para/wallets/evm/useEvmBalance';
import { useViemSendTransaction } from '@/para/wallets/evm/viem/useViemSendTransaction';
import { SendFlow, type SendProps } from '@/screens/wallets/send/SendFlow';

export function ViemSendTransaction(props: SendProps) {
  const sender = useViemSendTransaction(props.wallet);
  const balance = useEvmBalance(props.wallet.address);
  return <SendFlow {...props} sender={sender} balance={balance} />;
}
