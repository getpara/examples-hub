<script lang="ts">
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";
</script>

<script setup lang="ts">
import { computed, ref, useSlots } from "vue";
import { cx } from "@/lib/classNames";

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    fullWidth?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    className?: string;
    onClick?: (event: MouseEvent) => void;
  }>(),
  {
    variant: "primary",
    size: "md",
    isLoading: false,
    fullWidth: false,
    disabled: false,
    type: "button",
    className: undefined,
    onClick: undefined,
  }
);

const slots = useSlots();
const buttonElement = ref<HTMLButtonElement | null>(null);

defineExpose({ focus: () => buttonElement.value?.focus() });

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

const isDisabled = computed(() => props.disabled && !props.isLoading);
const isIconOnly = computed(() => props.size === "icon");

function handleClick(event: MouseEvent) {
  if (props.isLoading) {
    event.preventDefault();
    return;
  }

  props.onClick?.(event);
}
</script>

<template>
  <button
    ref="buttonElement"
    :type="type"
    :disabled="disabled"
    :aria-disabled="isLoading || undefined"
    :aria-busy="isLoading || undefined"
    :class="
      cx(
        'focus-ring relative inline-flex items-center justify-center gap-2 rounded-md border text-label tracking-ui whitespace-nowrap transition-[background-color,border-color,color,opacity,transform] duration-200 ease-brand motion-reduce:transition-none',
        variant === 'link' ? 'min-h-control-md px-0' : SIZE_CLASSES[size],
        isDisabled ? DISABLED_CLASSES[variant] : VARIANT_CLASSES[variant],
        !isDisabled && !isLoading && variant !== 'link' && 'state-layer cursor-pointer',
        !isDisabled && !isLoading && variant === 'link' && 'cursor-pointer',
        isLoading && 'cursor-progress',
        fullWidth && 'w-full',
        className
      )
    "
    @click="handleClick">
    <span
      v-if="isLoading"
      aria-hidden="true"
      class="absolute inset-0 m-auto size-icon-sm animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />
    <span
      v-if="slots.icon"
      aria-hidden="true"
      :class="
        cx(
          'inline-flex size-icon-md flex-none items-center justify-center transition-opacity duration-200 ease-brand motion-reduce:transition-none',
          isLoading && 'opacity-0'
        )
      ">
      <slot name="icon" />
    </span>
    <span
      :class="
        cx(
          isIconOnly
            ? 'sr-only'
            : 'inline-flex items-center transition-opacity duration-200 ease-brand motion-reduce:transition-none',
          isLoading && 'opacity-0'
        )
      ">
      <slot />
    </span>
  </button>
</template>
