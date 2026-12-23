import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react';
import { Platform } from 'react-native';
import type { WebView, WebViewMessageEvent, WebViewNavigation } from 'react-native-webview';
import { createURL } from 'expo-linking';
import { openAuthSessionAsync } from 'expo-web-browser';
import {
  createOnRampWebViewBridge,
  isOnRampCallbackUrl,
  parseOnRampCallbackUrl,
  useHostedOnRampCheckout,
  type HostedOnRampCheckoutStep,
  type OfframpDepositRequest,
  type OnRampPurchase,
} from '@getpara/react-native-wallet';
import { para } from '@/para/client';
import { purchaseTypeOf } from '@/para/ramps/catalog';
import { toOnRampProvider } from '@/para/ramps/providers';
import type { RampAsset, RampDirection } from '@/para/ramps/types';

const USES_WEBVIEW = Platform.OS === 'ios';

export type HostedCheckoutPhase =
  | 'creating'
  | 'open'
  | 'checking'
  | 'paused'
  | 'processing'
  | 'deposit'
  | 'sending'
  | 'finished'
  | 'deposit-sent'
  | 'cancelled'
  | 'failed';

export type HostedWebView = {
  uri: string;
  ref: RefObject<WebView | null>;
  sharedCookiesEnabled: boolean;
  onMessage: (event: WebViewMessageEvent) => void;
  onShouldStartLoadWithRequest: (request: WebViewNavigation) => boolean;
};

type HostedCheckoutParams = {
  direction: RampDirection;
  provider: string;
  asset: RampAsset | null;
  amountUsd: string;
  walletId: string | null;
  callbackPath: string;
};

export type HostedCheckout = {
  phase: HostedCheckoutPhase;
  error: string | null;
  purchaseId: string | null;
  webView: HostedWebView | null;
  deposit: OfframpDepositRequest | null;
  depositTxHash: string | null;
  canReopen: boolean;
  reopen: () => void;
  checkStatus: () => void;
  pauseFromWebView: () => void;
  cancel: () => void;
  sendDeposit: () => void;
  dismissDeposit: () => void;
  retry: () => void;
};

const STEP_TO_PHASE: Record<HostedOnRampCheckoutStep, HostedCheckoutPhase> = {
  IDLE: 'creating',
  STARTING: 'creating',
  OPEN: 'open',
  CHECKING: 'checking',
  PAUSED: 'paused',
  PROCESSING: 'processing',
  DEPOSIT_REQUIRED: 'deposit',
  SENDING_DEPOSIT: 'sending',
  FINISHED: 'finished',
  DEPOSIT_SENT: 'deposit-sent',
  CANCELLED: 'cancelled',
  FAILURE: 'failed',
};

export function useHostedCheckout({
  direction,
  provider,
  asset,
  amountUsd,
  walletId,
  callbackPath,
}: HostedCheckoutParams): HostedCheckout {
  const onRampProvider = toOnRampProvider(provider);
  const nativeCallbackUrl = useMemo(() => createURL(callbackPath), [callbackPath]);
  const webViewRef = useRef<WebView | null>(null);
  const purchaseRef = useRef<OnRampPurchase | undefined>(undefined);
  const startedRef = useRef(false);
  const reopeningRef = useRef(false);

  const orderParams = useMemo(
    () =>
      asset && onRampProvider
        ? {
            type: purchaseTypeOf(direction),
            provider: onRampProvider,
            walletType: asset.walletType,
            assetImplementationId: asset.assetImplementationId,
            fiatQuantity: amountUsd,
          }
        : undefined,
    [asset, onRampProvider, direction, amountUsd]
  );

  const checkout = useHostedOnRampCheckout({
    walletId: walletId ?? undefined,
    nativeCallbackUrl,
    params: orderParams,
  });

  const {
    start,
    completeReturn,
    checkStatus,
    reopen: reopenOrder,
    requestDeposit,
    sendDeposit,
    dismissDeposit,
    cancel,
  } = checkout;

  purchaseRef.current = checkout.purchase ?? undefined;

  const openBrowser = useCallback(
    async (url: string) => {
      try {
        const result = await openAuthSessionAsync(url, nativeCallbackUrl, {
          preferEphemeralSession: true,
        });
        if (result.type === 'success') {
          await completeReturn(parseOnRampCallbackUrl(result.url));
          return;
        }
        await completeReturn({
          closedByUser: result.type === 'cancel' || result.type === 'dismiss',
        });
      } catch (caught) {
        await completeReturn({
          error: caught instanceof Error ? caught.message : 'Could not open checkout browser.',
        });
      }
    },
    [nativeCallbackUrl, completeReturn]
  );

  const launchOrder = useCallback(async () => {
    const started = await start();
    if (!started || USES_WEBVIEW) {
      return;
    }
    await openBrowser(started.portalUrl);
  }, [start, openBrowser]);

  useEffect(() => {
    if (!walletId || !orderParams || startedRef.current) {
      return;
    }
    startedRef.current = true;
    void launchOrder();
  }, [walletId, orderParams, launchOrder]);

  const bridge = useMemo(
    () =>
      createOnRampWebViewBridge({
        para,
        getPurchase: () => purchaseRef.current,
        setPurchase: (purchase) => {
          purchaseRef.current = purchase;
        },
        injectJavaScript: (script) => webViewRef.current?.injectJavaScript(script),
        onFinished: (payload) => {
          void completeReturn({
            status: payload?.status ?? 'success',
            purchaseId: payload?.purchaseId,
          });
        },
        onDepositRequest: ({ depositRequest }) => {
          requestDeposit(depositRequest);
        },
      }),
    [completeReturn, requestDeposit]
  );

  const webView: HostedWebView | null =
    USES_WEBVIEW && checkout.portalUrl
      ? {
          uri: checkout.portalUrl,
          ref: webViewRef,
          sharedCookiesEnabled: true,
          onMessage: (event) => {
            void bridge.handleMessage(event.nativeEvent.data, event.nativeEvent.url);
          },
          onShouldStartLoadWithRequest: (request) => {
            if (!isOnRampCallbackUrl(request.url, nativeCallbackUrl)) {
              return true;
            }
            void completeReturn(parseOnRampCallbackUrl(request.url));
            return false;
          },
        }
      : null;

  const phase =
    checkout.step === 'CANCELLED'
      ? 'cancelled'
      : onRampProvider
        ? STEP_TO_PHASE[checkout.step]
        : 'failed';

  return {
    phase,
    error: onRampProvider ? checkout.error : `Unknown ramp provider "${provider}".`,
    purchaseId: checkout.purchaseId,
    webView,
    deposit: checkout.deposit,
    depositTxHash: checkout.depositTxHash,
    canReopen: checkout.canReopen,
    reopen: () => {
      if (reopeningRef.current) {
        return;
      }
      reopeningRef.current = true;
      void (async () => {
        try {
          const url = await reopenOrder();
          if (url && !USES_WEBVIEW) {
            await openBrowser(url);
          }
        } finally {
          reopeningRef.current = false;
        }
      })();
    },
    checkStatus: () => {
      void checkStatus();
    },
    pauseFromWebView: () => {
      void completeReturn({ closedByUser: true });
    },
    cancel,
    sendDeposit: () => {
      void sendDeposit();
    },
    dismissDeposit,
    retry: () => {
      void launchOrder();
    },
  };
}
