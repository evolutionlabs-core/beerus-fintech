type Theme = "light" | "dark";
type ThemeMode = Theme | "auto";

const THEME_STORAGE_KEY = "theme";
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark" || value === "auto";

const readStoredThemeMode = (): ThemeMode => {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : "auto";
  } catch {
    return "auto";
  }
};

const resolveTheme = (mode: ThemeMode): Theme => {
  if (mode !== "auto") return mode;
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
};

const applyThemeMode = (mode: ThemeMode): void => {
  const root = document.documentElement;
  const theme = resolveTheme(mode);

  root.classList.remove("light", "dark");
  root.classList.add(theme);

  if (mode === "auto") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", mode);
  }

  root.style.colorScheme = theme;
};

const setThemeMode = (mode: ThemeMode): void => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {}
  applyThemeMode(mode);
};

const getAppliedTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const subscribeToTheme = (onChange: () => void): (() => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  const media = window.matchMedia(DARK_SCHEME_QUERY);
  const handleSystemChange = (): void => {
    if (readStoredThemeMode() === "auto") applyThemeMode("auto");
  };
  media.addEventListener("change", handleSystemChange);

  return () => {
    observer.disconnect();
    media.removeEventListener("change", handleSystemChange);
  };
};

export { getAppliedTheme, setThemeMode, subscribeToTheme };
export type { Theme, ThemeMode };
