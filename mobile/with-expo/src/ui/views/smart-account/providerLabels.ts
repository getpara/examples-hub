export type SmartAccountProviderValue =
  | 'alchemy'
  | 'biconomy'
  | 'cdp'
  | 'gelato'
  | 'pimlico'
  | 'porto'
  | 'rhinestone'
  | 'safe'
  | 'thirdweb'
  | 'zerodev';

const PROVIDER_LABELS: Record<SmartAccountProviderValue, string> = {
  alchemy: 'Alchemy',
  biconomy: 'Biconomy',
  cdp: 'Coinbase CDP',
  gelato: 'Gelato',
  pimlico: 'Pimlico',
  porto: 'Porto',
  rhinestone: 'Rhinestone',
  safe: 'Safe',
  thirdweb: 'thirdweb',
  zerodev: 'ZeroDev',
};

export function smartAccountProviderLabel(provider: SmartAccountProviderValue): string {
  return PROVIDER_LABELS[provider];
}
