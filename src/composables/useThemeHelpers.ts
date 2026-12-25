import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { Resume } from "../types/resume";
import { formatDate } from "../utils/date";
import { sanitizeUrl } from "../utils/url";

export interface ContactItem {
  key: string;
  label: string;
  href?: string;
  accent?: boolean;
}

export interface ContactItemsOptions {
  locationFirst?: boolean;
  includeLocation?: boolean;
  accentLinks?: boolean;
}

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

export function buildContactItems(
  basics: Resume["basics"],
  formattedLocation: string,
  options: ContactItemsOptions = {},
): ContactItem[] {
  const { locationFirst = false, includeLocation = true, accentLinks = false } = options;
  const items: ContactItem[] = [];

  const pushLocation = () => {
    if (includeLocation && formattedLocation) {
      items.push({ key: "location", label: formattedLocation });
    }
  };

  if (locationFirst) {
    pushLocation();
    if (basics?.phone) {
      items.push({ key: "phone", label: basics.phone, href: `tel:${basics.phone}` });
    }
    if (basics?.email) {
      items.push({ key: "email", label: basics.email, href: `mailto:${basics.email}` });
    }
  } else {
    if (basics?.email) {
      items.push({ key: "email", label: basics.email, href: `mailto:${basics.email}` });
    }
    if (basics?.phone) {
      items.push({ key: "phone", label: basics.phone, href: `tel:${basics.phone}` });
    }
  }

  if (basics?.url) {
    items.push({
      key: "url",
      label: displayUrl(basics.url),
      href: sanitizeUrl(basics.url),
      accent: accentLinks,
    });
  }

  if (!locationFirst) {
    pushLocation();
  }

  if (basics?.profiles?.length) {
    basics.profiles.forEach((profile, index) => {
      const label = [profile.network, profile.username || displayUrl(profile.url)]
        .filter(Boolean)
        .join(": ");
      if (!label) return;
      items.push({
        key: `profile-${index}`,
        label,
        href: profile.url ? sanitizeUrl(profile.url) : undefined,
        accent: accentLinks,
      });
    });
  }

  return items;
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
