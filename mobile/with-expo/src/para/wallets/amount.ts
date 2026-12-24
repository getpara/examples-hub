import { formatUnits, parseUnits } from 'viem';
import type { TokenAmount } from '@/para/wallets/types';

export function formatAmount(amount: TokenAmount): string {
  return `${formatUnits(amount.units, amount.decimals)} ${amount.symbol}`;
}

export function amountToInput(amount: TokenAmount): string {
  return formatUnits(amount.units, amount.decimals);
}

export function parseAmount(text: string, decimals: number): bigint | null {
  const trimmed = text.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const [, fraction = ''] = trimmed.split('.');
  if (fraction.length > decimals) {
    return null;
  }
  return parseUnits(trimmed, decimals);
}

export function exceedsSpendable(
  balance: TokenAmount,
  fee: TokenAmount | null,
  units: bigint
): boolean {
  return units + (fee?.units ?? 0n) > balance.units;
}

export function spendable(balance: TokenAmount, fee: TokenAmount): TokenAmount {
  const units = balance.units > fee.units ? balance.units - fee.units : 0n;
  return { ...balance, units };
}
