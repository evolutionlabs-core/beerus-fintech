import { useSyncExternalStore } from "react";

import { getAppliedTheme, setThemeMode, subscribeToTheme } from "#/lib/theme";
import type { Theme, ThemeMode } from "#/lib/theme";

type UseThemeResult = {
  theme: Theme;
  setTheme: (mode: ThemeMode) => void;
};

const getServerTheme = (): Theme => "light";

const useTheme = (): UseThemeResult => {
  const theme = useSyncExternalStore(subscribeToTheme, getAppliedTheme, getServerTheme);

  return { theme, setTheme: setThemeMode };
};

export { useTheme };
