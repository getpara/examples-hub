import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "@/lib/classNames";

export type PressableRowPosition = "standalone" | "group-first" | "group-middle" | "group-last";

interface PressableRowProps extends Omit<ComponentPropsWithoutRef<"button">, "title"> {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  position?: PressableRowPosition;
  tone?: "default" | "accent";
  isBusy?: boolean;
}

const POSITION_CLASSES: Record<PressableRowPosition, string> = {
  standalone: "rounded-lg",
  "group-first": "rounded-t-lg border-b-0",
  "group-middle":
    "rounded-none border-y-0 before:absolute before:inset-x-4 before:top-0 before:border-t before:border-border before:content-['']",
  "group-last":
    "rounded-b-lg border-t-0 before:absolute before:inset-x-4 before:top-0 before:border-t before:border-border before:content-['']",
};

export function PressableRow({
  title,
  subtitle,
  leading,
  trailing,
  position = "standalone",
  tone = "default",
  isBusy = false,
  className,
  type = "button",
  ...buttonProps
}: PressableRowProps) {
  const iconTone = tone === "accent" ? "text-accent" : "text-foreground";

  return (
    <button
      type={type}
      className={cx(
        "focus-ring relative flex min-h-16 w-full items-center gap-4 border border-border px-4 py-4 text-left text-foreground transition-[background-color,border-color] duration-200 ease-brand motion-reduce:transition-none",
        isBusy ? "cursor-progress bg-surface-2" : "state-layer cursor-pointer bg-surface",
        POSITION_CLASSES[position],
        className
      )}
      {...buttonProps}>
      {leading && (
        <span
          aria-hidden="true"
          className={cx(
            "inline-flex size-mark flex-none items-center justify-center rounded-md border border-border bg-background",
            iconTone
          )}>
          {leading}
        </span>
      )}
      <span className="grid min-w-0 flex-1 gap-1">
        <span className="truncate text-body font-medium">{title}</span>
        {subtitle && <span className="truncate text-caption text-muted">{subtitle}</span>}
      </span>
      {trailing && (
        <span aria-hidden="true" className="inline-flex flex-none items-center gap-2 text-caption text-muted">
          {trailing}
        </span>
      )}
    </button>
  );
}
