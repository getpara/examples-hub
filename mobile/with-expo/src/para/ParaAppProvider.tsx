import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ParaProvider } from '@getpara/react-native-wallet';
import { para } from '@/para/client';

const queryClient = new QueryClient();

export function ParaAppProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ParaProvider paraClientConfig={para} config={{ appName: 'Para Expo Example' }}>
        {children}
      </ParaProvider>
    </QueryClientProvider>
  );
}
