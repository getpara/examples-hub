import { OnRampProvider } from '@getpara/react-native-wallet';

export function toOnRampProvider(value: string): OnRampProvider | null {
  return Object.values(OnRampProvider).find((provider) => provider === value) ?? null;
}
