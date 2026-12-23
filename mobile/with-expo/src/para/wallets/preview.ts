import type { PreviewFact, PreviewKey, PreviewValue, TokenAmount } from '@/para/wallets/types';

export function text(value: string): PreviewValue {
  return { kind: 'text', text: value };
}

export function address(value: string): PreviewValue {
  return { kind: 'address', address: value };
}

export function amount(value: TokenAmount): PreviewValue {
  return { kind: 'amount', amount: value };
}

export function count(value: bigint, unit: string): PreviewValue {
  return { kind: 'count', count: value, unit };
}

export function fact(key: PreviewKey, value: PreviewValue): PreviewFact {
  return { key, value, fields: [] };
}
