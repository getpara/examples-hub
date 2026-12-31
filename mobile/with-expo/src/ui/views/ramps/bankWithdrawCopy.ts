import type { BankWithdrawRail } from '@/lib/bankWithdraw';

export const PAYOUT_RAIL_COPY: Record<BankWithdrawRail, { label: string; arrival: string }> = {
  fednow_credit: { label: 'Instant · FedNow', arrival: 'In seconds' },
  same_day_ach_credit: { label: 'Same-day ACH', arrival: 'Same business day' },
  ach_credit: { label: 'Standard ACH', arrival: '1–3 business days' },
  wire: { label: 'Wire transfer', arrival: 'Same or next business day' },
};

export const PAYOUT_RAILS: BankWithdrawRail[] = [
  'fednow_credit',
  'same_day_ach_credit',
  'ach_credit',
  'wire',
];

export const FEDNOW_MAX_PAYOUT_LABEL = '$10,000';
