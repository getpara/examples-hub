import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  braleErrorMessage,
  bralePayoutRailOptions,
  isRampOrderSettled,
  rampOrderLeg,
  resolveOnRampTestMode,
  useBraleOfframp,
  useRampOrders,
  type BraleBankAccountView,
  type RampOrderView,
  type RampPaymentDetails,
} from '@getpara/react-native-wallet';
import type {
  BankWithdrawPaymentReference,
  BankWithdrawPhase,
  BankWithdrawRail,
  BankWithdrawTrackerStep,
  BankWithdrawTrackerStepState,
} from '@/lib/bankWithdraw';
import { PARA_ENVIRONMENT } from '@/para/config';
import {
  BRALE_OFFRAMP_AUTHORIZATION_TEXT_VERSION,
  braleOfframpAuthorizationText,
} from '@/para/ramps/brale-offramp/authorizationText';
import { useDirectBankForm } from '@/para/ramps/brale-offramp/useDirectBankForm';
import { usePlaidBankLink } from '@/para/ramps/brale-offramp/usePlaidBankLink';
import { useSigningRequest } from '@/para/wallets/useSigningRequest';

type BankWithdrawParams = {
  walletId: string | null;
  amountUsd: string;
  assetImplementationId: string;
  fallbackSymbol: string;
  fallbackNetwork: string;
};

type OrderLegStatus = RampOrderView['legs'][number]['status'];

type ObservedDeposit = { asset: string; chain: string };

const BANK_FALLBACK_ERROR = 'Could not add your bank account.';
const STOPPED_REVIEW_MESSAGE = 'Stopped waiting for transaction review';

const TRACKER_RAIL_LABELS: Record<BankWithdrawRail, string> = {
  fednow_credit: 'Instant · FedNow',
  same_day_ach_credit: 'Same-day ACH',
  ach_credit: 'Standard ACH',
  wire: 'Wire transfer',
};

const DEPOSIT_STATUS: Record<OrderLegStatus, string> = {
  pending: 'Waiting to send',
  submitting: 'Sending',
  processing: 'Confirming on-chain',
  completed: 'Received',
  failed: 'Failed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const PAYOUT_STATUS: Record<OrderLegStatus, string> = {
  pending: 'Waiting for your deposit',
  submitting: 'Sending to your bank',
  processing: 'On the way to your bank',
  completed: 'Paid',
  failed: 'Failed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const NETWORK_NAMES: Record<string, string> = {
  ethereum: 'Ethereum',
  base: 'Base',
  optimism: 'Optimism',
  avalanche: 'Avalanche',
  sepolia: 'Sepolia',
  base_sepolia: 'Base Sepolia',
  fuji: 'Avalanche Fuji',
  solana: 'Solana',
  solana_devnet: 'Solana Devnet',
};

const observedDeposits = new Map<string, ObservedDeposit>();

function observedDeposit(order: RampOrderView | null): ObservedDeposit | null {
  if (!order) {
    return null;
  }
  const { depositInstruction } = order;
  if (depositInstruction) {
    observedDeposits.set(order.id, {
      asset: depositInstruction.asset,
      chain: depositInstruction.chain,
    });
  }
  return observedDeposits.get(order.id) ?? null;
}

function bankName(bank: BraleBankAccountView | null): string {
  if (!bank) {
    return 'your bank';
  }
  const mask = bank.accountNumberMask ? `••${bank.accountNumberMask}` : null;
  return [bank.bankName ?? 'Bank account', mask].filter(Boolean).join(' ') || 'your bank';
}

function whiteLabelBankMessage(message: string): string {
  return message
    .replace(
      /^Brale rejected the bank account details\.?$/,
      'The bank account details were rejected.'
    )
    .replace(/^Brale rejected the (.+?)\.?$/, 'The $1 was rejected.')
    .replace(/Brale bank linking/g, 'Bank linking')
    .replace(/Brale off-ramps/g, 'Bank withdrawals')
    .replace(/Brale ACH/g, 'Bank transfer')
    .replace(/\bBrale\b/g, 'The bank transfer provider');
}

function orderPayoutRail(order: RampOrderView): BankWithdrawRail | null {
  return order.payoutRail === 'ach_debit' ? null : order.payoutRail;
}

function trackerState(status: OrderLegStatus): BankWithdrawTrackerStepState {
  if (status === 'completed') {
    return 'done';
  }
  if (status === 'submitting' || status === 'processing') {
    return 'active';
  }
  return status === 'failed' || status === 'cancelled' || status === 'refunded' ? 'failed' : 'todo';
}

function truncateHash(hash: string): string {
  return hash.length > 14 ? `${hash.slice(0, 6)}…${hash.slice(-4)}` : hash;
}

function paymentReferences(
  details: RampPaymentDetails | null | undefined
): BankWithdrawPaymentReference[] {
  if (!details) {
    return [];
  }
  const { uetr, traceNumber, imad, omad, sentAt } = details;
  return [
    ...(uetr ? [{ label: 'UETR', value: uetr }] : []),
    ...(traceNumber ? [{ label: 'Trace #', value: traceNumber }] : []),
    ...(imad ? [{ label: 'IMAD', value: imad }] : []),
    ...(omad ? [{ label: 'OMAD', value: omad }] : []),
    ...(sentAt ? [{ label: 'Sent', value: new Date(sentAt).toLocaleString() }] : []),
  ];
}

function trackerSteps(
  order: RampOrderView,
  transactionHash: string | null
): BankWithdrawTrackerStep[] {
  const deposit = rampOrderLeg(order, 'onchain_deposit');
  const payout = rampOrderLeg(order, 'fiat_payout');
  const depositStatus = deposit?.status ?? 'pending';
  const payoutStatus = payout?.status ?? 'pending';
  const rail = orderPayoutRail(order);
  return [
    {
      label: 'Crypto deposit',
      detail: [
        transactionHash && depositStatus === 'pending' ? 'Sent' : DEPOSIT_STATUS[depositStatus],
        ...(transactionHash ? [truncateHash(transactionHash)] : []),
      ].join(' · '),
      state: trackerState(depositStatus),
      references: [],
    },
    {
      label: 'Bank payout',
      detail: [PAYOUT_STATUS[payoutStatus], ...(rail ? [TRACKER_RAIL_LABELS[rail]] : [])].join(
        ' · '
      ),
      state: trackerState(payoutStatus),
      references: paymentReferences(payout?.paymentDetails),
    },
  ];
}

function isResumableOrder(order: RampOrderView, walletId: string | null): boolean {
  return (
    order.direction === 'offramp' &&
    order.provider === 'BRALE' &&
    order.walletId === walletId &&
    order.legs.length > 0 &&
    !isRampOrderSettled(order)
  );
}

function resumeStatus(order: RampOrderView): string {
  if (rampOrderLeg(order, 'onchain_deposit')?.transactionHash) {
    return 'Crypto sent';
  }
  return order.status === 'awaiting_deposit' ? 'Waiting for your crypto' : 'Needs confirmation';
}

export function useBankWithdraw({
  walletId,
  amountUsd: requestedAmountUsd,
  assetImplementationId,
  fallbackSymbol,
  fallbackNetwork,
}: BankWithdrawParams) {
  const parsedAmount = Number(requestedAmountUsd);
  const amountUsd = parsedAmount > 0 ? parsedAmount.toFixed(2) : '';

  const [resumedOrderId, setResumedOrderId] = useState<string | null>(null);
  const offramp = useBraleOfframp({
    walletId: walletId ?? undefined,
    amountUsd: amountUsd || undefined,
    assetImplementationId: assetImplementationId || undefined,
    orderId: resumedOrderId,
  });
  const { banks, order, step } = offramp;
  const openOrders = useRampOrders({ limit: 50 });
  const directForm = useDirectBankForm();
  const signing = useSigningRequest();

  const [isEnteringDetails, setIsEnteringDetails] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const [draft, setDraft] = useState<{ bankId: string; rail: BankWithdrawRail | null } | null>(
    null
  );
  const [railBankId, setRailBankId] = useState<string | null>(null);
  const [registration, setRegistration] = useState<'plaid' | 'direct' | null>(null);
  const [dismissedError, setDismissedError] = useState<string | null>(null);
  const [isChoosingRail, setIsChoosingRail] = useState(false);
  const [isSavingRail, setIsSavingRail] = useState(false);
  const [enteredHash, setEnteredHash] = useState('');
  const [isSubmittingHash, setIsSubmittingHash] = useState(false);

  usePlaidBankLink({
    plaidLink: banks.plaidLink,
    onSuccess: (sessionId, publicToken) =>
      banks.completePlaidLink.mutate({ sessionId, publicToken }),
    onExit: (_sessionId, message) => banks.exitPlaidLink(message ?? undefined),
  });

  const orderAmountUsd = order?.amountUsd ?? amountUsd;
  const testMode = order?.testMode ?? resolveOnRampTestMode(PARA_ENVIRONMENT);
  const observed = observedDeposit(order);
  const isFallbackAsset =
    !order?.testMode &&
    (!order?.assetImplementationId || order.assetImplementationId === assetImplementationId);
  const symbol = observed?.asset ?? ((isFallbackAsset && fallbackSymbol) || 'crypto');
  const networkName = observed
    ? (NETWORK_NAMES[observed.chain] ?? observed.chain)
    : isFallbackAsset
      ? fallbackNetwork
      : '';
  const bankLabel = bankName(offramp.bankAccount);
  const authorizationText =
    order?.amountUsd && offramp.bankAccount
      ? braleOfframpAuthorizationText({
          amountUsd: order.amountUsd,
          bank: offramp.bankAccount,
          payoutRail: offramp.payoutRail,
          testMode: order.testMode,
        })
      : null;
  const authorizationEvidence = authorizationText
    ? {
        authorizationTextVersion: BRALE_OFFRAMP_AUTHORIZATION_TEXT_VERSION,
        authorizationText,
        surface: 'PARTNER_MOBILE' as const,
      }
    : null;

  const isUnsettled = order !== null && !isRampOrderSettled(order);
  const depositHash = rampOrderLeg(order, 'onchain_deposit')?.transactionHash ?? null;
  const depositFailure = depositHash ? null : offramp.depositFailure;
  const sentHash = depositHash ?? (depositFailure ? null : offramp.transactionHash);
  const isMismatch = step === 'REVIEW' && depositFailure?.code === 'deposit_mismatch';
  const isRecovery = isMismatch || (step === 'FAILURE' && isUnsettled);
  const view = isMismatch ? 'FAILURE' : step;
  const isBankStep = view === 'IDLE' || (view === 'REVIEW' && isPicking);
  const isInFlight = step === 'CREATING' || step === 'SENDING';

  const selectableBanks = banks.bankAccounts.filter(
    (bank) =>
      bank.status === 'active' && !bank.needsUpdate && bralePayoutRailOptions(bank, null).length > 0
  );
  const reconnectBanks = banks.bankAccounts.filter(
    (bank) => bank.linkMethod === 'plaid' && bank.status === 'needs_update'
  );
  const pickerAmountUsd = order?.amountUsd ?? amountUsd;
  const pickerBankId = order ? draft?.bankId : offramp.bankAccount?.id;
  const pickerBank = selectableBanks.find(({ id }) => id === pickerBankId) ?? null;
  const pickerOptions = bralePayoutRailOptions(pickerBank, pickerAmountUsd);
  const draftedRail =
    offramp.bankAccount && railBankId === offramp.bankAccount.id ? offramp.payoutRail : null;
  const pickerRail = order ? (draft?.rail ?? null) : draftedRail;

  const payoutFailure = offramp.canChangePayoutRail
    ? (rampOrderLeg(order, 'fiat_payout')?.failure ?? null)
    : null;
  const isBankUnusable =
    Boolean(offramp.bankAccount) &&
    (offramp.bankAccount?.status !== 'active' || Boolean(offramp.bankAccount?.needsUpdate));
  const isOrderRailUnusable =
    Boolean(offramp.bankAccount) &&
    Boolean(order?.payoutRail) &&
    !offramp.payoutRailOptions.some(
      (option) => option.rail === order?.payoutRail && option.isAvailable
    );
  const needsNewPayout =
    offramp.canChangePayoutRail &&
    (Boolean(payoutFailure) || isBankUnusable || isOrderRailUnusable);
  const isChangingPayout =
    offramp.canChangePayoutRail &&
    (Boolean(offramp.pendingPayoutRailChange) || isChoosingRail || needsNewPayout);
  const pendingBankId = offramp.pendingPayoutRailChange?.bankAccountId;
  const pendingBank = banks.bankAccounts.find(({ id }) => id === pendingBankId) ?? null;
  const changeOptions = isBankUnusable ? [] : offramp.payoutRailOptions;

  const isReusableOrder =
    isUnsettled &&
    order?.amountUsd === amountUsd &&
    (!assetImplementationId || order.assetImplementationId === assetImplementationId);

  const isLinkingBank =
    banks.createBankAccount.isPending ||
    banks.reconnectBankAccount.isPending ||
    banks.completePlaidLink.isPending ||
    Boolean(banks.plaidLink);
  const offrampVisibleError =
    offramp.error === dismissedError || offramp.error === STOPPED_REVIEW_MESSAGE
      ? null
      : offramp.error;

  const latestBankAction = [
    banks.createBankAccount,
    banks.reconnectBankAccount,
    banks.completePlaidLink,
  ]
    .map(({ submittedAt, error }) => ({ submittedAt, error }))
    .reduce((latest, action) => (action.submittedAt > latest.submittedAt ? action : latest));
  const rawError =
    (latestBankAction.error
      ? braleErrorMessage(latestBankAction.error, BANK_FALLBACK_ERROR)
      : null) ??
    banks.error?.message ??
    offrampVisibleError;
  const bankError = rawError ? whiteLabelBankMessage(rawError) : null;
  const failureReason = offrampVisibleError ?? depositFailure?.reason ?? null;
  const showsFedNowRetry =
    Boolean(banks.retryWithoutFedNow) &&
    (registration === 'direct'
      ? isEnteringDetails && directForm.isUnchangedSinceSubmit
      : registration === 'plaid' && !isEnteringDetails);

  const isConfirmDisabled =
    !authorizationText ||
    isSavingRail ||
    Boolean(offramp.pendingPayoutRailChange) ||
    needsNewPayout ||
    isLinkingBank ||
    signing.isSigning;
  const isSubmitHashDisabled =
    !enteredHash.trim() || !authorizationText || isInFlight || isSubmittingHash;

  const phase: BankWithdrawPhase = isBankStep
    ? banks.isLoading
      ? 'loading'
      : isEnteringDetails
        ? 'direct-form'
        : 'banks'
    : view === 'REVIEW'
      ? 'review'
      : view === 'SENDING'
        ? 'sending'
        : view === 'PROCESSING'
          ? 'processing'
          : view === 'COMPLETED'
            ? 'completed'
            : view === 'FAILURE'
              ? 'failed'
              : 'loading';

  const isSentReview =
    Boolean(sentHash) && (phase === 'review' || (isPicking && view === 'REVIEW'));
  const isNavigationBlocked =
    isInFlight || isLinkingBank || isSavingRail || isSubmittingHash || isRecovery || isSentReview;

  const clearBankErrors = () => {
    setRegistration(null);
    if (isLinkingBank) {
      return;
    }
    banks.createBankAccount.reset();
    banks.reconnectBankAccount.reset();
    banks.completePlaidLink.reset();
    banks.exitPlaidLink();
  };

  const startBankAction = () => {
    clearBankErrors();
    setDismissedError(offramp.error);
  };

  const startOrderAction = () => {
    clearBankErrors();
    setDismissedError(null);
  };

  const selectBank = (bank: BraleBankAccountView) => {
    const [fastest] = bralePayoutRailOptions(bank, pickerAmountUsd);
    const rail = fastest?.isAvailable ? fastest.rail : null;
    if (order) {
      setDraft({ bankId: bank.id, rail });
      return;
    }
    offramp.selectBankAccount(bank.id);
    if (rail) {
      offramp.selectPayoutRail(rail);
    }
    setRailBankId(rail ? bank.id : null);
  };

  const selectBankById = (bankId: string) => {
    const bank = selectableBanks.find(({ id }) => id === bankId);
    if (bank) {
      selectBank(bank);
    }
  };

  const selectRail = (rail: BankWithdrawRail) => {
    if (order) {
      setDraft((current) => current && { ...current, rail });
      return;
    }
    offramp.selectPayoutRail(rail);
    setRailBankId(offramp.bankAccount?.id ?? null);
  };

  const showLinkedBank = (bank: BraleBankAccountView | undefined) => {
    if (bank?.status !== 'active') {
      return;
    }
    selectBank(bank);
    setIsEnteringDetails(false);
    directForm.reset();
  };

  const linkWithPlaid = () => {
    if (isLinkingBank) {
      return;
    }
    startBankAction();
    setRegistration('plaid');
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    banks.createBankAccount.mutate({ linkMethod: 'plaid', enableFedNow: true, platform });
  };

  const reconnectBank = (bankAccountId: string) => {
    if (isLinkingBank) {
      return;
    }
    startBankAction();
    setRegistration('plaid');
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    banks.reconnectBankAccount.mutate({ bankAccountId, platform });
  };

  const retryWithoutFedNow = () => {
    void banks.retryWithoutFedNow?.().catch(() => undefined);
  };

  const openDirectForm = () => {
    startBankAction();
    setIsEnteringDetails(true);
  };

  const leaveDirectForm = () => {
    startBankAction();
    directForm.forgetSubmission();
    setIsEnteringDetails(false);
  };

  const submitDirectBank = () => {
    startBankAction();
    const request = directForm.takeRequest();
    if (!request) {
      return;
    }
    setRegistration('direct');
    banks.createBankAccount.mutate(request);
  };

  const createOrder = async () => {
    startOrderAction();
    await offramp.createOrder();
    await openOrders.refetch();
  };

  const confirmWithdrawal = async () => {
    if (!authorizationEvidence || isConfirmDisabled) {
      return;
    }
    startOrderAction();
    await signing.run(() => offramp.confirm(authorizationEvidence));
    await banks.refetch();
  };

  const submitDepositHash = async () => {
    if (!authorizationEvidence || isSubmitHashDisabled || isSubmittingHash) {
      return;
    }
    setIsSubmittingHash(true);
    try {
      await offramp.confirmWithTransactionHash(enteredHash.trim(), authorizationEvidence);
      await banks.refetch();
    } finally {
      setIsSubmittingHash(false);
    }
  };

  const requestRailChange: typeof offramp.requestPayoutRailChange = (change) => {
    startOrderAction();
    offramp.requestPayoutRailChange(change);
  };

  const confirmRailChange = async () => {
    startOrderAction();
    setIsSavingRail(true);
    await offramp.confirmPayoutRailChange();
    setIsSavingRail(false);
  };

  const resetViewState = () => {
    setDraft(null);
    setIsPicking(false);
    setRailBankId(null);
    setIsChoosingRail(false);
    setEnteredHash('');
  };

  const startOver = () => {
    offramp.reset();
    setResumedOrderId(null);
    resetViewState();
  };

  const resumeOrder = (orderId: string) => {
    startOrderAction();
    offramp.cancelPayoutRailChange();
    resetViewState();
    if (orderId !== order?.id) {
      setResumedOrderId(orderId);
    }
  };

  const openBankPicker = () => {
    if (!order) {
      return;
    }
    offramp.cancelPayoutRailChange();
    setDraft({ bankId: order.bankAccountId ?? '', rail: orderPayoutRail(order) });
    setIsChoosingRail(false);
    setIsPicking(true);
  };

  const reviewWithdrawal = () => {
    if (!order) {
      void createOrder();
      return;
    }
    if (!pickerBank || !pickerRail) {
      return;
    }
    const isOtherBank = pickerBank.id !== order.bankAccountId;
    if (isOtherBank || pickerRail !== orderPayoutRail(order)) {
      requestRailChange({
        payoutRail: pickerRail,
        ...(isOtherBank ? { bankAccountId: pickerBank.id } : {}),
      });
    }
    setIsPicking(false);
  };

  const handleBack = (onExit: () => void) => {
    if (isPicking && sentHash && !isInFlight && !isLinkingBank && !isSavingRail) {
      if (phase === 'direct-form') {
        leaveDirectForm();
      } else {
        setIsPicking(false);
      }
      return;
    }
    if (isNavigationBlocked) {
      return;
    }
    if (phase === 'direct-form') {
      leaveDirectForm();
      return;
    }
    if (phase === 'review' && !sentHash) {
      if (isReusableOrder) {
        openBankPicker();
      } else {
        startOver();
      }
      return;
    }
    onExit();
  };

  const showLinkedBankRef = useRef(showLinkedBank);
  showLinkedBankRef.current = showLinkedBank;

  useEffect(() => {
    showLinkedBankRef.current(banks.createBankAccount.data?.bankAccount);
  }, [banks.createBankAccount.data]);

  useEffect(() => {
    showLinkedBankRef.current(banks.completePlaidLink.data?.bankAccount);
  }, [banks.completePlaidLink.data]);

  const orderBankId = order?.bankAccountId;

  return {
    phase,
    isLoadingBanks: isBankStep && banks.isLoading,
    isNavigationBlocked,
    handleBack,
    banksStep: {
      amountUsd: pickerAmountUsd,
      symbol,
      testMode,
      isDepositSent: Boolean(sentHash),
      resumableOrders: openOrders.orders
        .filter((open) => isResumableOrder(open, walletId))
        .map((open) => ({
          orderId: open.id,
          amountUsd: open.amountUsd ?? '',
          bankLabel: bankName(
            banks.bankAccounts.find(({ id }) => id === open.bankAccountId) ?? null
          ),
          statusLabel: resumeStatus(open),
        })),
      banks: selectableBanks.map((bank) => ({
        id: bank.id,
        label: bankName(bank),
        accountType: bank.accountType ?? null,
        supportsFedNow: bralePayoutRailOptions(bank, pickerAmountUsd).some(
          ({ rail, isAvailable }) => rail === 'fednow_credit' && isAvailable
        ),
      })),
      reconnectBanks: reconnectBanks.map((bank) => ({ id: bank.id, label: bankName(bank) })),
      selectedBankId: pickerBank?.id ?? null,
      railOptions: pickerOptions,
      selectedRail: pickerRail,
      isLinking: isLinkingBank,
      showsFedNowRetry,
      bankError,
      onResume: resumeOrder,
      onSelectBank: selectBankById,
      onReconnect: reconnectBank,
      onSelectRail: selectRail,
      onReview: reviewWithdrawal,
      onRetryWithoutFedNow: retryWithoutFedNow,
      onLinkWithPlaid: linkWithPlaid,
      onEnterDetails: openDirectForm,
    },
    directForm: {
      values: directForm.values,
      errors: directForm.errors,
      isSubmitting: banks.createBankAccount.isPending,
      showsFedNowRetry,
      bankError,
      onValueChange: directForm.setValue,
      onAddressChange: directForm.setAddressValue,
      onToggleRail: directForm.toggleRail,
      onRetryWithoutFedNow: retryWithoutFedNow,
      onSubmit: submitDirectBank,
    },
    review: {
      symbol,
      networkName,
      amountUsd: orderAmountUsd,
      sendLabel: order?.depositInstruction
        ? `${order.depositInstruction.amount} ${order.depositInstruction.asset}`
        : `$${orderAmountUsd} of ${symbol}`,
      bankLabel,
      payoutRail: offramp.payoutRail,
      authorizationText,
      testMode,
      errorMessage: bankError,
      isDepositSent: Boolean(sentHash),
      isDepositReverted: depositFailure?.code === 'deposit_reverted',
      needsNewOrder: offramp.needsNewOrder,
      payoutFailureReason: payoutFailure ? whiteLabelBankMessage(payoutFailure.reason) : null,
      isChangingPayout,
      isConfirmDisabled,
      canChangePayoutRail: offramp.canChangePayoutRail,
      needsNewPayout,
      isChoosingRail: isChoosingRail || (Boolean(sentHash) && Boolean(offramp.error)),
      isSavingRail,
      isLinking: isLinkingBank,
      changeOptions: needsNewPayout
        ? changeOptions.filter(({ rail }) => rail !== offramp.payoutRail)
        : changeOptions,
      pendingRail: offramp.pendingPayoutRailChange?.payoutRail ?? null,
      pendingBankLabel: pendingBank ? bankName(pendingBank) : null,
      onConfirm: () => {
        void confirmWithdrawal();
      },
      onStartNewOrder: startOver,
      onStartRailChange: () => setIsChoosingRail(true),
      onSelectChangeRail: (payoutRail: BankWithdrawRail) => {
        setIsChoosingRail(false);
        if (payoutRail !== offramp.payoutRail) {
          requestRailChange({ payoutRail });
        }
      },
      onUseDifferentBank: openBankPicker,
      onReconnectOrderBank:
        orderBankId && reconnectBanks.some(({ id }) => id === orderBankId)
          ? () => reconnectBank(orderBankId)
          : null,
      onConfirmRailChange: () => {
        void confirmRailChange();
      },
      onCancelRailChange: offramp.cancelPayoutRailChange,
    },
    tracker: {
      amountUsd: orderAmountUsd,
      bankLabel,
      testMode,
      steps: order ? trackerSteps(order, sentHash) : [],
      transactionHash: sentHash,
      signingReview: signing.review,
    },
    failure: {
      errorMessage: failureReason ? whiteLabelBankMessage(failureReason) : null,
      isDepositUnknown: isRecovery,
      sentTransactionHash: isRecovery ? null : sentHash,
      enteredHash,
      authorizationText,
      isSubmitHashDisabled,
      isSubmittingHash,
      banksLoadError: isRecovery && !authorizationText && banks.error ? banks.error.message : null,
      onReloadBanks: () => {
        void banks.refetch();
      },
      onEnteredHashChange: setEnteredHash,
      onSubmitHash: () => {
        void submitDepositHash();
      },
      onTryAgain: isRecovery || sentHash ? null : startOver,
    },
  };
}
