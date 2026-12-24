import { Icon } from "@/components/ui/Icon";
import { LoadingMark } from "@/components/ui/LoadingMark";
import { cx } from "@/lib/classNames";

export type OperationProgressVariant = "panel" | "sheet" | "screen";
export type OperationProgressSize = "default" | "compact";
export type OperationProgressStepStatus = "done" | "active" | "upcoming";

export interface OperationProgressStep {
  label: string;
  status: OperationProgressStepStatus;
  meta?: string;
}

interface OperationProgressProps {
  title: string;
  subtitle?: string;
  context?: string;
  steps?: OperationProgressStep[];
  variant?: OperationProgressVariant;
  size?: OperationProgressSize;
  className?: string;
}

const VARIANT_SURFACE_CLASSES: Record<OperationProgressVariant, string> = {
  panel: "rounded-lg border border-border bg-surface",
  sheet: "",
  screen: "flex-1",
};

const DEFAULT_SPACING_CLASSES: Record<OperationProgressVariant, string> = {
  panel: "min-h-[200px] gap-4 px-5 py-6",
  sheet: "gap-4 px-gutter pt-6 pb-5",
  screen: "gap-5 py-8",
};

const DEFAULT_STEP_META: Record<OperationProgressStepStatus, string> = {
  done: "Done",
  active: "Now",
  upcoming: "Next",
};

export function OperationProgress({
  title,
  subtitle,
  context,
  steps = [],
  variant = "panel",
  size = "default",
  className,
}: OperationProgressProps) {
  const isCompact = size === "compact";
  const isScreen = variant === "screen";

  return (
    <section
      role="status"
      aria-live="polite"
      className={cx(
        "grid w-full content-center justify-items-center text-center motion-safe:animate-op-enter",
        VARIANT_SURFACE_CLASSES[variant],
        isCompact ? "gap-3 px-4 py-5" : DEFAULT_SPACING_CLASSES[variant],
        className
      )}>
      <div
        aria-hidden="true"
        className={cx(
          "inline-flex items-center justify-center border border-border shadow-sm",
          variant === "panel" ? "bg-background" : "bg-surface",
          isCompact ? "size-control-md rounded-md" : "size-otp-cell rounded-lg"
        )}>
        <LoadingMark />
      </div>

      <div className="grid justify-items-center gap-1">
        <p className={cx("text-foreground", isScreen ? "text-title tracking-tight" : "text-heading tracking-snug")}>
          {title}
        </p>
        {subtitle && (
          <p className={cx("max-w-[30ch] text-muted", isScreen ? "text-body" : "text-caption")}>
            {subtitle}
          </p>
        )}
      </div>

      {context && (
        <p className="inline-flex items-center rounded-full border border-border bg-surface-2 px-3 py-1 font-mono text-code text-foreground">
          {context}
        </p>
      )}

      {steps.length > 0 && (
        <ol className="mt-1 grid w-full overflow-hidden rounded-lg border border-border bg-surface text-left">
          {steps.map((step, index) => (
            <li
              key={step.label}
              className={cx(
                "relative flex items-center gap-3 px-4 py-3 text-caption",
                index > 0 && "before:absolute before:inset-x-4 before:top-0 before:border-t before:border-border before:content-['']",
                step.status === "active" ? "bg-background font-medium text-foreground" : "text-muted"
              )}>
              <span
                aria-hidden="true"
                className={cx(
                  "inline-flex size-icon-md flex-none items-center justify-center rounded-full border",
                  step.status === "done" && "border-success bg-success text-on-primary",
                  step.status === "active" && "border-accent bg-surface",
                  step.status === "upcoming" && "border-border-strong bg-background text-muted"
                )}>
                {step.status === "done" && <Icon name="check" className="size-icon-sm" />}
                {step.status === "active" && (
                  <span className="block size-[7px] rounded-full bg-accent motion-safe:animate-op-pulse" />
                )}
              </span>
              <span className="min-w-0 flex-1">{step.label}</span>
              <span
                className={cx(
                  "flex-none font-mono text-mono-label tracking-mono uppercase",
                  step.status === "done" && "text-success",
                  step.status === "active" && "font-medium text-foreground",
                  step.status === "upcoming" && "text-muted"
                )}>
                {step.meta ?? DEFAULT_STEP_META[step.status]}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
