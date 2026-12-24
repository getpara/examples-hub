import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/classNames";

export type TransferStepTone = "waiting" | "active" | "done" | "failed";

export interface TransferStepView {
  key: string;
  title: string;
  detail: string;
  statusLabel: string;
  tone: TransferStepTone;
  explorerHref?: string;
  explorerLabel?: string;
}

interface TransferStepListProps {
  steps: TransferStepView[];
  label?: string;
}

const MARKER_CLASSES: Record<TransferStepTone, string> = {
  waiting: "border-border-strong bg-background text-muted",
  active: "border-accent bg-surface",
  done: "border-success bg-success text-on-primary",
  failed: "border-destructive bg-background text-destructive",
};

const STATUS_CLASSES: Record<TransferStepTone, string> = {
  waiting: "text-muted",
  active: "font-medium text-foreground",
  done: "text-success",
  failed: "text-destructive",
};

function renderStepMarker(tone: TransferStepTone, index: number) {
  if (tone === "active") {
    return <span className="block size-[7px] rounded-full bg-accent motion-safe:animate-op-pulse" />;
  }

  if (tone === "done") {
    return <Icon name="check" className="size-icon-sm" />;
  }

  if (tone === "failed") {
    return <Icon name="warning" className="size-icon-sm" />;
  }

  return String(index + 1).padStart(2, "0");
}

export function TransferStepList({ steps, label = "Transfer steps" }: TransferStepListProps) {
  return (
    <ol aria-label={label} className="grid overflow-hidden rounded-lg border border-border bg-surface">
      {steps.map((step, index) => (
        <li
          key={step.key}
          data-testid={`bridge-step-${step.key}`}
          data-state={step.tone}
          aria-current={step.tone === "active" ? "step" : undefined}
          className={cx(
            "flex min-w-0 items-center gap-3 border-b border-border px-4 py-3 last:border-b-0",
            step.tone === "active" && "bg-background"
          )}>
          <span
            aria-hidden="true"
            className={cx(
              "grid size-7 flex-none place-items-center rounded-full border font-mono text-mono-label",
              MARKER_CLASSES[step.tone]
            )}>
            {renderStepMarker(step.tone, index)}
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate text-label">{step.title}</span>
            <span className="truncate text-caption text-muted">{step.detail}</span>
          </span>
          <span className="grid flex-none justify-items-end gap-1">
            <span className={cx("text-caption", STATUS_CLASSES[step.tone])}>{step.statusLabel}</span>
            {step.explorerHref && (
              <a
                href={step.explorerHref}
                target="_blank"
                rel="noreferrer"
                className="focus-ring inline-flex items-center gap-1 rounded-sm text-caption text-foreground underline decoration-border-strong underline-offset-4 transition-colors duration-200 ease-brand hover:decoration-foreground motion-reduce:transition-none">
                {step.explorerLabel ?? "View transaction"}
                <span className="sr-only">for {step.title}</span>
                <Icon name="arrow-up-right" className="size-icon-sm" />
              </a>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
