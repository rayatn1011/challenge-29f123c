import { z } from "zod";

export const themePreferences = ["light", "dark", "system"] as const;
export const themePreferenceSchema = z.enum(themePreferences);
export type ThemePreference = z.infer<typeof themePreferenceSchema>;

export const themeStorageKey = "theme";
