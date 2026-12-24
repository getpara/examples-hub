import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/classNames";

export interface StepListItem {
  title: string;
  status: string;
  isDone?: boolean;
  isCurrent?: boolean;
}

export type StepListVariant = "row" | "rail";

interface StepListProps {
  steps: StepListItem[];
  variant?: StepListVariant;
  heading?: string;
  label?: string;
}

export function StepList({ steps, variant = "row", heading, label = "Progress" }: StepListProps) {
  const isRail = variant === "rail";

  return (
    <nav aria-label={heading ?? label} className={cx("grid content-start gap-3", isRail && "py-8")}>
      {heading && (
        <p className={cx("text-label tracking-ui text-muted", isRail && "px-gutter md:px-sheet-x")}>{heading}</p>
      )}
      <ol
        className={cx(
          "grid",
          isRail
            ? "gap-1 px-3"
            : "auto-cols-fr grid-flow-col divide-x divide-border overflow-hidden rounded-lg border border-border bg-background"
        )}>
        {steps.map((step, index) => (
          <li
            key={step.title}
            aria-current={step.isCurrent ? "step" : undefined}
            className={cx(
              "flex min-w-0 items-center gap-3 py-3",
              isRail ? "rounded-md border px-3" : "px-4",
              isRail && (step.isCurrent ? "border-border bg-surface" : "border-transparent"),
              !isRail && step.isCurrent && "bg-surface",
              step.isCurrent || step.isDone ? "text-foreground" : "text-muted"
            )}>
            <span
              aria-hidden="true"
              className={cx(
                "grid size-7 flex-none place-items-center rounded-full border font-mono text-mono-label",
                step.isCurrent
                  ? "border-primary bg-primary text-on-primary"
                  : step.isDone
                    ? "border-border-strong bg-surface-2 text-foreground"
                    : "border-border-strong bg-background"
              )}>
              {step.isDone ? <Icon name="check" className="size-icon-sm" /> : String(index + 1).padStart(2, "0")}
            </span>
            <span className="grid min-w-0 gap-0.5">
              <span className="truncate text-label">{step.title}</span>
              <span className="text-caption text-muted">{step.status}</span>
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
