import { useQuery } from '@tanstack/react-query';
import { serializeTransaction } from 'viem';
import { evmChain } from '@/para/networks';
import { evmClient } from '@/para/wallets/evm/client';
import { DEMO_TRANSFER_GAS, DEMO_TRANSFER_VALUE } from '@/para/wallets/evm/demo';
import { address, amount, count, fact, text } from '@/para/wallets/preview';
import type { TransactionPreview } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

const GWEI_DECIMALS = 9;

async function buildTransferRequest(from: `0x${string}`) {
  const [nonce, fees] = await Promise.all([
    evmClient.getTransactionCount({ address: from }),
    evmClient.estimateFeesPerGas(),
  ]);
  return {
    type: 'eip1559',
    chainId: evmChain.id,
    to: from,
    value: DEMO_TRANSFER_VALUE,
    gas: DEMO_TRANSFER_GAS,
    nonce,
    maxFeePerGas: fees.maxFeePerGas,
    maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
  } as const;
}

export type EvmTransferRequest = Awaited<ReturnType<typeof buildTransferRequest>>;

function previewTransfer(request: EvmTransferRequest): TransactionPreview {
  const { decimals, symbol } = evmChain.nativeCurrency;
  return {
    facts: [
      fact('to', address(request.to)),
      fact('value', amount({ units: request.value, decimals, symbol })),
      fact(
        'max-fee',
        amount({ units: request.maxFeePerGas, decimals: GWEI_DECIMALS, symbol: 'gwei' })
      ),
      fact('gas', count(request.gas, 'gas')),
      fact('nonce', text(String(request.nonce))),
    ],
    raw: { kind: 'serialized-transaction', value: serializeTransaction(request) },
  };
}

export function useEvmTransferDraft(walletAddress: string): {
  request: EvmTransferRequest | null;
  preview: TransactionPreview | null;
  error: string | null;
} {
  const { data, error } = useQuery({
    queryKey: ['evm-transfer-draft', walletAddress],
    queryFn: () => buildTransferRequest(walletAddress as `0x${string}`),
    retry: false,
  });
  return {
    request: data ?? null,
    preview: data ? previewTransfer(data) : null,
    error: error ? errorMessage(error) : null,
  };
}
