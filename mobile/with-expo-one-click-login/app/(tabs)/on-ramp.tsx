import { View, Text, ScrollView, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useRef, useState } from 'react';
import { create, open, usePlaidEmitter } from 'react-native-plaid-link-sdk';

import { Card, Button, Input } from '@/components/ui';
import {
  OnRampPurchaseType,
  openBralePlaidLink,
  parseOnRampCallbackUrl,
  useBraleAchCheckout,
  useClient,
  useOnRampCatalog,
  useOnRampConfig,
  useOnRampOrder,
  useWallet,
  type OnRampPurchase,
  type PlaidLinkEvent,
} from '@getpara/react-native-wallet';

export default function OnRampScreen() {
  const client = useClient();
  const { data: wallet } = useWallet();
  const { data: onRampConfig } = useOnRampConfig({ walletTypes: ['EVM'] });
  const { data: catalogPages } = useOnRampCatalog('', 25);

  const [amountUsd, setAmountUsd] = useState('25');
  const [activeOrderId, setActiveOrderId] = useState<string | undefined>(undefined);
  const [callbackStatus, setCallbackStatus] = useState<string | null>(null);
  const [launching, setLaunching] = useState(false);

  const firstItem = useMemo(() => catalogPages?.pages?.[0]?.items?.[0], [catalogPages]);

  const { data: orderData, refetch: refetchOrder } = useOnRampOrder({
    purchaseId: activeOrderId,
    walletId: wallet?.id,
    enabled: Boolean(activeOrderId && wallet?.id),
  });

  const platform = Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : undefined;
  const achCheckout = useBraleAchCheckout({
    walletId: wallet?.id,
    amountUsd,
    platform,
  });

  const onPlaidEventRef = useRef<((event: PlaidLinkEvent) => void) | null>(null);
  usePlaidEmitter((event) => {
    onPlaidEventRef.current?.(event);
  });

  useEffect(() => {
    if (!achCheckout.plaidLinkToken) {
      onPlaidEventRef.current = null;
      return;
    }
    onPlaidEventRef.current = openBralePlaidLink({
      plaidLinkToken: achCheckout.plaidLinkToken,
      plaidSdk: { create, open },
      completeBankLink: achCheckout.completeBankLink,
      exitBankLink: achCheckout.exitBankLink,
    });
    return () => {
      onPlaidEventRef.current = null;
    };
  }, [achCheckout.plaidLinkToken, achCheckout.completeBankLink, achCheckout.exitBankLink]);

  const launchHostedRamp = async (type: OnRampPurchaseType) => {
    if (!client || !wallet?.id || !firstItem) {
      Alert.alert(
        'Unavailable',
        'Connect a wallet and ensure an on-ramp catalog item is available.'
      );
      return;
    }

    const provider = firstItem.providers.find((p) =>
      type === OnRampPurchaseType.BUY ? p.isBuy : p.isSell
    )?.provider;
    if (!provider) {
      Alert.alert('Unsupported', `No provider supports ${type} for ${firstItem.symbol}.`);
      return;
    }

    setLaunching(true);
    try {
      const nativeCallbackUrl = Linking.createURL('onramp');
      const { onRampPurchase, portalUrl } = await client.createHostedOnRampOrder({
        walletId: wallet.id,
        nativeCallbackUrl,
        params: {
          type,
          provider: provider as OnRampPurchase['provider'],
          walletType: firstItem.walletType,
          assetImplementationId: firstItem.assetImplementationId,
          fiatQuantity: amountUsd,
        },
      });

      setActiveOrderId(onRampPurchase.id);
      const authResult = await WebBrowser.openAuthSessionAsync(portalUrl, nativeCallbackUrl);

      if (authResult.type === 'success' && authResult.url) {
        const parsed = parseOnRampCallbackUrl(authResult.url);
        setCallbackStatus(parsed?.status ?? 'returned');
        const refreshed = await refetchOrder();
        const pendingDeposit = refreshed.data?.pendingDeposit;
        if (parsed?.status === 'deposit_required' && pendingDeposit && refreshed.data) {
          await client.sendOffRampDeposit({
            onRampPurchase: refreshed.data,
            depositRequest: {
              destinationAddress: pendingDeposit.destinationAddress,
              assetQuantity: String(pendingDeposit.assetQuantity),
              ...(pendingDeposit.asset
                ? { asset: pendingDeposit.asset as OnRampPurchase['asset'] }
                : {}),
              ...(pendingDeposit.network
                ? { network: pendingDeposit.network as OnRampPurchase['network'] }
                : {}),
              ...(pendingDeposit.chainId ? { chainId: pendingDeposit.chainId } : {}),
              ...(pendingDeposit.contractAddress !== undefined
                ? { contractAddress: pendingDeposit.contractAddress }
                : {}),
              ...(pendingDeposit.fiat ? { fiat: pendingDeposit.fiat } : {}),
              ...(pendingDeposit.fiatQuantity !== undefined
                ? { fiatQuantity: String(pendingDeposit.fiatQuantity) }
                : {}),
              ...(pendingDeposit.providerOrderId
                ? { providerOrderId: pendingDeposit.providerOrderId }
                : {}),
            },
          });
          setCallbackStatus('deposit_sent');
        }
      }
    } catch (err) {
      Alert.alert(
        'Ramp Error',
        err instanceof Error ? err.message : 'Unable to complete ramp flow'
      );
    } finally {
      setLaunching(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900">Fund &amp; Withdraw</Text>
          <Text className="mt-1 text-gray-500">Mobile on-ramp &amp; ACH checkout parity</Text>
        </View>

        <Card variant="elevated" className="mb-4 p-5">
          <Text className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Hosted Ramps
          </Text>
          <Input
            label="USD Amount"
            value={amountUsd}
            onChangeText={setAmountUsd}
            keyboardType="decimal-pad"
            placeholder="25.00"
          />
          <Text className="mt-2 text-xs text-gray-500">
            Buy enabled: {onRampConfig?.isBuyEnabled ? 'Yes' : 'No'} · Withdraw enabled:{' '}
            {onRampConfig?.isWithdrawEnabled ? 'Yes' : 'No'}
          </Text>
          <View className="mt-4 gap-3">
            <Button
              title={launching ? 'Opening...' : 'Buy with Provider'}
              loading={launching}
              onPress={() => launchHostedRamp(OnRampPurchaseType.BUY)}
            />
            <Button
              title="Withdraw (Off-Ramp)"
              variant="secondary"
              disabled={launching}
              onPress={() => launchHostedRamp(OnRampPurchaseType.SELL)}
            />
          </View>
        </Card>

        <Card variant="outline" className="mb-4 p-5">
          <Text className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Brale ACH (Headless)
          </Text>
          <Text className="mb-3 text-xs text-gray-500">Step: {achCheckout.step}</Text>
          {achCheckout.step === 'REVIEW' ? (
            <View className="gap-3">
              {achCheckout.reviewMode === 'FIRST_PURCHASE' && (
                <Input
                  label="Legal Name"
                  value={achCheckout.legalName}
                  onChangeText={achCheckout.setLegalName}
                  error={achCheckout.legalNameError ?? undefined}
                  placeholder="Jane Doe"
                />
              )}
              {achCheckout.authorizationText && (
                <Text className="text-xs text-gray-600">{achCheckout.authorizationText}</Text>
              )}
              <Button title="Confirm ACH Transfer" onPress={achCheckout.confirm} />
            </View>
          ) : (
            <Button
              title="Start Brale ACH Checkout"
              variant="secondary"
              onPress={achCheckout.start}
            />
          )}
          {achCheckout.error && (
            <Text className="mt-2 text-xs text-red-600">{achCheckout.error}</Text>
          )}
        </Card>

        {(activeOrderId || callbackStatus || orderData) && (
          <Card variant="outline" className="p-5">
            <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Latest Order
            </Text>
            <Text className="text-sm text-gray-800">
              Order ID: {activeOrderId ?? orderData?.id}
            </Text>
            {callbackStatus && (
              <Text className="mt-1 text-xs text-gray-600">Callback: {callbackStatus}</Text>
            )}
            {orderData?.status && (
              <Text className="mt-1 text-xs text-gray-600">Status: {orderData.status}</Text>
            )}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
