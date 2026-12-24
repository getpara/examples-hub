import type { Chain } from 'viem';

function explorerBaseUrl(chain: Chain): string | null {
  return chain.blockExplorers?.default.url ?? null;
}

export function explorerAddressUrl(chain: Chain, address: string): string {
  const baseUrl = explorerBaseUrl(chain);
  return baseUrl ? `${baseUrl}/address/${address}` : '';
}

export function explorerTransactionUrl(chain: Chain, hash: string): string {
  const baseUrl = explorerBaseUrl(chain);
  return baseUrl ? `${baseUrl}/tx/${hash}` : '';
}
