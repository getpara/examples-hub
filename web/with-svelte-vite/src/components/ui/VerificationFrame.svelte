<script lang="ts">
  import Icon from "@/components/ui/Icon.svelte";

  interface Props {
    url: string;
    label?: string;
    title?: string;
  }

  const FRAME_SANDBOX = "allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts";
  const FRAME_PERMISSIONS = "publickey-credentials-get *; publickey-credentials-create *";

  let { url, label = "Para verification", title }: Props = $props();
</script>

<div class="grid overflow-hidden rounded-lg border border-border bg-surface">
  <div class="flex items-center gap-2 border-b border-border px-3 py-2 text-caption text-muted">
    <Icon name="lock-simple" />
    {label}
  </div>
  <div class="dot-grid">
    <iframe
      src={url}
      title={title ?? label}
      allow={FRAME_PERMISSIONS}
      sandbox={FRAME_SANDBOX}
      class="block h-[400px] w-full border-0"></iframe>
  </div>
</div>
