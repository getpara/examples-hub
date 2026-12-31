import type { BraleBankAccountView } from '@getpara/react-native-wallet';
import type { BankWithdrawRail } from '@/lib/bankWithdraw';

export const BRALE_OFFRAMP_AUTHORIZATION_TEXT_VERSION = '2026-12-25';

export const BRALE_PAYOUT_RAIL_ORDER: BankWithdrawRail[] = [
  'fednow_credit',
  'same_day_ach_credit',
  'ach_credit',
  'wire',
];

const AUTHORIZATION_RAIL_LABELS: Record<BankWithdrawRail, string> = {
  ach_credit: 'ACH',
  same_day_ach_credit: 'Same Day ACH',
  fednow_credit: 'FedNow',
  wire: 'wire transfer',
};

type AuthorizationTextParams = {
  amountUsd: string;
  bank: Pick<BraleBankAccountView, 'bankName' | 'accountNumberMask'>;
  payoutRail: BankWithdrawRail | null;
  testMode: boolean;
};

export function braleOfframpAuthorizationText({
  amountUsd,
  bank,
  payoutRail,
  testMode,
}: AuthorizationTextParams): string {
  const amount = `$${Number(amountUsd).toFixed(2)}`;
  const bankText =
    [bank.bankName, bank.accountNumberMask && `••${bank.accountNumberMask}`]
      .filter(Boolean)
      .join(' ') || 'your bank account';
  const railText = payoutRail ? AUTHORIZATION_RAIL_LABELS[payoutRail] : 'bank transfer';
  const text = `By confirming, you authorize a withdrawal of ${amount} from your wallet to ${bankText} via ${railText}.`;
  return testMode ? `Test mode: no real money moves. ${text}` : text;
}
