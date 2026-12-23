import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import {
  useHeadlessOnRampCheckout,
  type HeadlessOnRampCheckoutStep,
  type HeadlessPaymentErrorOptions,
  type KycStatus,
  type OnRampProviderOrder,
  type OnRampQuote,
} from '@getpara/react-native-wallet';
import { useKycStatus } from '@/para/ramps/meld-headless/useKycStatus';
import { useShareKyc, type ShareKycProblem } from '@/para/ramps/meld-headless/useShareKyc';
import { useVerifyKyc } from '@/para/ramps/meld-headless/useVerifyKyc';
import { toOnRampProvider } from '@/para/ramps/providers';

type CardCheckoutParams = {
  walletId: string | null;
  assetImplementationId: string;
  amountUsd: string;
  provider: string;
};

export type CardCheckoutPhase =
  | 'loading'
  | 'kyc'
  | 'review'
  | 'payment'
  | 'processing'
  | 'success'
  | 'failed';

export type CardFailureStage = 'before-payment' | 'payment';

export type CardPaymentPresentation = 'modal' | 'embedded';

export type CardAgreement = { code: string; issuer: string | null; type: string; url: string };

export type CardPayment = {
  order: OnRampProviderOrder;
  environment: 'production' | 'sandbox';
  onPaymentSubmitted: () => void;
  onCancel: () => void;
  onError: (code: string, options?: HeadlessPaymentErrorOptions) => void;
};

export type CardKycFlow = {
  status: KycStatus | null;
  canRetry: boolean;
  canShare: boolean;
  isShared: boolean;
  consentText: string | null;
  needsEmail: boolean;
  isStartingVerification: boolean;
  canRefresh: boolean;
  isRefreshing: boolean;
  isSharing: boolean;
  problem: ShareKycProblem | null;
  error: string | null;
  startVerification: () => Promise<void>;
  refresh: () => Promise<void>;
  openConsentDetails: () => Promise<void>;
  share: (email?: string) => Promise<void>;
  continueToQuote: () => void;
};

export type CardCheckout = {
  phase: CardCheckoutPhase;
  paymentPresentation: CardPaymentPresentation;
  isConfirming: boolean;
  failedAt: CardFailureStage | null;
  error: string | null;
  canRetry: boolean;
  quote: OnRampQuote | null;
  agreements: CardAgreement[];
  purchaseId: string | null;
  payment: CardPayment | null;
  kyc: CardKycFlow;
  openAgreement: (url: string) => Promise<void>;
  confirm: () => void;
  cancelPayment: () => boolean;
  restart: () => void;
  retry: () => void;
};

function isHttpsUrl(raw: string): boolean {
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

const PHASES: Record<HeadlessOnRampCheckoutStep, CardCheckoutPhase> = {
  IDLE: 'loading',
  STARTING: 'loading',
  VERIFICATION_REQUIRED: 'kyc',
  REVIEW: 'review',
  SUBMITTING: 'review',
  PAYMENT: 'payment',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILURE: 'failed',
};

const PAYMENT_PRESENTATION: CardPaymentPresentation = Platform.OS === 'ios' ? 'modal' : 'embedded';

export function useCardCheckout({
  walletId,
  assetImplementationId,
  amountUsd,
  provider,
}: CardCheckoutParams): CardCheckout {
  const checkout = useHeadlessOnRampCheckout({
    walletId: walletId ?? undefined,
    assetImplementationId,
    amountUsd,
    provider: toOnRampProvider(provider) ?? undefined,
    paymentMethod: 'CARD',
  });
  const { step, start } = checkout;
  const phase = PHASES[step];

  const [hasReturnedFromKyc, setHasReturnedFromKyc] = useState(false);
  const [isManualRefreshingKyc, setIsManualRefreshingKyc] = useState(false);
  const kycStatus = useKycStatus(phase === 'kyc', hasReturnedFromKyc);
  const verifyKyc = useVerifyKyc();
  const shareKyc = useShareKyc();

  const startedRef = useRef(false);
  useEffect(() => {
    if (!walletId || startedRef.current) {
      return;
    }
    startedRef.current = true;
    void start();
  }, [walletId, start]);

  const [reachedPayment, setReachedPayment] = useState(false);
  useEffect(() => {
    if (step === 'PAYMENT' || step === 'PROCESSING') {
      setReachedPayment(true);
    } else if (
      step === 'IDLE' ||
      step === 'STARTING' ||
      step === 'VERIFICATION_REQUIRED' ||
      step === 'REVIEW'
    ) {
      setReachedPayment(false);
    }
  }, [step]);

  const restart = () => {
    setReachedPayment(false);
    void start();
  };

  const order = checkout.order;
  const payment: CardPayment | null =
    step === 'PAYMENT' && order
      ? {
          order: order.order,
          environment: checkout.environment,
          onPaymentSubmitted: checkout.onPaymentSubmitted,
          onCancel: checkout.onPaymentCancelled,
          onError: checkout.onPaymentError,
        }
      : null;

  return {
    phase,
    paymentPresentation: PAYMENT_PRESENTATION,
    isConfirming: step === 'SUBMITTING',
    failedAt: step === 'FAILURE' ? (reachedPayment ? 'payment' : 'before-payment') : null,
    error: checkout.error,
    canRetry: checkout.canRetry,
    quote: checkout.quote,
    agreements: checkout.agreements.map((agreement) => ({
      code: agreement.code,
      issuer: agreement.issuer ?? null,
      type: agreement.type,
      url: agreement.url,
    })),
    purchaseId: order?.purchaseId ?? null,
    payment,
    kyc: {
      status: kycStatus.status,
      canRetry: kycStatus.canRetry,
      canShare: kycStatus.canShareWith(provider),
      isShared: kycStatus.isSharedWith(provider),
      consentText: shareKyc.consentText(provider),
      needsEmail: shareKyc.needsEmail,
      isStartingVerification: verifyKyc.isOpening,
      canRefresh:
        hasReturnedFromKyc || kycStatus.status === 'in_progress' || kycStatus.status === 'on_hold',
      isRefreshing: isManualRefreshingKyc,
      isSharing: shareKyc.isRunning,
      problem: shareKyc.problem,
      error: shareKyc.error ?? verifyKyc.error ?? kycStatus.error,
      startVerification: async () => {
        const started = await verifyKyc.startVerification();
        if (!started) {
          return;
        }
        setHasReturnedFromKyc(true);
        void kycStatus.refetch();
      },
      refresh: async () => {
        setIsManualRefreshingKyc(true);
        try {
          await kycStatus.refetch();
        } finally {
          setIsManualRefreshingKyc(false);
        }
      },
      openConsentDetails: () => verifyKyc.openConsentDetails(provider),
      share: async (email) => {
        const outcome = await shareKyc.run(provider, shareKyc.needsEmail ? email : undefined);
        if (outcome === 'shared') {
          restart();
        }
      },
      continueToQuote: restart,
    },
    openAgreement: async (url) => {
      if (!isHttpsUrl(url)) {
        return;
      }
      await openBrowserAsync(url);
    },
    confirm: () => {
      void checkout.confirm();
    },
    cancelPayment: () => {
      if (!payment) {
        return false;
      }
      payment.onCancel();
      return true;
    },
    restart,
    retry: () => {
      setReachedPayment(false);
      void checkout.retry();
    },
  };
}
