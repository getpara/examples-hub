import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ParaAppProvider } from '@/para/ParaAppProvider';
import { SignInFlowProvider } from '@/para/auth/SignInFlowProvider';
import { FontsProvider } from '@/ui/FontsProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ParaAppProvider>
        <SignInFlowProvider>
          <FontsProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }} />
          </FontsProvider>
        </SignInFlowProvider>
      </ParaAppProvider>
    </SafeAreaProvider>
  );
}
