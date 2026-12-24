<script setup lang="ts">
import { useId } from "vue";

withDefaults(
  defineProps<{ title?: string; domain?: string; description: string; network: string; networkLabel?: string }>(),
  {
    title: "Sign in to Acme",
    domain: "acme.example",
    networkLabel: "Network",
  }
);

const titleId = useId();
</script>

<template>
  <div class="grid justify-items-stretch px-gutter py-6 md:justify-items-center md:px-sheet-x md:py-16">
    <section
      :aria-labelledby="titleId"
      class="grid w-full max-w-auth gap-6 rounded-lg border border-border bg-background p-6 shadow-sm md:p-8">
      <header class="grid justify-items-center gap-2 text-center">
        <img
          src="/acme-mark.svg"
          alt=""
          width="40"
          height="40"
          class="mb-1 size-10" />
        <span class="font-mono text-code text-muted">{{ domain }}</span>
        <h2
          :id="titleId"
          class="text-title tracking-snug">
          {{ title }}
        </h2>
        <p class="text-caption text-muted">{{ description }}</p>
      </header>
      <div class="grid gap-4"><slot /></div>
      <footer class="flex items-center justify-between gap-4 border-t border-border pt-4 text-caption text-muted">
        <span>{{ networkLabel }}</span>
        <span class="text-label text-foreground">{{ network }}</span>
      </footer>
    </section>
  </div>
</template>
