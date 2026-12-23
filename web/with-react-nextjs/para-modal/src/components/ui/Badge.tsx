import type { ReactNode } from "react";
import { cx } from "@/lib/classNames";

export type BadgeVariant =
  | "solid"
  | "secondary"
  | "tonal"
  | "outline"
  | "success"
  | "accent"
  | "warning"
  | "destructive";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  solid: "border-transparent bg-primary text-on-primary",
  secondary: "border-transparent bg-secondary text-on-secondary",
  tonal: "border-transparent bg-surface-muted text-foreground",
  outline: "border-border-strong bg-transparent text-foreground",
  success: "border-border bg-surface text-foreground",
  accent: "border-border bg-surface text-foreground",
  warning: "border-border bg-surface text-foreground",
  destructive: "border-transparent bg-destructive text-on-destructive",
};

const DOT_CLASSES: Partial<Record<BadgeVariant, string>> = {
  tonal: "bg-accent",
  success: "bg-success",
  accent: "bg-accent",
  warning: "bg-warning",
};

export function Badge({ variant = "outline", children, className }: BadgeProps) {
  const dotClass = DOT_CLASSES[variant];

  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-label whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}>
      {dotClass && <span aria-hidden="true" className={cx("size-1.5 flex-none rounded-full", dotClass)} />}
      {children}
    </span>
  );
}
