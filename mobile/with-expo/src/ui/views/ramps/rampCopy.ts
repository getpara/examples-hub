import type { RampProviderValue } from '@/ui/views/ramps/types';

const PROVIDER_LABELS: Record<string, string> = {
  RAMP: 'Ramp Network',
  STRIPE: 'Stripe',
  MOONPAY: 'MoonPay',
  CDP: 'Coinbase',
  COINBASE: 'Coinbase widget',
  MERCURYO: 'Mercuryo',
  BRALE: 'Brale ACH',
  TRANSAK: 'Transak',
  BANXA: 'Banxa',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  APPLE_PAY: 'Apple Pay',
  BANK: 'ACH',
  CARD: 'Card',
  WIDGET: 'Widgets',
};

export function rampProviderLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider;
}

export function paymentMethodSummary(methods: string[]): string {
  return methods.map((method) => PAYMENT_METHOD_LABELS[method] ?? method).join(', ');
}

export function cardSubtitle(option: RampProviderValue, reusableKycEnabled: boolean): string {
  const methods = option.paymentMethods.includes('APPLE_PAY') ? 'Card or iOS Apple Pay' : 'Card';
  return reusableKycEnabled ? `${methods} · Reusable KYC` : methods;
}

export function sellSubtitle(option: RampProviderValue): string {
  const targets = [
    option.paymentMethods.includes('BANK') ? 'bank account' : null,
    option.paymentMethods.includes('CARD') ? 'card' : null,
  ].filter((target): target is string => target !== null);
  return targets.length > 0 ? `To ${targets.join(' or ')}` : 'Hosted withdrawal';
}

export function rampTestId(...parts: string[]): string {
  return parts
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
