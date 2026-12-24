import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  findProvider,
  isSmartAccountMode,
  isSmartAccountProviderId,
  type SmartAccountProviderId,
} from '@/para/smart-account/providers';
import type { SmartAccountMode } from '@/para/smart-account/types';
import { AlchemyAccount } from '@/screens/smart-account/AlchemyAccount';
import { BiconomyAccount } from '@/screens/smart-account/BiconomyAccount';
import { CdpAccount } from '@/screens/smart-account/CdpAccount';
import { GelatoAccount } from '@/screens/smart-account/GelatoAccount';
import { PimlicoAccount } from '@/screens/smart-account/PimlicoAccount';
import { PortoAccount } from '@/screens/smart-account/PortoAccount';
import { providerRows } from '@/screens/smart-account/providerRows';
import { RhinestoneAccount } from '@/screens/smart-account/RhinestoneAccount';
import { SafeAccount } from '@/screens/smart-account/SafeAccount';
import type { SmartAccountProps } from '@/screens/smart-account/SmartAccountFlow';
import { ThirdwebAccount } from '@/screens/smart-account/ThirdwebAccount';
import { ZeroDevAccount } from '@/screens/smart-account/ZeroDevAccount';
import { SmartAccountView } from '@/ui/views/smart-account/SmartAccountView';

type SmartAccountSearchParams = { provider?: string; mode?: string };

function readMode(raw: string | undefined): SmartAccountMode {
  return raw && isSmartAccountMode(raw) ? raw : '4337';
}

function readProvider(
  raw: string | undefined,
  mode: SmartAccountMode
): SmartAccountProviderId | null {
  if (!raw || !isSmartAccountProviderId(raw)) {
    return null;
  }
  return findProvider(raw).modes.includes(mode) ? raw : null;
}

function SmartAccountContainer({
  provider,
  ...props
}: SmartAccountProps & { provider: SmartAccountProviderId }) {
  switch (provider) {
    case 'alchemy':
      return <AlchemyAccount {...props} />;
    case 'biconomy':
      return <BiconomyAccount {...props} />;
    case 'cdp':
      return <CdpAccount {...props} />;
    case 'gelato':
      return <GelatoAccount {...props} />;
    case 'pimlico':
      return <PimlicoAccount {...props} />;
    case 'porto':
      return <PortoAccount {...props} />;
    case 'rhinestone':
      return <RhinestoneAccount {...props} />;
    case 'safe':
      return <SafeAccount {...props} />;
    case 'thirdweb':
      return <ThirdwebAccount {...props} />;
    case 'zerodev':
      return <ZeroDevAccount {...props} />;
  }
}

export function SmartAccountScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<SmartAccountSearchParams>();
  const [mode, setMode] = useState<SmartAccountMode>(() => readMode(params.mode));
  const [provider, setProvider] = useState<SmartAccountProviderId | null>(() =>
    readProvider(params.provider, readMode(params.mode))
  );
  const providers = providerRows(mode, setProvider);

  const changeMode = (next: SmartAccountMode) => {
    setMode(next);
    setProvider(null);
  };

  if (provider) {
    return (
      <SmartAccountContainer
        key={`${provider}-${mode}`}
        provider={provider}
        mode={mode}
        providers={providers}
        onModeChange={changeMode}
      />
    );
  }

  return (
    <SmartAccountView
      onBack={() => router.back()}
      accountType={mode}
      onAccountTypeChange={changeMode}
      providers={providers}
      failure={null}
      ready={null}
    />
  );
}
