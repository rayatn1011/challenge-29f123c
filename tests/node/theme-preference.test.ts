import { describe, expect, test, vi } from "vitest";

import { sanitizeStoredThemePreference } from "@/app/theme/theme-preference";

describe("sanitizeStoredThemePreference", () => {
  test.each(["light", "dark", "system"] as const)(
    "preserves the supported %s preference",
    (preference) => {
      const storage = {
        getItem: vi.fn(() => preference),
        setItem: vi.fn(),
      };

      expect(sanitizeStoredThemePreference(storage)).toBe(preference);
      expect(storage.setItem).not.toHaveBeenCalled();
    },
  );

  test("replaces an invalid stored value with system", () => {
    const storage = {
      getItem: vi.fn(() => "{invalid"),
      setItem: vi.fn(),
    };

    expect(sanitizeStoredThemePreference(storage)).toBe("system");
    expect(storage.setItem).toHaveBeenCalledWith("theme", "system");
  });

  test("uses system when browser storage is unavailable", () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new DOMException("Storage is unavailable.");
      }),
      setItem: vi.fn(),
    };

    expect(sanitizeStoredThemePreference(storage)).toBe("system");
  });
});
