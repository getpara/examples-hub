import type { ReactNode } from 'react';
import { useFonts } from 'expo-font';
import { fontSources } from '@/ui/fonts';

export function FontsProvider({ children }: { children: ReactNode }) {
  const [loaded, error] = useFonts(fontSources);
  if (!loaded && !error) {
    return null;
  }
  return children;
}
