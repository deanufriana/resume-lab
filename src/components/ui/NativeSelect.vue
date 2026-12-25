<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { ChevronDown } from "lucide-vue-next";
import { cn } from "../../utils/cn";

defineOptions({
  inheritAttrs: false,
});

const BASE_CLASSES =
  "block w-full appearance-none rounded-md text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 group-hover:border-border cursor-pointer";

const VARIANT_CLASSES = {
  default: "border border-input bg-background hover:bg-accent/50 focus:border-ring",
  outline: "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent",
} as const;

const SIZE_CLASSES = {
  default: "h-9 pl-3 pr-8 text-base sm:text-sm",
  sm: "h-8 sm:h-7 pl-2.5 pr-7 text-base sm:text-xs",
  lg: "h-10 pl-4 pr-9 text-base sm:text-sm",
} as const;

interface Props {
  class?: HTMLAttributes["class"];
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "default",
  size: "default",
});

const modelValue = defineModel<string | number>();
</script>

<template>
  <div class="relative inline-flex items-center group">
    <select
      v-model="modelValue"
      v-bind="$attrs"
      :class="
        cn(BASE_CLASSES, VARIANT_CLASSES[props.variant], SIZE_CLASSES[props.size], props.class)
      "
    >
      <slot />
    </select>
    <div
      class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground group-hover:text-foreground transition-colors"
    >
      <ChevronDown :class="cn('opacity-70', size === 'sm' ? 'w-3 h-3' : 'w-4 h-4')" />
    </div>
  </div>
</template>
