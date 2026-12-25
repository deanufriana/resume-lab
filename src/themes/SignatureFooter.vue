<script setup lang="ts">
import type { Resume } from "../types/resume";

defineProps<{
  resumeData: Resume;
  compact?: boolean;
}>();
</script>

<template>
  <footer
    v-if="resumeData.meta?.showSignature && resumeData.meta?.signatureDataUrl"
    :class="[
      'border-t border-slate-200 flex justify-end break-inside-avoid',
      compact ? 'mt-6 pt-3' : 'mt-8 pt-4',
    ]"
  >
    <div class="text-center">
      <img
        :src="resumeData.meta.signatureDataUrl"
        alt="Signature"
        :class="compact ? 'h-11 object-contain mx-auto' : 'h-12 object-contain mx-auto'"
      />
      <div class="text-[11px] font-medium text-slate-600 mt-1 border-t border-slate-300 pt-1 px-4">
        {{ resumeData.basics?.name }}
      </div>
    </div>
  </footer>
</template>
