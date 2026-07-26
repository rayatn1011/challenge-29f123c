import { type ThemePreference, themePreferenceSchema, themeStorageKey } from "@/shared/config";

type ThemeStorage = Pick<Storage, "getItem" | "setItem">;

export function sanitizeStoredThemePreference(storage: ThemeStorage): ThemePreference {
  try {
    const preference = themePreferenceSchema.safeParse(storage.getItem(themeStorageKey));

    if (preference.success) {
      return preference.data;
    }

    storage.setItem(themeStorageKey, "system");
  } catch {
    return "system";
  }

  return "system";
}
