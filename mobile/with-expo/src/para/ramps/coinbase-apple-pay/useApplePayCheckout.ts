import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { WebViewMessageEvent } from 'react-native-webview';
import { OnRampPurchaseStatus, parseCoinbaseApplePayEvent } from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';
import { para } from '@/para/client';

const COINBASE_MESSAGE_BRIDGE = `
  (function () {
    window.addEventListener('message', function (event) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(
          typeof event.data === 'string' ? event.data : JSON.stringify(event.data)
        );
      }
    });
  })();
  true;
`;

const SETTLE_EVENTS = ['onramp_api.polling_success', 'onramp_api.commit_success'];

const SETTLE_POLL_INTERVAL_MS = 3_000;

const MAX_SETTLE_POLL_ATTEMPTS = 20;

export type ApplePayPhase =
  | 'unavailable'
  | 'contact'
  | 'quoting'
  | 'paying'
  | 'settling'
  | 'processing'
  | 'settled'
  | 'failed';

export type ApplePayQuote = {
  purchaseAmount: string | null;
  purchaseCurrency: string | null;
  feeUsd: number | null;
  totalUsd: number | null;
};

export type ApplePayLimit = { remainingUsd: number };

export type ApplePayWebView = {
  uri: string;
  injectedJavaScriptBeforeContentLoaded: string;
  onMessage: (event: WebViewMessageEvent) => void;
};

export type ApplePayStopReason = 'apple-pay-closed' | 'purchase-cancelled';

type ApplePayCheckoutParams = {
  walletId: string | null;
  assetImplementationId: string;
  amountUsd: string;
  email: string | null;
  phone: string | null;
};

export type ApplePayCheckout = {
  phase: ApplePayPhase;
  error: string | null;
  stopReason: ApplePayStopReason | null;
  quote: ApplePayQuote | null;
  limit: ApplePayLimit | null;
  limitError: string | null;
  canRaiseLimit: boolean;
  webView: ApplePayWebView | null;
  retry: () => void;
};

function toNumber(value: string | undefined): number | null {
  const parsed = Number(value);
  return value !== undefined && Number.isFinite(parsed) ? parsed : null;
}

function originOf(url: string): string | undefined {
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

export function useApplePayCheckout({
  walletId,
  assetImplementationId,
  amountUsd,
  email,
  phone,
}: ApplePayCheckoutParams): ApplePayCheckout {
  const isSupported = Platform.OS === 'ios';

  const [phase, setPhase] = useState<ApplePayPhase>('contact');
  const [error, setError] = useState<string | null>(null);
  const [stopReason, setStopReason] = useState<ApplePayStopReason | null>(null);
  const [limit, setLimit] = useState<ApplePayLimit | null>(null);
  const [limitError, setLimitError] = useState<string | null>(null);
  const [canRaiseLimit, setCanRaiseLimit] = useState(false);
  const [quote, setQuote] = useState<ApplePayQuote | null>(null);
  const [purchaseId, setPurchaseId] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);
  const startedRef = useRef(false);
  const settlingRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current !== null) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      startedRef.current = false;
      clearSettleTimer();
    };
  }, [clearSettleTimer]);

  const fail = useCallback(
    (message: string | null, reason: ApplePayStopReason | null = null) => {
      clearSettleTimer();
      setError(message);
      setStopReason(reason);
      setPaymentUrl(null);
      setPhase('failed');
    },
    [clearSettleTimer]
  );

  const createOrder = useCallback(async () => {
    if (!walletId || !email || !phone) {
      return;
    }
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    const isStale = () => !mountedRef.current || runIdRef.current !== runId;

    clearSettleTimer();
    setPhase('quoting');
    setError(null);
    setStopReason(null);
    setPurchaseId(null);
    setPaymentUrl(null);
    settlingRef.current = false;
    try {
      setLimitError(null);
      try {
        const limits = await para.checkCoinbaseOnrampLimits({ phoneNumber: phone });
        if (isStale()) {
          return;
        }
        const remaining = toNumber(limits.limits?.[0]?.remaining);
        setLimit(remaining === null ? null : { remainingUsd: remaining });
        setCanRaiseLimit(limits.upgradeable ?? false);
      } catch (caught) {
        if (isStale()) {
          return;
        }
        setLimit(null);
        setCanRaiseLimit(false);
        setLimitError(errorMessage(caught));
      }

      if (isStale()) {
        return;
      }
      const orderParams = {
        walletId,
        assetImplementationId,
        paymentAmount: amountUsd,
        phoneNumber: phone,
        email,
      };
      const quoted = await para.createCoinbaseOnrampOrder({ ...orderParams, isQuote: true });
      if (isStale()) {
        return;
      }
      const fees = quoted.order?.fees ?? [];
      setQuote({
        purchaseAmount: quoted.order?.purchaseAmount ?? null,
        purchaseCurrency: quoted.order?.purchaseCurrency ?? null,
        feeUsd:
          fees.length > 0 ? fees.reduce((sum, fee) => sum + (toNumber(fee.amount) ?? 0), 0) : null,
        totalUsd: toNumber(quoted.order?.paymentTotal),
      });

      const created = await para.createCoinbaseOnrampOrder({ ...orderParams, isQuote: false });
      if (isStale()) {
        return;
      }
      const url = created.paymentLink?.url;
      if (!created.purchaseId || !url) {
        throw new Error('Coinbase returned no payment link for this order.');
      }
      setPurchaseId(created.purchaseId);
      setPaymentUrl(url);
      setPhase('paying');
    } catch (caught) {
      if (isStale()) {
        return;
      }
      fail(errorMessage(caught));
    }
  }, [walletId, email, phone, assetImplementationId, amountUsd, clearSettleTimer, fail]);

  useEffect(() => {
    if (!isSupported || !walletId || !email || !phone || startedRef.current) {
      return;
    }
    startedRef.current = true;
    void createOrder();
  }, [isSupported, walletId, email, phone, createOrder]);

  const settle = () => {
    if (!purchaseId || !walletId || settlingRef.current) {
      return;
    }
    const runId = runIdRef.current;
    const isStale = () => !mountedRef.current || runIdRef.current !== runId;
    settlingRef.current = true;
    setPaymentUrl(null);
    setPhase('settling');

    const pollSettlement = async (attempt: number) => {
      try {
        const { status } = await para.settleCoinbaseOnrampPurchase({ purchaseId, walletId });
        if (isStale()) {
          return;
        }
        if (status === OnRampPurchaseStatus.FINISHED) {
          setPhase('settled');
          return;
        }
        if (status === OnRampPurchaseStatus.CANCELLED) {
          fail(null, 'purchase-cancelled');
          return;
        }
        if (attempt + 1 >= MAX_SETTLE_POLL_ATTEMPTS) {
          setPhase('processing');
          return;
        }
        settleTimerRef.current = setTimeout(() => {
          settleTimerRef.current = null;
          void pollSettlement(attempt + 1);
        }, SETTLE_POLL_INTERVAL_MS);
      } catch (caught) {
        if (isStale()) {
          return;
        }
        fail(errorMessage(caught));
      }
    };

    void pollSettlement(0);
  };

  const onMessage = (event: WebViewMessageEvent) => {
    if (settlingRef.current) {
      return;
    }
    const parsed = parseCoinbaseApplePayEvent(event.nativeEvent.data, {
      origin: originOf(event.nativeEvent.url),
      allowedOrigins: [paymentUrl ?? undefined],
    });
    if (!parsed) {
      return;
    }
    if (SETTLE_EVENTS.includes(parsed.eventName)) {
      settle();
    } else if (parsed.eventName === 'onramp_api.cancel') {
      fail(null, 'apple-pay-closed');
    } else if (parsed.eventName.endsWith('_error')) {
      fail(parsed.data?.errorMessage ?? parsed.eventName);
    }
  };

  const hasContact = Boolean(walletId && email && phone);

  return {
    phase: !isSupported ? 'unavailable' : phase === 'contact' && hasContact ? 'quoting' : phase,
    error,
    stopReason,
    quote,
    limit,
    limitError,
    canRaiseLimit,
    webView: paymentUrl
      ? {
          uri: paymentUrl,
          injectedJavaScriptBeforeContentLoaded: COINBASE_MESSAGE_BRIDGE,
          onMessage,
        }
      : null,
    retry: () => {
      void createOrder();
    },
  };
}
