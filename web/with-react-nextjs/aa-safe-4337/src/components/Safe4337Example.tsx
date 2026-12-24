"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ExampleFooter } from "@/components/layout/ExampleFooter";
import { ExampleHeader } from "@/components/layout/ExampleHeader";
import { Workbench } from "@/components/layout/Workbench";
import { AccountStrip } from "@/components/ui/AccountStrip";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Facts } from "@/components/ui/Facts";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { SignInPanel } from "@/components/ui/SignInPanel";
import { SmartAccountCell } from "@/components/ui/SmartAccountCell";
import { useAccountBalance } from "@/hooks/useAccountBalance";
import { useParaModalWallet } from "@/hooks/useParaModalWallet";
import { useSmartAccount } from "@/hooks/useSmartAccount";
import { useSponsoredTransaction } from "@/hooks/useSponsoredTransaction";
import { explorerTxUrl, SEPOLIA } from "@/lib/chain";
import { EXAMPLE } from "@/lib/example";
import { formatBalance, formatErrorMessage } from "@/lib/format";
import { getResultStatus } from "@/lib/resultStatus";
import { useCopyToClipboard } from "@/lib/useCopyToClipboard";

export function Safe4337Example() {
  const wallet = useParaModalWallet();
  const balance = useAccountBalance();
  const smartAccount = useSmartAccount({ enabled: wallet.isConnected });
  const transaction = useSponsoredTransaction(smartAccount.smartAccount);
  const addressCopy = useCopyToClipboard();
  const hashCopy = useCopyToClipboard();

  const header = (
    <ExampleHeader
      scope={EXAMPLE.scope}
      isConnected={wallet.isConnected}
      address={wallet.address}
      onConnect={wallet.openModal}
      onOpenAccount={wallet.openModal}
    />
  );

  const footer = <ExampleFooter docsHref={EXAMPLE.docsHref} sourceHref={EXAMPLE.sourceHref} />;

  if (!wallet.isConnected) {
    return (
      <AppShell header={header} footer={footer}>
        <SignInPanel
          title="Create a smart account"
          description="Connect with Para to send a gas-sponsored transaction from a Safe smart account."
          network={SEPOLIA.networkLabel}>
          <Button size="lg" fullWidth onClick={() => wallet.openModal()} data-testid="auth-connect-button">
            Connect with Para
          </Button>
        </SignInPanel>
      </AppShell>
    );
  }

  const isCreatingAccount = smartAccount.isLoading && !smartAccount.smartAccount;

  return (
    <AppShell header={header} footer={footer}>
      <AccountStrip
        address={wallet.address}
        addressLabel="Para wallet"
        onCopyAddress={() => addressCopy.copy(wallet.address)}
        addressCopyStatus={addressCopy.status}
        network={SEPOLIA.name}
        balance={formatBalance(balance.balance, SEPOLIA.currencySymbol)}
        isBalanceLoading={balance.isLoading}
        isBalanceRefreshing={balance.isRefreshing}
        onRefreshBalance={balance.refresh}>
        <SmartAccountCell
          address={smartAccount.address}
          label="Safe account"
          standard="ERC-4337"
          isLoading={smartAccount.isLoading}
          addressTestId="smart-account-address"
        />
      </AccountStrip>
      <Workbench
        aside={
          <ResultPanel
            status={getResultStatus({
              isPending: isCreatingAccount || transaction.isPending,
              errorMessage: transaction.errorMessage,
              value: transaction.transactionHash,
            })}
            emptyMessage="The transaction hash appears here after you send."
            pendingLabel={isCreatingAccount ? "Setting up smart account" : "Sending transaction"}
            pendingMessage={
              isCreatingAccount
                ? "Setting up your Safe ERC-4337 smart account."
                : "Sending gas-sponsored UserOperation."
            }
            successLabel="Confirmed"
            fields={
              transaction.transactionHash
                ? [{ label: "Transaction hash", value: transaction.transactionHash, testId: "transaction-hash-display" }]
                : []
            }
            onCopy={() => transaction.transactionHash && hashCopy.copy(transaction.transactionHash)}
            copiedMessage="Transaction hash copied"
            copyStatus={hashCopy.status}
            explorerHref={transaction.transactionHash ? explorerTxUrl(transaction.transactionHash) : undefined}
            explorerLabel={`View on ${SEPOLIA.explorerName}`}
            errorTitle="Transaction failed"
            errorMessage={formatErrorMessage(transaction.errorMessage)}
          />
        }>
        <ActionPanel
          title="Send a sponsored transaction"
          api="smartAccount.sendTransaction({ to })"
          description="Sends a zero-value transaction from a Safe smart account with Pimlico gas sponsorship."
          hint="Gas is sponsored by Pimlico."
          actions={
            <Button
              size="lg"
              isLoading={transaction.isPending}
              disabled={!smartAccount.smartAccount || smartAccount.isLoading}
              onClick={() => void transaction.send()}
              data-testid="send-sponsored-transaction-button">
              Send sponsored transaction
            </Button>
          }>
          {smartAccount.errorMessage && (
            <Alert variant="destructive" title="Safe account unavailable">
              {formatErrorMessage(smartAccount.errorMessage)}
            </Alert>
          )}
          <Facts
            rows={[
              { label: "Network", value: SEPOLIA.name },
              { label: "Target", value: transaction.targetAddress, tone: "mono" },
              { label: "Value", value: `0 ${SEPOLIA.currencySymbol}` },
              { label: "Gas", value: "Sponsored" },
            ]}
          />
        </ActionPanel>
      </Workbench>
    </AppShell>
  );
}
