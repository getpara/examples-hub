import type { Href } from 'expo-router';
import type {
  EvmLibrary,
  MessageKind,
  SignTransactionMode,
  WalletAction,
} from '@/para/wallets/types';
import { isWalletChain, type WalletChain } from '@/lib/chains';
import { firstParam, type RawParam } from '@/screens/routeParams';

export const EVM_LIBRARIES: readonly EvmLibrary[] = ['viem', 'ethers'];

export const MESSAGE_KINDS: readonly MessageKind[] = ['message', 'typed-data'];

const SIGN_TRANSACTION_MODE_CHAINS: Record<SignTransactionMode, WalletChain> = {
  evm: 'evm',
  'evm-contract': 'evm',
  solana: 'solana',
  'cosmos-direct': 'cosmos',
  'cosmos-amino': 'cosmos',
  stellar: 'stellar',
  'stellar-auth-entry': 'stellar',
  sui: 'sui',
};

export function readChain(raw: RawParam): WalletChain | null {
  const value = firstParam(raw);
  return isWalletChain(value) ? value : null;
}

export function readLibrary(raw: RawParam): EvmLibrary {
  const value = firstParam(raw);
  return EVM_LIBRARIES.find((library) => library === value) ?? 'viem';
}

export function readMessageKind(raw: RawParam): MessageKind {
  const value = firstParam(raw);
  return MESSAGE_KINDS.find((kind) => kind === value) ?? 'message';
}

function isSignTransactionMode(value: string): value is SignTransactionMode {
  return value in SIGN_TRANSACTION_MODE_CHAINS;
}

export function readTransactionMode(raw: RawParam, chain: WalletChain): SignTransactionMode | null {
  const value = firstParam(raw);
  if (!isSignTransactionMode(value) || SIGN_TRANSACTION_MODE_CHAINS[value] !== chain) {
    return null;
  }
  return value;
}

function withQuery(pathname: string, params: Record<string, string>): string {
  const query = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  return `${pathname}?${query}`;
}

export function signMessagePath(chain: WalletChain, library: EvmLibrary, kind: MessageKind) {
  return withQuery('/sign/message', { chain, library, kind });
}

export function signTransactionPath(
  chain: WalletChain,
  library: EvmLibrary,
  mode: SignTransactionMode
) {
  return withQuery('/sign/transaction', { chain, library, mode });
}

export function sendPath(chain: WalletChain, library: EvmLibrary) {
  return withQuery('/send', { chain, library });
}

export function walletPath(chain: WalletChain) {
  return `/wallets/${chain}`;
}

const SIGN_TRANSACTION_MODES: Record<WalletChain, SignTransactionMode> = {
  evm: 'evm',
  solana: 'solana',
  cosmos: 'cosmos-direct',
  stellar: 'stellar',
  sui: 'sui',
};

export function actionPath(chain: WalletChain, library: EvmLibrary, action: WalletAction): string {
  switch (action) {
    case 'sign-message':
      return signMessagePath(chain, library, 'message');
    case 'sign-typed-data':
      return signMessagePath(chain, library, 'typed-data');
    case 'sign-transaction':
      return signTransactionPath(chain, library, SIGN_TRANSACTION_MODES[chain]);
    case 'call-contract':
      return signTransactionPath(chain, library, 'evm-contract');
    case 'sign-amino':
      return signTransactionPath(chain, library, 'cosmos-amino');
    case 'sign-auth-entry':
      return signTransactionPath(chain, library, 'stellar-auth-entry');
    case 'send':
      return sendPath(chain, library);
  }
}

export function toHref(path: string): Href {
  return path as Href;
}
