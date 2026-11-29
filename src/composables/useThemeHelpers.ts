import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { Resume } from "../types/resume";
import { formatDate } from "../utils/date";

export interface ThemeHelperOptions {
  defaultAccentColor: string;
  defaultFont?: "sans" | "serif" | "mono";
  densitySizes?: {
    compact: string;
    standard: string;
    spacious: string;
  };
  includeFullAddress?: boolean;
}

const FONT_STACKS: Record<"sans" | "serif" | "mono", string> = {
  sans: '"Inter", system-ui, sans-serif',
  serif: '"Georgia", "Cambria", "Times New Roman", serif',
  mono: '"JetBrains Mono", monospace',
};

export function displayUrl(url?: string): string {
  if (!url) return "";
  return url
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/+$/, "");
}

export function formatDateRange(startDate?: string, endDate?: string): string {
  const start = formatDate(startDate);
  const end = formatDate(endDate);
  if (!start && !end) return "";
  if (start && end) return `${start} – ${end}`;
  if (start) return `${start} – Present`;
  return end;
}

export function useThemeHelpers(
  resumeSource: MaybeRefOrGetter<Resume>,
  options: ThemeHelperOptions,
) {
  const accentColor = computed(
    () => toValue(resumeSource).meta?.accentColor || options.defaultAccentColor,
  );

  const resolvedFontFamily = computed(() => {
    const font = toValue(resumeSource).meta?.fontFamily || options.defaultFont || "sans";
    return FONT_STACKS[font] ?? FONT_STACKS.sans;
  });

  const densityClass = computed(() => {
    const d = toValue(resumeSource).meta?.density || "standard";
    const baseClass = `density-${d}`;
    if (!options.densitySizes) return baseClass;
    return `${baseClass} ${options.densitySizes[d]}`;
  });

  const formattedLocation = computed(() => {
    const loc = toValue(resumeSource).basics?.location;
    if (!loc) return "";
    const parts = options.includeFullAddress
      ? [loc.address, loc.city, loc.region, loc.postalCode, loc.countryCode]
      : [loc.city, loc.region, loc.countryCode];
    return parts.filter(Boolean).join(", ");
  });

  return {
    accentColor,
    resolvedFontFamily,
    densityClass,
    formattedLocation,
    displayUrl,
    formatDate,
    formatDateRange,
  };
}
