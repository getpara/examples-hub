<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title?: string;
    domain?: string;
    description: string;
    network: string;
    networkLabel?: string;
    children: Snippet;
  }

  let {
    title = "Sign in to Acme",
    domain = "acme.example",
    description,
    network,
    networkLabel = "Network",
    children,
  }: Props = $props();

  const titleId = $props.id();
</script>

<div class="grid justify-items-stretch px-gutter py-6 md:justify-items-center md:px-sheet-x md:py-16">
  <section
    aria-labelledby={titleId}
    class="grid w-full max-w-auth gap-6 rounded-lg border border-border bg-background p-6 shadow-sm md:p-8">
    <header class="grid justify-items-center gap-2 text-center">
      <img src="/acme-mark.svg" alt="" width={40} height={40} class="mb-1 size-10" />
      <span class="font-mono text-code text-muted">{domain}</span>
      <h2 id={titleId} class="text-title tracking-snug">{title}</h2>
      <p class="text-caption text-muted">{description}</p>
    </header>
    <div class="grid gap-4">{@render children()}</div>
    <footer class="flex items-center justify-between gap-4 border-t border-border pt-4 text-caption text-muted">
      <span>{networkLabel}</span>
      <span class="text-label text-foreground">{network}</span>
    </footer>
  </section>
</div>
