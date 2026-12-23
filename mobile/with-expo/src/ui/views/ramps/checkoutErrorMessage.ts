export type MissingSetup = 'asset' | 'wallet';

const MISSING_SETUP_MESSAGES: Record<MissingSetup, string> = {
  asset: 'The ramp catalog has no asset for this checkout.',
  wallet: 'This account has no wallet for the selected asset.',
};

export function checkoutErrorMessage(missing: MissingSetup | null, error: string | null) {
  return missing ? MISSING_SETUP_MESSAGES[missing] : error;
}
