import { useState } from 'react';
import { usePreventRemove } from '@react-navigation/native';
import { setStringAsync } from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { smartAccountErrorCode } from '@/para/smart-account/errors';
import { explorerAddressUrl, explorerTransactionUrl } from '@/para/smart-account/explorer';
import { findProvider, type SmartAccountProviderId } from '@/para/smart-account/providers';
import type { SmartAccountMode, SmartAccountSession } from '@/para/smart-account/types';
import { useSmartAccountBalance } from '@/para/smart-account/useSmartAccountBalance';
import {
  useSmartAccountSend,
  type SmartAccountSendResult,
} from '@/para/smart-account/useSmartAccountSend';
import { useSigningRequest } from '@/para/wallets/useSigningRequest';
import { formatAmount } from '@/para/wallets/amount';
import { resultHref } from '@/lib/result';
import {
  failedResult,
  revertedResult,
  submittedResult,
  type FlowContext,
} from '@/screens/resultParams';
import { smartAccountErrorMessage } from '@/ui/views/smart-account/smartAccountErrorMessage';
import type { SmartAccountProviderRow } from '@/ui/views/smart-account/types';
import { SmartAccountView } from '@/ui/views/smart-account/SmartAccountView';

export type SmartAccountProps = {
  mode: SmartAccountMode;
  providers: SmartAccountProviderRow[];
  onModeChange: (mode: SmartAccountMode) => void;
};

type SmartAccountFlowProps = SmartAccountProps & {
  provider: SmartAccountProviderId;
  session: SmartAccountSession;
};

function rowState(status: SmartAccountSession['status']): SmartAccountProviderRow['state'] {
  if (status === 'ready') {
    return 'idle';
  }
  return status === 'preparing' ? 'preparing' : 'error';
}

export function SmartAccountFlow({
  mode,
  providers,
  onModeChange,
  provider,
  session,
}: SmartAccountFlowProps) {
  const router = useRouter();
  const { balance, isLoading: isBalanceLoading } = useSmartAccountBalance(session.account);
  const { sendOne, sendBatch, batchCalls } = useSmartAccountSend(session.account);
  const [isBatchOpen, setBatchOpen] = useState(false);
  const { run, review, isSigning } = useSigningRequest(() => setBatchOpen(false));
  usePreventRemove(review !== null, () => review?.onStop());

  const info = findProvider(provider);
  const account = session.account;
  const retryPath = `/wallets/smart-account?provider=${provider}&mode=${mode}`;
  const rows = providers.map((row) =>
    row.id === provider ? { ...row, state: rowState(session.status), onPress: session.retry } : row
  );

  const submit = async (send: () => Promise<SmartAccountSendResult>) => {
    const context: FlowContext = {
      chain: 'evm',
      wallet: account?.smartAccountAddress ?? '',
      network: account?.chain.name ?? '',
      retryPath,
    };
    try {
      const sent = await run(send);
      if (!sent) {
        return;
      }
      const sentExplorerUrl = account
        ? explorerTransactionUrl(account.chain, sent.transactionHash)
        : '';
      router.replace(
        resultHref(
          sent.reverted
            ? revertedResult(context, sent.transactionHash, sentExplorerUrl)
            : submittedResult(context, sent.transactionHash, true, 'transaction', sentExplorerUrl)
        )
      );
    } catch (error) {
      const message = smartAccountErrorMessage(smartAccountErrorCode(error), 'send');
      router.replace(resultHref(failedResult(context, message, 'transaction')));
    }
  };

  const explorerUrl = account ? explorerAddressUrl(account.chain, account.smartAccountAddress) : '';

  return (
    <SmartAccountView
      onBack={() => router.back()}
      accountType={mode}
      onAccountTypeChange={onModeChange}
      providers={rows}
      failure={
        session.status === 'error' ||
        session.status === 'no-wallet' ||
        session.status === 'no-account'
          ? {
              provider,
              reason: session.status,
              message: session.errorCode
                ? smartAccountErrorMessage(session.errorCode, 'setup')
                : null,
              envNames: info.envNames,
              onRetry: session.retry,
            }
          : null
      }
      ready={
        account
          ? {
              account: {
                accountType: account.mode,
                address: account.smartAccountAddress,
                ownerAddress: account.signer.address,
                delegatedTo: account.mode === '7702' ? (account.delegationAddress ?? null) : null,
                provider,
                network: account.chain.name,
                balance: balance ? formatAmount(balance) : null,
                isBalanceLoading,
                onCopyAddress: () => {
                  setStringAsync(account.smartAccountAddress);
                },
                onOpenExplorer: explorerUrl
                  ? () => {
                      openBrowserAsync(explorerUrl);
                    }
                  : undefined,
              },
              sending: isSigning ? (isBatchOpen ? 'batch' : 'one') : null,
              review,
              onSendOne: () => submit(sendOne),
              batch: {
                calls: batchCalls.map((demo) => ({
                  kind: demo.kind,
                  to: demo.to,
                  amount: formatAmount({
                    units: demo.value,
                    decimals: account.chain.nativeCurrency.decimals,
                    symbol: account.chain.nativeCurrency.symbol,
                  }),
                })),
                visible: isBatchOpen,
                onOpen: () => setBatchOpen(true),
                onClose: () => setBatchOpen(false),
                onSend: () => submit(sendBatch),
              },
            }
          : null
      }
    />
  );
}
