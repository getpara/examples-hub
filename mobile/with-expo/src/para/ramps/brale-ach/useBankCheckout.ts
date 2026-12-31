import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { create, open, usePlaidEmitter } from 'react-native-plaid-link-sdk';
import {
  BRALE_IDENTITY_MISMATCH_ERROR,
  openBralePlaidLink,
  resolveOnRampTestMode,
  useBraleAchCheckoutSessionWithClient,
  useClient,
  type BraleAchCheckoutStep,
  type BraleAchReviewMode,
  type PlaidLinkEvent,
} from '@getpara/react-native-wallet';
import { PARA_ENVIRONMENT } from '@/para/config';

type BankCheckoutParams = {
  walletId: string | null;
  assetImplementationId: string;
  amountUsd: string;
  linkNewBank?: boolean;
};

export type BankCheckoutPhase = 'loading' | 'review' | 'submitted' | 'failed';

export type BankReviewMode = 'first' | 'saved' | 'reconnect';

export type BankCheckout = {
  phase: BankCheckoutPhase;
  isLinking: boolean;
  isSubmitting: boolean;
  isNavigationBlocked: boolean;
  reviewMode: BankReviewMode;
  error: string | null;
  authorizationText: string | null;
  debitBankLabel: string | null;
  savedBankLabel: string | null;
  legalName: string;
  legalNameError: string | null;
  email: string;
  emailError: string | null;
  phone: string;
  phoneError: string | null;
  isIdentityMismatch: boolean;
  plaidLinkMode: 'create' | 'update' | null;
  balanceCheck: 'sufficient' | 'insufficient' | 'unknown' | null;
  testMode: boolean;
  setLegalName: (legalName: string) => void;
  setEmail: (email: string) => void;
  setPhone: (phone: string) => void;
  confirm: () => void;
  retry: () => void;
};

const PHASES: Record<BraleAchCheckoutStep, BankCheckoutPhase> = {
  IDLE: 'loading',
  STARTING: 'loading',
  REVIEW: 'review',
  LINKING: 'review',
  SUBMITTING: 'review',
  SUBMITTED: 'submitted',
  FAILURE: 'failed',
};

const REVIEW_MODES: Record<BraleAchReviewMode, BankReviewMode> = {
  FIRST_PURCHASE: 'first',
  SAVED_BANK: 'saved',
  RECONNECT_BANK: 'reconnect',
};

export function useBankCheckout({
  walletId,
  assetImplementationId,
  amountUsd,
  linkNewBank,
}: BankCheckoutParams): BankCheckout {
  const para = useClient();
  const checkout = useBraleAchCheckoutSessionWithClient(
    {
      walletId: walletId ?? undefined,
      assetImplementationId,
      amountUsd,
      linkNewBank,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
    },
    para,
    undefined,
    { requireOwnershipDetails: true, surface: 'PARTNER_MOBILE' }
  );
  const { start, plaidLinkToken, plaidLinkMode, completeBankLink, exitBankLink } = checkout;

  const plaidEventRef = useRef<((event: PlaidLinkEvent) => void) | null>(null);
  usePlaidEmitter((event) => plaidEventRef.current?.(event));

  const startedRef = useRef(false);
  useEffect(() => {
    if (!walletId || startedRef.current) {
      return;
    }
    startedRef.current = true;
    void start();
  }, [walletId, start]);

  const callbacksRef = useRef({ completeBankLink, exitBankLink, plaidLinkMode });
  callbacksRef.current = { completeBankLink, exitBankLink, plaidLinkMode };

  const openedTokenRef = useRef<string | null>(null);
  const activeLinkGenerationRef = useRef(0);
  useEffect(() => {
    if (!plaidLinkToken) {
      activeLinkGenerationRef.current += 1;
      plaidEventRef.current = null;
      openedTokenRef.current = null;
      return;
    }
    if (openedTokenRef.current === plaidLinkToken) {
      return;
    }
    openedTokenRef.current = plaidLinkToken;
    const generation = activeLinkGenerationRef.current + 1;
    activeLinkGenerationRef.current = generation;
    plaidEventRef.current = openBralePlaidLink({
      plaidLinkToken,
      plaidLinkMode: callbacksRef.current.plaidLinkMode,
      plaidSdk: { create, open },
      completeBankLink: (token, bank) => {
        if (activeLinkGenerationRef.current !== generation) {
          return;
        }
        activeLinkGenerationRef.current += 1;
        return callbacksRef.current.completeBankLink(token, bank);
      },
      exitBankLink: (message, mismatch) => {
        if (activeLinkGenerationRef.current !== generation) {
          return;
        }
        activeLinkGenerationRef.current += 1;
        callbacksRef.current.exitBankLink(message, mismatch);
      },
    });
  }, [plaidLinkToken]);

  useEffect(
    () => () => {
      activeLinkGenerationRef.current += 1;
      plaidEventRef.current = null;
    },
    []
  );

  return {
    phase: PHASES[checkout.step],
    isLinking: checkout.step === 'LINKING',
    isSubmitting: checkout.step === 'SUBMITTING',
    isNavigationBlocked:
      checkout.step === 'STARTING' || checkout.step === 'LINKING' || checkout.step === 'SUBMITTING',
    reviewMode: REVIEW_MODES[checkout.reviewMode],
    error: checkout.error,
    authorizationText: checkout.authorizationText,
    debitBankLabel: checkout.debitBankLabel,
    savedBankLabel: checkout.savedBankLabel,
    legalName: checkout.legalName,
    legalNameError: checkout.legalNameError,
    email: checkout.email,
    emailError: checkout.emailError,
    phone: checkout.phone,
    phoneError: checkout.phoneError,
    isIdentityMismatch: checkout.legalNameError === BRALE_IDENTITY_MISMATCH_ERROR,
    plaidLinkMode,
    balanceCheck: checkout.balanceCheck,
    testMode: resolveOnRampTestMode(PARA_ENVIRONMENT),
    setLegalName: checkout.setLegalName,
    setEmail: checkout.setEmail,
    setPhone: checkout.setPhone,
    confirm: () => {
      checkout.confirm(checkout.authorizationText ?? undefined);
    },
    retry: () => {
      void checkout.retry();
    },
  };
}
