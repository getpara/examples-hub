import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { create, open, usePlaidEmitter } from 'react-native-plaid-link-sdk';
import {
  BRALE_IDENTITY_MISMATCH_ERROR,
  openBralePlaidLink,
  useBraleAchCheckout,
  type BraleAchCheckoutStep,
  type BraleAchReviewMode,
  type PlaidLinkEvent,
} from '@getpara/react-native-wallet';

type BankCheckoutParams = {
  walletId: string | null;
  assetImplementationId: string;
  amountUsd: string;
};

export type BankCheckoutPhase = 'loading' | 'review' | 'submitted' | 'failed';

export type BankReviewMode = 'first' | 'saved' | 'reconnect';

export type BankCheckout = {
  phase: BankCheckoutPhase;
  isLinking: boolean;
  isSubmitting: boolean;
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
  setLegalName: (legalName: string) => void;
  setEmail: (email: string) => void;
  setPhone: (phone: string) => void;
  confirm: () => void;
  retry: () => void;
  linkDifferentBank: () => void;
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
}: BankCheckoutParams): BankCheckout {
  const [linkNewBank, setLinkNewBank] = useState(false);
  const checkout = useBraleAchCheckout({
    walletId: walletId ?? undefined,
    assetImplementationId,
    amountUsd,
    linkNewBank,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
  });
  const { start, plaidLinkToken, completeBankLink, exitBankLink } = checkout;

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

  const relinkStartedRef = useRef(false);
  useEffect(() => {
    if (!linkNewBank || relinkStartedRef.current) {
      return;
    }
    relinkStartedRef.current = true;
    void start();
  }, [linkNewBank, start]);

  useEffect(() => {
    if (!plaidLinkToken) {
      plaidEventRef.current = null;
      return;
    }
    plaidEventRef.current = openBralePlaidLink({
      plaidLinkToken,
      plaidSdk: { create, open },
      completeBankLink,
      exitBankLink,
    });
    return () => {
      plaidEventRef.current = null;
    };
  }, [plaidLinkToken, completeBankLink, exitBankLink]);

  return {
    phase: PHASES[checkout.step],
    isLinking: checkout.step === 'LINKING',
    isSubmitting: checkout.step === 'SUBMITTING',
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
    setLegalName: checkout.setLegalName,
    setEmail: checkout.setEmail,
    setPhone: checkout.setPhone,
    confirm: checkout.confirm,
    retry: () => {
      void checkout.retry();
    },
    linkDifferentBank: () => setLinkNewBank(true),
  };
}
