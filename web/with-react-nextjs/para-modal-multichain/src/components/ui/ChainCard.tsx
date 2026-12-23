import { useId, type ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { OperationProgress } from "@/components/ui/OperationProgress";
import type { ChainCardStatus } from "@/lib/chainCardStatus";
import type { CopyStatus } from "@/lib/useCopyToClipboard";

interface ChainCardProps {
  status: ChainCardStatus;
  mark: ReactNode;
  chain: string;
  network: string;
  address?: string;
  message: string;
  signature?: string;
  signLabel: string;
  onSign: () => void;
  pendingTitle?: string;
  pendingMessage?: string;
  signedLabel?: string;
  copyLabel?: string;
  copiedMessage?: string;
  copyStatus?: CopyStatus;
  onCopySignature?: () => void;
  errorTitle?: string;
  errorMessage?: string;
  testId?: string;
  signTestId?: string;
  signatureTestId?: string;
}

const FACT_ROW_CLASS = "grid grid-cols-[96px_minmax(0,1fr)] items-center border-b border-border py-3 last:border-b-0";
const LABEL_CLASS = "text-caption text-muted";

export function ChainCard({
  status,
  mark,
  chain,
  network,
  address,
  message,
  signature,
  signLabel,
  onSign,
  pendingTitle = "Signing message",
  pendingMessage = "Approve the request in the Para window.",
  signedLabel = "Signed",
  copyLabel = "Copy",
  copiedMessage = "Signature copied",
  copyStatus = "idle",
  onCopySignature,
  errorTitle = "Signing failed",
  errorMessage,
  testId,
  signTestId,
  signatureTestId,
}: ChainCardProps) {
  const titleId = useId();
  const isSigned = status === "signed" && Boolean(signature);

  return (
    <section
      aria-labelledby={titleId}
      data-testid={testId}
      className="grid content-start gap-5 rounded-lg border border-border bg-background px-gutter py-5 md:p-6">
      <header className="flex items-center gap-3">
        <span className="grid size-10 flex-none place-items-center rounded-md border border-border bg-surface text-foreground">
          {mark}
        </span>
        <div className="mr-auto grid min-w-0 gap-0.5">
          <h3 id={titleId} className="text-heading tracking-snug">
            {chain}
          </h3>
          <span className={LABEL_CLASS}>{network}</span>
        </div>
        <span role="status" className="flex items-center">
          {isSigned && <Badge variant="success">{signedLabel}</Badge>}
        </span>
      </header>

      <dl className="grid rounded-md border border-border bg-surface px-4">
        {address && (
          <div className={FACT_ROW_CLASS}>
            <dt className={LABEL_CLASS}>Address</dt>
            <dd className="truncate font-mono text-code">{address}</dd>
          </div>
        )}
        <div className={FACT_ROW_CLASS}>
          <dt className={LABEL_CLASS}>Message</dt>
          <dd className="truncate font-mono text-code">{message}</dd>
        </div>
      </dl>

      {status === "signing" && (
        <OperationProgress variant="panel" size="compact" title={pendingTitle} subtitle={pendingMessage} />
      )}

      {isSigned && (
        <div className="grid gap-2">
          <span className={LABEL_CLASS}>Signature</span>
          <code
            data-testid={signatureTestId}
            className="rounded-md border border-border bg-surface p-3 font-mono text-code [overflow-wrap:anywhere]">
            {signature}
          </code>
        </div>
      )}

      {status === "failed" && (
        <Alert variant="destructive" title={errorTitle}>
          {errorMessage}
        </Alert>
      )}

      <div className="flex flex-wrap gap-2">
        <Button isLoading={status === "signing"} onClick={onSign} data-testid={signTestId}>
          {signLabel}
        </Button>
        {isSigned && onCopySignature && (
          <CopyButton
            label={copyLabel}
            copiedMessage={copiedMessage}
            status={copyStatus}
            onCopy={onCopySignature}
            size="md"
          />
        )}
      </div>
    </section>
  );
}
