import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { type ThemePreference, themePreferenceSchema } from "@/shared/config";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui";

const themeOptions = [
  {
    icon: Sun,
    accessibleName: "淺色主題",
    value: "light",
  },
  {
    icon: Moon,
    accessibleName: "深色主題",
    value: "dark",
  },
  {
    icon: Monitor,
    accessibleName: "跟隨系統主題",
    value: "system",
  },
] satisfies ReadonlyArray<{
  icon: typeof Sun;
  accessibleName: string;
  value: ThemePreference;
}>;

export function ThemeSelector() {
  const { setTheme, theme } = useTheme();
  const parsedTheme = themePreferenceSchema.safeParse(theme);
  const selectedTheme = parsedTheme.success ? parsedTheme.data : "system";

  return (
    <div className="flex flex-col gap-2 group-data-[collapsible=icon]:items-center">
      <span className="px-2 text-xs font-medium text-sidebar-foreground/70 group-data-[collapsible=icon]:sr-only">
        外觀主題
      </span>
      <ToggleGroup
        aria-label="外觀主題"
        className="w-full group-data-[collapsible=icon]:flex-col"
        size="sm"
        spacing={0}
        value={[selectedTheme]}
        variant="outline"
        onValueChange={(values) => {
          const nextTheme = themePreferenceSchema.safeParse(values.at(-1));

          if (nextTheme.success) {
            setTheme(nextTheme.data);
          }
        }}
      >
        {themeOptions.map((option) => (
          <ToggleGroupItem
            key={option.value}
            aria-label={option.accessibleName}
            className="flex-1 group-data-[collapsible=icon]:flex-none"
            value={option.value}
          >
            <option.icon aria-hidden="true" />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
