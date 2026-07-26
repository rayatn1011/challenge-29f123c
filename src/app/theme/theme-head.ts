import { ThemeProvider as NextThemesProvider } from "next-themes";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { themePreferences, themeStorageKey } from "../../shared/config";
import { themeProviderProps } from "./theme-provider-config";

function renderThemeSanitizer() {
  const storageKey = JSON.stringify(themeStorageKey);
  const supportedPreferences = JSON.stringify(themePreferences);

  return `try{const key=${storageKey};const supported=${supportedPreferences};if(!supported.includes(localStorage.getItem(key))){localStorage.setItem(key,"system")}}catch{}`;
}

function renderNextThemesScript() {
  const scriptMarkup = renderToStaticMarkup(createElement(NextThemesProvider, themeProviderProps));
  const openingTag = "<script>";
  const closingTag = "</script>";

  if (!scriptMarkup.startsWith(openingTag) || !scriptMarkup.endsWith(closingTag)) {
    throw new Error("next-themes did not render the expected bootstrap script.");
  }

  return scriptMarkup.slice(openingTag.length, -closingTag.length);
}

function renderUnavailableStorageFallback() {
  return `if(!document.documentElement.classList.contains("light")&&!document.documentElement.classList.contains("dark")){const theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.classList.add(theme);document.documentElement.style.colorScheme=theme}`;
}

export function createThemeHeadScripts() {
  return [renderThemeSanitizer(), renderNextThemesScript(), renderUnavailableStorageFallback()];
}
