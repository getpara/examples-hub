<script setup lang="ts">
import { computed, useId } from "vue";
import { cx } from "@/lib/classNames";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    error?: string;
    id?: string;
    className?: string;
    disabled?: boolean;
    rows?: number;
  }>(),
  { hint: undefined, error: undefined, id: undefined, className: undefined, disabled: false, rows: 3 }
);

const value = defineModel<string>({ default: "" });

const generatedId = useId();
const textAreaId = computed(() => props.id ?? generatedId);
const messageId = computed(() => `${textAreaId.value}-message`);
const message = computed(() => props.error ?? props.hint);
</script>

<template>
  <div :class="cx('grid min-w-0 gap-2', disabled && 'opacity-50', className)">
    <label
      :for="textAreaId"
      :class="cx('text-label tracking-ui', error && 'text-destructive')">
      {{ label }}
    </label>
    <textarea
      :id="textAreaId"
      v-model="value"
      :rows="rows"
      :disabled="disabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="message ? messageId : undefined"
      :class="
        cx(
          'min-h-[88px] w-full resize-none rounded-md border px-4 py-3 text-body text-foreground caret-accent outline-none [overflow-wrap:anywhere] transition-[border-color,background-color,box-shadow] duration-200 ease-brand placeholder:text-muted disabled:cursor-not-allowed motion-reduce:transition-none',
          error
            ? 'border-destructive bg-background shadow-focus-destructive'
            : 'border-border-strong bg-surface focus:border-foreground focus:bg-background focus:shadow-focus'
        )
      "
      v-bind="$attrs" />
    <p
      v-if="message"
      :id="messageId"
      :class="cx('text-caption', error ? 'text-destructive' : 'text-muted')">
      {{ message }}
    </p>
  </div>
</template>
