import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useLayoutEffect, type ReactNode } from "react";

import { themePreferenceSchema } from "../../shared/config";
import { themeProviderProps } from "./theme-provider-config";

function ThemePreferenceBoundary() {
  const { setTheme, theme } = useTheme();

  useLayoutEffect(() => {
    if (theme !== undefined && !themePreferenceSchema.safeParse(theme).success) {
      setTheme("system");
    }
  }, [setTheme, theme]);

  return null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider {...themeProviderProps}>
      <ThemePreferenceBoundary />
      {children}
    </NextThemesProvider>
  );
}
