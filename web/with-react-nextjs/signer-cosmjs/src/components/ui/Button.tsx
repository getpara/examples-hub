import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from "react";
import { cx } from "@/lib/classNames";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-primary font-semibold text-on-primary",
  secondary: "border-transparent bg-secondary font-semibold text-on-secondary",
  outline: "border-border-strong bg-background font-semibold text-foreground",
  ghost: "border-transparent bg-transparent font-medium text-foreground",
  destructive: "border-transparent bg-destructive font-semibold text-on-destructive",
  link: "border-0 bg-transparent font-medium text-foreground underline decoration-border-strong underline-offset-[5px] active:decoration-foreground",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-control-sm px-3",
  md: "min-h-control-md px-control-x",
  lg: "min-h-control-lg px-control-x",
  icon: "size-control-md p-0",
};

const DISABLED_CLASSES: Record<ButtonVariant, string> = {
  primary: "cursor-not-allowed border-transparent bg-surface-muted font-semibold text-muted",
  secondary: "cursor-not-allowed border-transparent bg-surface-muted font-semibold text-muted",
  outline: "cursor-not-allowed border-border bg-surface-muted font-semibold text-muted",
  ghost: "cursor-not-allowed border-transparent bg-transparent font-medium text-muted",
  destructive: "cursor-not-allowed border-transparent bg-surface-muted font-semibold text-muted",
  link: "cursor-not-allowed border-0 bg-transparent font-medium text-muted underline decoration-border-strong underline-offset-[5px]",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  icon,
  fullWidth = false,
  disabled,
  className,
  children,
  type = "button",
  onClick,
  ...buttonProps
}: ButtonProps) {
  const isDisabled = Boolean(disabled) && !isLoading;
  const isIconOnly = size === "icon";

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isLoading) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
  };

  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      className={cx(
        "focus-ring relative inline-flex items-center justify-center gap-2 rounded-md border text-label tracking-ui whitespace-nowrap transition-[background-color,border-color,color,opacity,transform] duration-200 ease-brand motion-reduce:transition-none",
        variant === "link" ? "min-h-control-md px-0" : SIZE_CLASSES[size],
        isDisabled ? DISABLED_CLASSES[variant] : VARIANT_CLASSES[variant],
        !isDisabled && !isLoading && variant !== "link" && "state-layer cursor-pointer",
        !isDisabled && !isLoading && variant === "link" && "cursor-pointer",
        isLoading && "cursor-progress",
        fullWidth && "w-full",
        className
      )}
      {...buttonProps}
      onClick={handleClick}>
      {isLoading && (
        <span
          aria-hidden="true"
          className="absolute inset-0 m-auto size-icon-sm animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
        />
      )}
      {icon && (
        <span
          aria-hidden="true"
          className={cx(
            "inline-flex size-icon-md flex-none items-center justify-center transition-opacity duration-200 ease-brand motion-reduce:transition-none",
            isLoading && "opacity-0"
          )}>
          {icon}
        </span>
      )}
      <span
        className={cx(
          isIconOnly
            ? "sr-only"
            : "inline-flex items-center transition-opacity duration-200 ease-brand motion-reduce:transition-none",
          isLoading && "opacity-0"
        )}>
        {children}
      </span>
    </button>
  );
}
