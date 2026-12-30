import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import type { WalletChain } from '@/lib/chains';
import { useRampOptions } from '@/para/ramps/useRampOptions';
import type { RampDirection } from '@/para/ramps/types';
import { useWalletList } from '@/para/wallets/useWalletList';
import {
  rampApplePayHref,
  rampBankHref,
  rampBankWithdrawHref,
  rampCardHref,
  rampPortalHref,
} from '@/screens/ramps/rampRoutes';
import { RampsView } from '@/ui/views/ramps/RampsView';
import type { RampHubMode } from '@/ui/views/ramps/types';

export function RampsScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<RampHubMode>('settings');
  const [direction, setDirection] = useState<RampDirection>('buy');
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const [assetId, setAssetId] = useState<string | null>(null);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [isNetworkPickerVisible, setIsNetworkPickerVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, [])
  );

  const options = useRampOptions({
    direction,
    amountUsd: amountInput === null ? null : Number(amountInput),
    assetId,
  });
  const { asset } = options;
  const chain = asset?.chain ?? null;
  const { rows: walletRows } = useWalletList();
  const wallet = chain ? (walletRows.find((row) => row.chain === chain)?.wallet ?? null) : null;
  const walletAddresses: Partial<Record<WalletChain, string>> = {};
  for (const row of walletRows) {
    if (row.wallet) {
      walletAddresses[row.chain] = row.wallet.address;
    }
  }

  const amountProblem = !(options.amountUsd > 0)
    ? { kind: 'empty' as const }
    : options.isAmountTooLow && options.minAmountUsd !== null
      ? { kind: 'too-low' as const, minUsd: options.minAmountUsd }
      : null;
  const walletProblem = !asset
    ? null
    : !chain
      ? { kind: 'no-chain' as const }
      : !wallet
        ? { kind: 'no-wallet' as const, chain }
        : null;

  const routesDisabled =
    options.status !== 'ready' ||
    !asset ||
    !wallet ||
    amountProblem !== null ||
    !options.isDirectionEnabled;

  const amountUsd = options.amountUsd.toFixed(2);
  const checkoutParams = asset
    ? { assetImplementationId: asset.assetImplementationId, amountUsd }
    : null;

  const showSettings = () => setMode('settings');

  const openBank = () => {
    if (options.bankAsset) {
      router.push(
        rampBankHref({ assetImplementationId: options.bankAsset.assetImplementationId, amountUsd })
      );
    }
  };

  const openBankWithdraw = () => {
    if (options.bankWithdrawAsset) {
      router.push(
        rampBankWithdrawHref({
          assetImplementationId: options.bankWithdrawAsset.assetImplementationId,
          amountUsd,
        })
      );
    }
  };

  const selectNetwork = (networkName: string) => {
    const onNetwork = options.assets.filter((candidate) => candidate.networkName === networkName);
    const sameSymbol = asset
      ? onNetwork.find((candidate) => candidate.symbol === asset.symbol)
      : undefined;
    const next = sameSymbol ?? onNetwork[0];
    if (next) {
      setAssetId(next.assetImplementationId);
    }
    setIsNetworkPickerVisible(false);
  };

  return (
    <RampsView
      mode={mode}
      onBack={mode === 'settings' ? () => router.back() : showSettings}
      onHardwareBack={isFocused && mode !== 'settings' ? showSettings : undefined}
      status={options.status}
      loadError={options.error}
      onReload={options.reload}
      direction={direction}
      onDirectionChange={setDirection}
      isDirectionEnabled={options.isDirectionEnabled}
      wallet={chain && wallet ? { chain, address: wallet.address } : null}
      walletAddresses={walletAddresses}
      walletProblem={walletProblem}
      amount={amountInput ?? String(options.amountUsd)}
      onAmountChange={setAmountInput}
      amountUsd={options.amountUsd}
      amountProblem={amountProblem}
      asset={asset}
      assets={options.assets}
      onSelectAsset={(id) => {
        setAssetId(id);
        setIsPickerVisible(false);
      }}
      onSelectNetwork={selectNetwork}
      isPickerVisible={isPickerVisible}
      onOpenPicker={() => setIsPickerVisible(true)}
      onClosePicker={() => setIsPickerVisible(false)}
      isNetworkPickerVisible={isNetworkPickerVisible}
      onOpenNetworkPicker={() => setIsNetworkPickerVisible(true)}
      onCloseNetworkPicker={() => setIsNetworkPickerVisible(false)}
      routesDisabled={routesDisabled}
      showApplePay={options.offersApplePay}
      showBank={options.bankAsset !== null}
      showProviders={options.offersProviders || options.bankAsset !== null}
      onApplePay={() => {
        if (checkoutParams) {
          router.push(rampApplePayHref(checkoutParams));
        }
      }}
      onBank={openBank}
      showBankWithdraw={
        options.bankWithdrawAsset !== null && (options.bankWithdrawInRange || routesDisabled)
      }
      onBankWithdraw={openBankWithdraw}
      onProviders={() => setMode('providers')}
      onWithdrawProviders={() => setMode('providers-sell')}
      reusableKycEnabled={options.reusableKycEnabled}
      cardProviders={options.cardProviders}
      hostedProviders={options.widgetProviders}
      onCardProvider={(provider) => {
        if (checkoutParams) {
          router.push(rampCardHref({ ...checkoutParams, provider }));
        }
      }}
      onHostedProvider={(provider) => {
        if (checkoutParams) {
          router.push(rampPortalHref({ ...checkoutParams, provider, direction }));
        }
      }}
    />
  );
}
