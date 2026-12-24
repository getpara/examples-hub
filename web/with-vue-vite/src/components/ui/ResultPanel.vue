<script lang="ts">
export interface ResultField {
  label: string;
  value: string;
  testId?: string;
}
</script>

<script setup lang="ts">
import { computed, useId } from "vue";
import Alert from "@/components/ui/Alert.vue";
import Badge from "@/components/ui/Badge.vue";
import CopyButton from "@/components/ui/CopyButton.vue";
import Icon from "@/components/ui/Icon.vue";
import OperationProgress, { type OperationProgressStep } from "@/components/ui/OperationProgress.vue";
import type { ResultStatus } from "@/lib/resultStatus";
import type { CopyStatus } from "@/lib/useCopyToClipboard";

const props = withDefaults(
  defineProps<{
    status: ResultStatus;
    title?: string;
    emptyMessage?: string;
    pendingLabel?: string;
    pendingMessage?: string;
    pendingContext?: string;
    pendingSteps?: OperationProgressStep[];
    successLabel?: string;
    fields?: ResultField[];
    copyLabel?: string;
    copiedMessage?: string;
    copyStatus?: CopyStatus;
    onCopy?: () => void;
    explorerHref?: string;
    explorerLabel?: string;
    explorerTestId?: string;
    errorTitle?: string;
    errorMessage?: string;
    errorTestId?: string;
  }>(),
  {
    title: "Result",
    emptyMessage: "The result appears here.",
    pendingLabel: "Processing request",
    pendingMessage: undefined,
    pendingContext: undefined,
    pendingSteps: undefined,
    successLabel: undefined,
    fields: () => [],
    copyLabel: "Copy",
    copiedMessage: "Copied to the clipboard",
    copyStatus: "idle",
    onCopy: undefined,
    explorerHref: undefined,
    explorerLabel: "View on explorer",
    explorerTestId: undefined,
    errorTitle: "Something went wrong",
    errorMessage: undefined,
    errorTestId: undefined,
  }
);

const titleId = useId();
const showsFields = computed(() => props.fields.length > 0 && (props.status === "success" || props.status === "pending"));
const showsActions = computed(() => props.status === "success" && Boolean(props.onCopy || props.explorerHref));
</script>

<template>
  <section
    :aria-labelledby="titleId"
    aria-live="polite"
    class="grid content-start gap-5 px-gutter py-8 md:px-sheet-x">
    <header class="flex min-h-7 items-center gap-3">
      <h2
        :id="titleId"
        class="mr-auto text-label tracking-ui text-muted">
        {{ title }}
      </h2>
      <Badge
        v-if="status === 'success' && successLabel"
        variant="success">
        {{ successLabel }}
      </Badge>
    </header>

    <div
      v-if="status === 'empty'"
      class="grid min-h-60 place-content-center justify-items-center gap-4 rounded-lg border border-dashed border-border bg-surface p-6 text-center text-caption text-muted">
      <span
        aria-hidden="true"
        class="pixel-grid size-10 rounded-md border border-border bg-background" />
      <p class="max-w-[28ch]">{{ emptyMessage }}</p>
    </div>

    <OperationProgress
      v-if="status === 'pending'"
      variant="panel"
      :title="pendingLabel"
      :subtitle="pendingMessage"
      :context="pendingContext"
      :steps="pendingSteps" />

    <dl
      v-if="showsFields"
      class="grid gap-4">
      <div
        v-for="field in fields"
        :key="field.label"
        class="grid gap-2">
        <dt class="text-caption text-muted">{{ field.label }}</dt>
        <dd
          :data-testid="field.testId"
          class="rounded-md border border-border bg-surface p-4 font-mono text-code [overflow-wrap:anywhere]">
          {{ field.value }}
        </dd>
      </div>
    </dl>

    <div
      v-if="showsActions"
      class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <CopyButton
        v-if="onCopy"
        :label="copyLabel"
        :copied-message="copiedMessage"
        :status="copyStatus"
        :on-copy="onCopy" />
      <a
        v-if="explorerHref"
        :href="explorerHref"
        :data-testid="explorerTestId"
        target="_blank"
        rel="noreferrer"
        class="focus-ring inline-flex items-center gap-1 text-label text-foreground underline decoration-border-strong underline-offset-4">
        {{ explorerLabel }}
        <Icon
          name="arrow-up-right"
          class-name="size-icon-sm" />
      </a>
    </div>

    <Alert
      v-if="status === 'error'"
      variant="destructive"
      :title="errorTitle"
      :test-id="errorTestId">
      {{ errorMessage }}
    </Alert>

    <slot />
  </section>
</template>
