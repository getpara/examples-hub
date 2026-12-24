import { Alert } from "@/components/ui/Alert";
import { Aside } from "@/components/ui/Aside";
import { AsideEmpty } from "@/components/ui/AsideEmpty";
import { Badge } from "@/components/ui/Badge";
import { Facts, type FactRow } from "@/components/ui/Facts";
import { OperationProgress } from "@/components/ui/OperationProgress";
import type { ResultStatus } from "@/lib/resultStatus";

interface SubmissionResultProps {
  status: ResultStatus;
  emptyMessage: string;
  pendingTitle?: string;
  pendingMessage?: string;
  successLabel?: string;
  successTitle: string;
  successMessage: string;
  errorTitle: string;
  errorMessage?: string;
  facts: FactRow[];
}

export function SubmissionResult({
  status,
  emptyMessage,
  pendingTitle = "Submitting to Canton",
  pendingMessage = "Approve the request in the Para window.",
  successLabel = "Accepted",
  successTitle,
  successMessage,
  errorTitle,
  errorMessage,
  facts,
}: SubmissionResultProps) {
  return (
    <Aside
      title="Result"
      status={status === "success" ? <Badge variant="success">{successLabel}</Badge> : undefined}>
      {status === "empty" && <AsideEmpty>{emptyMessage}</AsideEmpty>}
      {status === "pending" && (
        <OperationProgress variant="panel" size="compact" title={pendingTitle} subtitle={pendingMessage} />
      )}
      {status === "success" && (
        <Alert variant="success" title={successTitle}>
          {successMessage}
        </Alert>
      )}
      {status === "error" && (
        <Alert variant="destructive" title={errorTitle}>
          {errorMessage}
        </Alert>
      )}
      {facts.length > 0 && <Facts rows={facts} />}
    </Aside>
  );
}
