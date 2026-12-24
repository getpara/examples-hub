<script setup lang="ts">
import Button from "@/components/ui/Button.vue";
import Icon from "@/components/ui/Icon.vue";
import { shortenAddress } from "@/lib/format";

withDefaults(
  defineProps<{
    scope: string;
    isConnected: boolean;
    address?: string;
    isConnecting?: boolean;
    connectLabel?: string;
    onConnect?: () => void;
    onOpenAccount?: () => void;
    isAccountOpen?: boolean;
    homeHref?: string;
  }>(),
  {
    address: "",
    isConnecting: false,
    connectLabel: "Connect",
    onConnect: undefined,
    onOpenAccount: undefined,
    isAccountOpen: undefined,
    homeHref: "/",
  }
);

const CHIP_CLASS =
  "inline-flex min-h-control-sm items-center gap-2 rounded-full border border-border bg-surface px-3 font-mono text-code text-foreground";
</script>

<template>
  <header class="@container sticky top-0 z-10 border-b border-border bg-background">
    <h1 class="sr-only">{{ scope }}</h1>
    <div class="mx-auto flex min-h-header max-w-sheet items-center gap-6 px-sheet-x @max-[440px]:gap-3 @max-[440px]:px-gutter">
      <a
        :href="homeHref"
        aria-label="Acme"
        class="focus-ring inline-flex min-w-0 items-center gap-3 text-foreground">
        <span class="inline-flex flex-none items-center gap-2 border-r border-border pr-3">
          <img
            src="/acme-mark.svg"
            alt=""
            width="24"
            height="24"
            class="size-icon-lg flex-none" />
          <span class="text-body font-semibold tracking-snug text-foreground @max-[440px]:hidden">Acme</span>
        </span>
        <span class="truncate text-label tracking-ui text-muted">
          {{ scope }}
        </span>
      </a>

      <div class="ml-auto flex flex-none items-center">
        <button
          v-if="isConnected && onOpenAccount"
          type="button"
          :aria-label="`Account ${address}`"
          aria-haspopup="dialog"
          :aria-expanded="isAccountOpen"
          data-testid="account-address-display"
          :data-address="address"
          :class="`${CHIP_CLASS} focus-ring cursor-pointer transition-[background-color,border-color] duration-200 ease-brand hover:border-border-strong hover:bg-surface-2 motion-reduce:transition-none`"
          @click="onOpenAccount">
          <span
            aria-hidden="true"
            class="size-2 flex-none rounded-full bg-success" />
          <span>{{ shortenAddress(address) }}</span>
          <Icon
            name="caret-down"
            class-name="size-icon-sm text-muted" />
        </button>
        <span
          v-else-if="isConnected"
          data-testid="account-address-display"
          :data-address="address"
          :class="CHIP_CLASS">
          <span
            aria-hidden="true"
            class="size-2 flex-none rounded-full bg-success" />
          <span>{{ shortenAddress(address) }}</span>
        </span>
        <Button
          v-else-if="onConnect || isConnecting"
          size="sm"
          :is-loading="isConnecting"
          data-testid="header-connect-button"
          @click="onConnect?.()">
          {{ connectLabel }}
        </Button>
        <span
          v-else
          role="status"
          class="inline-flex items-center gap-2 text-caption text-muted">
          <span
            aria-hidden="true"
            class="size-2 flex-none rounded-full border border-border-strong" />
          Signed out
        </span>
      </div>
    </div>
  </header>
</template>
