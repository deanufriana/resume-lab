import { ref, watch } from "vue";

const STORAGE_KEY = "vueuse-color-scheme";

function getInitialDark(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark") return true;
    if (stored === "light") return false;
  } catch {
    // Ignore storage access errors
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyDarkClass(isDark: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", isDark);
}

export function useDarkMode() {
  const isDark = ref(getInitialDark());
  applyDarkClass(isDark.value);

  watch(isDark, (next) => {
    applyDarkClass(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Ignore storage access errors
    }
  });

  return isDark;
}
