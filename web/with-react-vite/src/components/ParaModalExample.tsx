import { AppShell } from "@/components/layout/AppShell";
import { ExampleFooter } from "@/components/layout/ExampleFooter";
import { ExampleHeader } from "@/components/layout/ExampleHeader";
import { Workbench } from "@/components/layout/Workbench";
import { AccountStrip } from "@/components/ui/AccountStrip";
import { AccountStripSkeleton } from "@/components/ui/AccountStripSkeleton";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { Button } from "@/components/ui/Button";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { SignInPanel } from "@/components/ui/SignInPanel";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { useAccountBalance } from "@/hooks/useAccountBalance";
import { useParaModalWallet } from "@/hooks/useParaModalWallet";
import { useSignHelloWorld } from "@/hooks/useSignHelloWorld";
import { SEPOLIA } from "@/lib/chain";
import { EXAMPLE } from "@/lib/example";
import { formatBalance, formatErrorMessage } from "@/lib/format";
import { getResultStatus } from "@/lib/resultStatus";
import { useCopyToClipboard } from "@/lib/useCopyToClipboard";

export function ParaModalExample() {
  const wallet = useParaModalWallet();
  const signing = useSignHelloWorld();
  const balance = useAccountBalance();
  const addressCopy = useCopyToClipboard();
  const signatureCopy = useCopyToClipboard();

  const header = (
    <ExampleHeader
      scope={EXAMPLE.scope}
      isConnected={wallet.isConnected}
      isConnecting={wallet.isRestoring}
      address={wallet.address}
      onConnect={wallet.openModal}
      onOpenAccount={wallet.openModal}
    />
  );

  const footer = <ExampleFooter docsHref={EXAMPLE.docsHref} sourceHref={EXAMPLE.sourceHref} />;

  if (!wallet.isConnected && !wallet.isRestoring) {
    return (
      <AppShell header={header} footer={footer}>
        <SignInPanel
          description="Connect your wallet to sign messages in Acme."
          network={SEPOLIA.networkLabel}>
          <Button size="lg" fullWidth onClick={() => wallet.openModal()} data-testid="auth-connect-button">
            Connect with Para
          </Button>
        </SignInPanel>
      </AppShell>
    );
  }

  return (
    <AppShell header={header} footer={footer}>
      {wallet.isRestoring ? (
        <AccountStripSkeleton network={SEPOLIA.name} />
      ) : (
        <AccountStrip
          address={wallet.address}
          onCopyAddress={() => addressCopy.copy(wallet.address)}
          addressCopyStatus={addressCopy.status}
          network={SEPOLIA.name}
          balance={formatBalance(balance.balance, SEPOLIA.currencySymbol)}
          isBalanceLoading={balance.isLoading}
          isBalanceRefreshing={balance.isRefreshing}
          onRefreshBalance={balance.refresh}
        />
      )}
      <Workbench
        aside={
          <ResultPanel
            status={
              wallet.isRestoring
                ? "pending"
                : getResultStatus({
                    isPending: signing.isPending,
                    errorMessage: signing.errorMessage,
                    value: signing.signature,
                  })
            }
            emptyMessage="The signature appears here after you sign."
            pendingMessage={
              wallet.isRestoring
                ? "Restoring your saved Para session."
                : "Approve the request in the Para window."
            }
            successLabel="Signed"
            fields={
              signing.signature
                ? [{ label: "Signature", value: signing.signature, testId: "sign-signature-display" }]
                : []
            }
            onCopy={() => signing.signature && signatureCopy.copy(signing.signature)}
            copiedMessage="Signature copied"
            copyStatus={signatureCopy.status}
            errorTitle="Signing failed"
            errorMessage={formatErrorMessage(signing.errorMessage)}
          />
        }>
        <ActionPanel
          title="Sign a message"
          api="useSignMessage().signMessage({ walletId, messageBase64 })"
          description="Signing proves you control this account. It does not send a transaction or cost gas."
          actions={
            <Button
              size="lg"
              disabled={wallet.isRestoring}
              isLoading={signing.isPending}
              onClick={() => signing.sign()}
              data-testid="sign-submit-button">
              {`Sign ${signing.message}`}
            </Button>
          }>
          <TextAreaField label="Message" value={signing.message} readOnly hint="The app signs this exact text." />
        </ActionPanel>
      </Workbench>
    </AppShell>
  );
}
