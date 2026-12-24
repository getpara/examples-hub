<script setup lang="ts">
import { computed } from "vue";
import Icon from "@/components/ui/Icon.vue";

const props = withDefaults(
  defineProps<{ docsHref: string; sourceHref: string; examplesHref?: string; note?: string }>(),
  { examplesHref: "https://examples.getpara.com", note: "Testnet only. No real funds move." }
);

const LINK_CLASS =
  "focus-ring inline-flex items-center gap-1 transition-colors duration-200 ease-brand hover:text-foreground hover:underline hover:underline-offset-[3px] motion-reduce:transition-none";

const resourceLinks = computed(() => [
  { label: "Docs", href: props.docsHref },
  { label: "Source", href: props.sourceHref },
]);
</script>

<template>
  <footer class="border-t border-border bg-background text-caption text-muted">
    <div
      class="mx-auto grid max-w-sheet gap-4 px-gutter py-6 md:flex md:min-h-header md:flex-wrap md:items-center md:gap-x-6 md:gap-y-3 md:px-sheet-x md:py-4">
      <a
        :href="examplesHref"
        :class="`${LINK_CLASS} text-label text-foreground`">
        <Icon
          name="caret-left"
          class-name="size-icon-sm" />
        All examples
      </a>
      <p class="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          class="size-1.5 flex-none rounded-full bg-border-strong" />
        {{ note }}
      </p>
      <nav
        aria-label="Resources"
        class="flex flex-wrap items-center gap-x-6 gap-y-2 md:ml-auto">
        <a
          v-for="link in resourceLinks"
          :key="link.label"
          :href="link.href"
          target="_blank"
          rel="noreferrer"
          :class="`${LINK_CLASS} text-muted`">
          {{ link.label }}
          <Icon
            name="arrow-up-right"
            class-name="size-icon-sm" />
        </a>
        <a
          href="https://getpara.com"
          target="_blank"
          rel="noreferrer"
          :class="`${LINK_CLASS} group gap-2 text-muted`">
          <img
            src="/para-mark.svg"
            alt=""
            width="16"
            height="15"
            class="h-[15px] w-4 flex-none opacity-60 transition-opacity duration-200 ease-brand group-hover:opacity-100 motion-reduce:transition-none" />
          Powered by Para
          <Icon
            name="arrow-up-right"
            class-name="size-icon-sm" />
        </a>
      </nav>
    </div>
  </footer>
</template>
