import { Link } from "@tanstack/react-router";

import { challengeUiCopy } from "@/shared/config";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/shared/ui";

type ChallengeBrandProps = {
  onNavigate: () => void;
};

export function ChallengeBrand({ onNavigate }: ChallengeBrandProps) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          render={<Link aria-label={challengeUiCopy.challengeName} onClick={onNavigate} to="/" />}
          size="lg"
        >
          <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-challenge-brand text-challenge-brand-foreground">
            C
          </span>
          <span className="truncate font-medium group-data-[collapsible=icon]:hidden">
            {challengeUiCopy.challengeName}
          </span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
