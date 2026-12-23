import { useQuery } from '@tanstack/react-query';
import { evmClient } from '@/para/wallets/evm/client';
import { evmChain } from '@/para/networks';
import { DEMO_TRANSFER_GAS } from '@/para/wallets/evm/demo';
import type { TokenAmount } from '@/para/wallets/types';

export function useEvmTransferFee(): TokenAmount | null {
  const { data } = useQuery({
    queryKey: ['evm-transfer-fee'],
    queryFn: () => evmClient.estimateFeesPerGas(),
  });
  if (!data) {
    return null;
  }
  const { decimals, symbol } = evmChain.nativeCurrency;
  return { units: data.maxFeePerGas * DEMO_TRANSFER_GAS, decimals, symbol };
}
