import type { ThemeProviderProps } from "next-themes";

import { themePreferences, themeStorageKey } from "../../shared/config";

export const themeProviderProps = {
  attribute: "class",
  defaultTheme: "system",
  disableTransitionOnChange: true,
  enableSystem: true,
  storageKey: themeStorageKey,
  themes: themePreferences.filter((preference) => preference !== "system"),
} satisfies Omit<ThemeProviderProps, "children">;
