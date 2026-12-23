export const WALLET_CHAINS = ['evm', 'solana', 'cosmos', 'stellar', 'sui'] as const;

export type WalletChain = (typeof WALLET_CHAINS)[number];

export type ChainInfo = {
  label: string;
  walletLabel: string;
  symbol: string;
  network: string;
  explorerTxUrl: (hash: string) => string;
  explorerAddressUrl: (address: string) => string;
};

export function isWalletChain(value: string): value is WalletChain {
  return WALLET_CHAINS.some((chain) => chain === value);
}

export const CHAINS: Record<WalletChain, ChainInfo> = {
  evm: {
    label: 'EVM',
    walletLabel: 'EVM wallet',
    symbol: 'ETH',
    network: 'Sepolia testnet',
    explorerTxUrl: (hash) => `https://sepolia.etherscan.io/tx/${hash}`,
    explorerAddressUrl: (address) => `https://sepolia.etherscan.io/address/${address}`,
  },
  solana: {
    label: 'Solana',
    walletLabel: 'Solana wallet',
    symbol: 'SOL',
    network: 'Solana devnet',
    explorerTxUrl: (hash) => `https://explorer.solana.com/tx/${hash}?cluster=devnet`,
    explorerAddressUrl: (address) =>
      `https://explorer.solana.com/address/${address}?cluster=devnet`,
  },
  cosmos: {
    label: 'Cosmos',
    walletLabel: 'Cosmos wallet',
    symbol: 'ATOM',
    network: 'Cosmos Hub testnet',
    explorerTxUrl: (hash) => `https://explorer.polypore.xyz/provider/tx/${hash}`,
    explorerAddressUrl: (address) => `https://explorer.polypore.xyz/provider/account/${address}`,
  },
  stellar: {
    label: 'Stellar',
    walletLabel: 'Stellar wallet',
    symbol: 'XLM',
    network: 'Stellar testnet',
    explorerTxUrl: (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`,
    explorerAddressUrl: (address) => `https://stellar.expert/explorer/testnet/account/${address}`,
  },
  sui: {
    label: 'Sui',
    walletLabel: 'Sui wallet',
    symbol: 'SUI',
    network: 'Sui testnet',
    explorerTxUrl: (hash) => `https://suiscan.xyz/testnet/tx/${hash}`,
    explorerAddressUrl: (address) => `https://suiscan.xyz/testnet/account/${address}`,
  },
};
